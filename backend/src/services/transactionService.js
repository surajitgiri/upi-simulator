import {prisma} from "../config/db.js"

export async function getTransactionHistory({userId , upiId , page = 1 , limit = 20 , status}){
  const skip = (parseInt(page) - 1)* parseInt(limit);

  // Build the where clause
   let where = {}

   if(upiId){
     where = {
        OR: [{senderUpiId: upiId} , {receiverUpiId: upiId}],
     }
   } else {
       //All transactions for this user across all UPI IDs
       const userUpiIds = await prisma.upiId.findMany({
        where: {userId},
        select: {upiId: true}
       })

       const ids = userUpiIds.map((u) => u.upiId);

       where = {
          OR: [
            {senderUpiId: {in: ids}},
            {receiverUpiId: {in: ids}}
          ]
       }
   }
   if(status){
     where.status = status.toUpperCase();
   }

    const [transaction , total] = await prisma.$transaction([
        prisma.transaction.findMany({
            where,
            orderBy: {createdAt: "desc"},
            skip,
            take: parseInt(limit),
            include: {
                sender: {select: {upiId:true , user:{select:{name:true}}}},
                receiver: {select: {userId: true , user:{select:{name:true}}}}
            },
        }),
        prisma.transaction.count({where}),
    ])

    return {
        transactions: transaction.map((txn) => ({
            id: txn.id,
            refId: txn.refId,
            amount: parseFloat(txn.amount),
            status: txn.status,
            remarks: txn.remarks,
            type: txn.senderUpiId === upiId ? "DEBIT":"CREDIT",
            senderUpiId: txn.senderUpiId,
            senderName: txn.sender.user.name,
            receiverUpiId: txn.receiverUpiId,
            receiverName: txn.receiver.user.name,
            createdAt: txn.createdAt
        })),
        paginatioh:{
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total/parseInt(limit)),
        }
    }
}

export async function getTransactionById({userId , txnId}){
    const txn = await prisma.transaction.findUnique({
        where:{id: txnId},
        include:{
            sender:{select:{upiId: true , user:{select: {name:true}}}},
            receiver:{select: {upiId: true , user:{select: {name:true}}}}
        }
    })

    if(!txn) throw new Error("Transaction not found");

    //Make sure the transaction belongs to the requesting user
    const userUpiIds = await prisma.upiId.findMany({
        where: {userId},
        select: {upiId: true}
    })

    const ids = userUpiIds.map((u) => u.upiId);

    const belongs = 
           ids.includes(txn.senderUpiId) || ids.includes(txn.receiverUpiId)

        if(!belongs) throw new Error("Unauthorized to view this transaction")

        return {
            id: txn.id,
            refId: txn.refId,
            amount: parseFloat(txn.amount),
            status: txn.remarks,
            remarks: txn.remarks,
            senderUpiId: txn.senderUpiId,
            senderName: txn.sender.user.name,
            receiverUpiId: txn.receiverUpiId,
            receiverName: txn.receiver.user.name,
            createdAt: txn.createdAt
        }
}