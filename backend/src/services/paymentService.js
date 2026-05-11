import {prisma} from "../config/db.js"
import bcrypt from "bcryptjs"
import redis from "../config/redis.js"
import { processTransaction , resolveVPA } from "../mock/npci.js";



export async function verifyMpin({senderUpiId , userId , mpin}){
    //max 3 wrong mpin allowed to within 5 minutes
    const Mpinkey = `Mpin_Key:${userId}`;
    const attempts = await redis.incr(Mpinkey);
    if(attempts === 1) await redis.expire(Mpinkey , 300);

    if(attempts > 3){
        throw new Error("Too many wrong pin attempts , Try after 5 minutes");
    }

    const upiRecords = await prisma.upiId.findFirst({
        where:{upiId: senderUpiId , userId}
    })
    if(!upiRecords){
        throw new Error("Upi not found or not belong to you");
    }

    const verifyMPIN = await bcrypt.compare(mpin , upiRecords.mpinHash);
    if(!verifyMPIN){
        const remaining = 3-attempts;
        throw new Error(
            remaining > 0
            ? `Wrong MPIN. ${remaining} attempt(s) remaining.`
            :"Too many wrong MPIN attempts. Try again after 5 minutes."
        )
    }

    await redis.del(Mpinkey);
}

export async function sendMoney({userId , senderUpiId , receiverUpiId , amount , mpin , remarks}){
    if(!senderUpiId || !receiverUpiId || !amount || !mpin){
        throw new Error("All fields are required");
    }
    

    await verifyMpin({senderUpiId , userId , mpin});

   return await processTransaction({senderUpiId , receiverUpiId , amount , remarks})
}

export async function checkUpiId(upiId){
    const record = await resolveVPA(upiId);
    if(!record) throw new Error("UPI Id not found");
    return {upiId , name:record.userName}
}