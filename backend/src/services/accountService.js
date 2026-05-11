import bcrypt from "bcryptjs";
import {prisma} from "../config/db.js"
import redis from "../config/redis.js"


const BANKS = {
  BANK_A: { name: "Mock State Bank", ifscPrefix: "MSBA", handle: "mockbankA" },
  BANK_B: { name: "Mock HDFC",       ifscPrefix: "MHDB", handle: "mockbankB" },
  BANK_C: { name: "Mock ICICI",      ifscPrefix: "MICB", handle: "mockbankC" },
}

//Link Bank account
export async function linkBankAccount({userId , bankId , accountNumber , ifsc}){
    if(!bankId || !accountNumber || !ifsc){
        throw new Error("bankId, accountNumber and ifsc are required")
    }

    if(!BANKS[bankId]){
        throw new Error(`Invalid bankId. choose from: ${Object.keys(BANKS).join(", ")}`)
    }

    const existing = await prisma.bankAccount.findUnique({
        where:{accountNumber}
    })

    if(existing){
        throw new Error("Account number already linked");
    }

    const account = await prisma.bankAccount.create({
        data: {
            bankId,
            userId,
            accountNumber,
            ifsc,
            balance: 10000.00,
        }
    })

    return {
        id: account.id,
        bankId: account.bankId,
        bankName: BANKS[bankId].name,
        accountNumber: account.accountNumber,
        ifsc: account.ifsc,
        balance: parseFloat(account.balance)
    }
}

//Create UPI ID
export async function createUpiId({userId , bankAccountId , handle , mpin}) {
    if(!bankAccountId || !handle || !mpin){
        throw new Error("bankAccountId, handle and mpin are required")
    }
    if(mpin.length < 4 || mpin.length > 4){
        throw new Error("MPIN must be 4 digits")
    }

    if(!/^\d+$/.test(mpin)){
        throw new Error ("MPIN must contain digits only")
    }

    const account = await prisma.bankAccount.findFirst({
        where: { id: bankAccountId , userId , isActive:true},
    })
    if(!account){
        throw new Error("Bank account not found or does not belong to you");
    }
    console.log("account.bankId:", account.bankId);  // ✅ check what's stored
console.log("BANKS keys:", Object.keys(BANKS));   // ✅ check what keys exist

    const bank = BANKS[account.bankId];
    const upiId = `${handle}@${bank.handle}`;

    const exists = await prisma.upiId.findUnique({where:{upiId}})
    if(exists){
        throw new Error(`UPI id ${upiId} is already taken. Try a different handle`);
    }

    const existingCount = await prisma.upiId.count({where:{userId}});
    const isPrimary = existingCount === 0;

    const mpinHash = await bcrypt.hash(mpin , 10);

    const newUpiId = await prisma.upiId.create({
        data:{
            userId,
            bankAccountId,
            mpinHash,
            upiId,
            isPrimary
        }
    })

    return {
        id: newUpiId.id,
        upiId: newUpiId.upiId,
        isPrimary: newUpiId.isPrimary,
        bankName: bank.name
    }

}

//Get Balance
export async function getBalance({ userId , accountId}){
    //Check redis cache first
    const cached = await redis.get(`balance:${accountId}`);
    if(cached){
        return {balance: parseFloat(cached) , cached: true}
    }

    const account = await prisma.bankAccount.findFirst({
        where: {id : accountId , userId , isActive:true}
    })

    if(!account){
        throw new Error("Bank account not found");
    }

    const balance = parseFloat(account.balance)

     //store for 10 second
    await redis.setEx(`balance:${accountId}` , 10 , balance.toString());

    return {balance , cached:false}
}


// Get all Linked Accounts-
export async function getLinkedAccounts(userId){
    const accounts = await prisma.bankAccount.findMany({
        where: {userId , isActive: true},
        include:{
            upiIds:{
                select:{
                    id: true,
                    upiId: true,
                    isPrimary: true,
                    createdAt: true,
                },
            },
        },
        orderBy: {createdAt: "desc"},
    })

    return accounts.map((acc) => ({
        id: acc.id,
        bankId: acc.bankId,
        bankName: BANKS[acc.bankId]?.name || acc.bankId,
        accountNumber: acc.accountNumber,
        ifsc: acc.ifsc,
        balance: acc.balance,
        upiIds: acc.upiIds,
        createdAt: acc.createdAt
    }))
}


//Get all UpiId's
export async function getAllUpiId(userId){
    const allUpiId = await prisma.upiId.findMany({
        where:{userId},
        include:{
            bankAccount:{
                select:{
                    bankId: true,
                    accountNumber: true
                }
            }
        
        },
        orderBy: {isPrimary: "desc"}
    })

    return allUpiId.map((u) => ({
        id: u.id,
        upiId: u.upiId,
        isPrimary: u.isPrimary,
        bankId: u.bankAccount.bankId,
        Bank: BANKS[u.bankAccountId.bankId]?.name ,
        accountNumber: u.bankAccount.accountNumber,
        created_At: u.createdAt
    }))
} 


//set Primary upi Id
export async function setPrimaryUpiId({userId , upiIdId}){
    const findByGivenUpiId = await prisma.upiId.findFirst({
        where:{userId , id: upiIdId}
    })
    if(!findByGivenUpiId){
        throw new Error("Upi Id not found or does not belong to you");
    }
    await prisma.$transaction([
        prisma.upiId.updateMany({
            where: {userId},
            data: {isPrimary: false}
        }),
        prisma.upiId.update({
            where:{id:upiIdId , userId},
            data:{isPrimary:true}
        })
    ])
}