import { Router } from "express"
import auth from "../middleware/auth.js"
import { getTransactionById, getTransactionHistory } from "../services/transactionService.js";


const router = Router();
router.use(auth);          

router.get("/" , async(req , res) => {
    try {
        const {upiId , page , limit , status} = req.query
        const data = await getTransactionHistory({userId: req.userId , upiId , page , limit , status})
        res.json(data)
    } catch (error) {
        res.status(500).json({error: error.message});
    }
})

router.get("/:id" , async(req , res) => {
    try {
        const txn = await getTransactionById({userId:req.userId , txnId:req.params.id});
        res.json(txn);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
})

export default router;