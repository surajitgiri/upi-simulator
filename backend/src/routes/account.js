import {Router} from "express"
import auth from "../middleware/auth.js"
import { createUpiId, getAllUpiId, getBalance, getLinkedAccounts, linkBankAccount, setPrimaryUpiId } from "../services/accountService.js";

const router = Router();
router.use(auth);

router.post("/link" , async(req,res) => {
    try {
        const account = await linkBankAccount({userId: req.userId , ...req.body})
        res.status(201).json({ message: "Bank account linked successfully" , account})
    } catch (error) {
        res.status(500).json({error: error.message})
    }
})

router.post("/upiId" , async(req, res) => {
    try {
        const upiId = await createUpiId({userId: req.userId , ...req.body})
        res.status(201).json({ message: "upiId create successfully" , upiId})
    } catch (error) {
        const status  = error.message.includes("already taken")? 409:400;
        res.status(status).json({error: error.message})
    }
})

router.get("/getBalance" , async(req, res) => {
    try {
        const balance = await getBalance({userId: req.userId , ...req.body})
        res.status(201).json({message: "your current bank balance is", balance})
    } catch (error) {
        const status  = error.message.includes("not found")? 409:400;
        res.status(status).json({error: error.message})
    }
})

router.get("/getAllBankAccount" , async(req ,res) => {
    try {
        const allAccount = await getLinkedAccounts(req.userId);
        res.status(201).json({message: "your all bank details", allAccount})
    } catch (error) {
        res.status(500).json({error: error.message})
    }
})

router.get("/getAllUpiId" , async(req,res) => {
    try {
        const allUpiIds = await getAllUpiId(req.userId);
        res.status(201).json({message: "your all upiId" , allUpiIds})
    } catch (error) {
        res.status(500).json({error: error.message});
    }
})

router.get("/setPrimaryUpiId" , async(req,res) => {
    try {
        const data = await setPrimaryUpiId({userId: req.userId , ...req.body});
    res.status(201).json({message: "your primary upiId set successfully" , data});
    } catch (error) {
        res.status(500).json({error: error.message});
    }
})
export default router;