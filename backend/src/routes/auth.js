import { Router } from "express";
import {registerUser , loginUser , logoutUser} from "../services/authService.js"

const router = Router();

//register
router.post('/register', async(req , res) => {
    try {
        const user = await registerUser(req.body);
        res.status(201).json({message: "Registered successfully"})
    } catch (error) {
        const status = error.message === "Phone number already registered"?409:400;
        res.status(status).json({error: error.message})
    }
})

router.post('/login' , async(req , res) => {
    try {
        const result = await loginUser(req.body);
        res.json(result);
    } catch (error) {
        res.status(401).json({error: error.message})
    }
})

router.post('/logout' , async(req , res) => {
    try {
         const token = req.headers.authorization?.split(' ')[1];
         await logoutUser(token);
         res.json({ message: "Logged out successfully" })
    } catch (error) {
        res.status(500).json({error: "Logout failed"})
    }
 
})

export default router;