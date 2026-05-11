import {prisma} from "../config/db.js"
import redis from "../config/redis.js"
import { getBankByHandle } from "./banks.js";

//Resolve VPA -> account info
export async function resolveVPA(upiId){
    // 1. Check Redis cache
    const cached = await redis.get(`vpa:${upiId}`)
    if(cached){
        console.log(`[NPCI] VPA cache hit: ${upiId}`);
        return JSON.parse(cached);
    }

    //2. Validate UPI ID format
    const [handle , bankHandle] = upiId.split("@");
    if(!handle || !bankHandle){
        throw new Error(`Invalid UPI ID format: ${upiId}`)
    }
    
    //3. Check the bank handle is one of our mock banks
    const bank = getBankByHandle(upiId);
    if(!bank){
        throw new Error(`Unknown bank Handle: @${bankHandle}`)
    }

    //4. Lookup in DB
    const record = await prisma.upiId.findUnique({
        where:{upiId},
        include:{
            user:{select:{id:true , name:true , phone:true}},
            bankAccount: {
                select: {
                    id: true,
                    bankId: true,
                    accountNumber: true,
                    balance: true,
                    isActive: true
                }
            }
        }
    })

    if(!record){
        throw new Error(`UPI ID not registered: ${upiId}`)
    }

    if(!record.bankAccount.isActive){
        throw new Error(`Bank account linked to ${upiId} is inactive`)
    }

    const result = {
        upiId,
        userId: record.user.id,
        userName: record.user.name,
        accountId: record.bankAccount.id,
        bankId: record.bankAccount.bankId,
        bankName: bank.name,
        accountNumber: record.bankAccount.accountNumber,
        balance: parseFloat(record.bankAccount.balance)
    }

    //5. Cache for 5 minutes
    await redis.setEx(`vpa:${upiId}` , 300 , JSON.stringify(result))
    console.log(`[NPCI] VPA resolved and cached: ${upiId}`);
    
    return result;
}


//pre-flight checks before processing
function validateTransactions({sender , receiver , amount}){
    if(sender.upiId === receiver.upiId){
        throw new Error("Cannot transfer to your own UPI ID")
    }
     if (amount <= 0) {
    throw new Error("Amount must be greater than 0")
  }
  if (amount > 100000) {
    throw new Error("Amount exceeds per-transaction limit of ₹1,00,000")
  }
  if(sender.balance < amount){
     throw new Error(`Insufficient balance. Available: ₹${sender.balance.toFixed(2)}`)
  }
}


//--Core NPCI Transaction Processor--
export async function processTransaction({senderUpiId , receiverUpiId , amount , remarks}){
    console.log(`[NPCI] Processing: ${senderUpiId} -> ${receiverUpiId} ₹${amount}`);
    
    const [sender , receiver] = await Promise.all([
        resolveVPA(senderUpiId),
        resolveVPA(receiverUpiId)
    ])

    //Pre-flight validation
    validateTransactions({sender , receiver , amount});

    //Generate reference ID (simulates NPCI ref number)
    const refId = `NPCI${Date.now()}${Math.floor(Math.random()* 9000 + 1000)}`

    let txn;
    try {
        txn = await prisma.$transaction(async (tx) => {
            //Debit sender account,
            const updatedSender = await tx.bankAccount.update({
                where:{id: sender.accountId},
                data:{ balance:{decrement:amount}}
            })

            //safety check-balance must not go negative
            if(parseFloat(updatedSender.balance) < 0){
                throw new Error("Balance went negative - transaction aborted")
            }

            //credit receiver account
            await tx.bankAccount.update({
                where:{id: receiver.accountId},
                data: {balance: {increment: amount}}
            })

            //Log the transaction
            const transaction = await tx.transaction.create({
                data:{
                    senderUpiId,
                    receiverUpiId,
                    amount,
                    status: "SUCCESS",
                    remarks: remarks?.trim() || "",
                    refId,
                }
            })
            return transaction;
        })
         console.log(`[NPCI] Transaction SUCCESS: ${refId}`)
    } catch (error) {
        //Log a Failed transaction record
        await prisma.transaction.create({
            data: {
                senderUpiId,
                receiverUpiId,
                amount,
                status: "FAILED",
                remarks: error.message,
                refId: `${refId}_FAILED`
            }
        }).catch(() => {})

        console.error(`[NPCI] Transaction FAILED: ${err.message}`);
        throw new Error(`Transaction failed: ${err.message}`);
    }

    //step 5 - Bust all related caches
    await Promise.all([
        redis.del(`balance:${sender.accountId}`),
    redis.del(`balance:${receiver.accountId}`),
    redis.del(`vpa:${senderUpiId}`),
    redis.del(`vpa:${receiverUpiId}`),
    ])

    //step-6 -> Return receipt
    return{
        txnId: txn.id,
        refId: txn.refId,
        status: txn.status,
        amount: parseFloat(txn.amount),
        senderUpiId,
        senderName: sender.userName,
        receiverUpiId,
        receiverName: receiver.userName,
        remarks: txn.remarks,
        createdAt: txn.createdAt
    }
}
