import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import {prisma}  from "../config/db.js"
import redis from "../config/redis.js"

export async function registerUser({name , phone , password}){
    if(!name || !phone || !password){
        throw new Error("All fields are required")
    }

    const existing = await prisma.user.findUnique({where: {phone}});

    if(existing){
        throw new Error("Phone number already registered")
    }

    const passwordHash = await bcrypt.hash(password,10);

    const user = await prisma.user.create({
        data:{
            name,
            phone,
            passwordHash
        }
    })
    return {id: user.id , name: user.name , phone: user.phone}
}

export async function loginUser({phone , password}){
    if(!password || !phone){
        throw new Error("Phone and password are required")
    }
    const user = await prisma.user.findUnique({where:{phone}});
    if(!user){
        throw new Error("Invalid credentials")
    }

    const isValid = await bcrypt.compare(password , user.passwordHash);
    if (!isValid) {
    throw new Error("Invalid credentials")
  }

  const token = jwt.sign(
    {userId: user.id},
    process.env.JWT_SECRET,
    {expiresIn: process.env.JWT_EXPIRES_IN  || "30d"}
  )

  await redis.setEx(`session:${user.id}`, 2592000 , token);
    return {
        token,
        user: { id: user.id, name: user.name, phone: user.phone },
    }
}
  
export async function logoutUser(token){
    if(!token) return
    try {
        const decoded = jwt.decode(token);
        if(decoded?.userId){
            await redis.del(`session:${decoded.userId}`)
        }
    } catch (error) {
        
    }
}