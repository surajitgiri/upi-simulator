import jwt from "jsonwebtoken"
import redis from "../config/redis.js"

const auth = async(req, res , next) => {
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({error: "No token provided"})
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token , process.env.JWT_SECRET);

        const session = await redis.get(`session:${decoded.userId}`);
        if(!session){
            return res.status(401).json({error: "Session expired , please Login Again"})
        }

        req.userId = decoded.userId;
        next();
    } catch (err) {
        if(err.name === "TokenExpiredError"){
            return res.status(401).json({error: "Token expired please login again"});
        }
        if(err.name === "JsonWebTokenError"){
            return res.status(401).json({error: "Invalid Token"})
        }
        res.status(500).json({error: "Authentication Failed"});
    }
}

export default auth;