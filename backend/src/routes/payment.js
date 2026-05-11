import {Router} from "express"
import auth from "../middleware/auth.js"
import { sendMoney,checkUpiId } from "../services/paymentService.js";

const router = Router();
router.use(auth);

router.post("/sendMoney" , async(req , res) => {
    try {
        const data = await sendMoney({userId: req.userId , ...req.body});
        return res.status(201).json({message: "Payment Successfull" , data});
    } catch (err) {
        if (
      err.message.includes("Wrong MPIN") ||
      err.message.includes("Too many")
    ) {
      return res.status(401).json({ error: err.message })
    }
    if (err.message.includes("Insufficient")) {
      return res.status(402).json({ error: err.message })
    }
    res.status(400).json({ error: err.message })
  }
    
})

router.get("/check/:upiId", async (req, res) => {
  try {
    const result = await checkUpiId(req.params.upiId)
    res.json(result)
  } catch (err) {
    res.status(404).json({ error: err.message })
  }
})

export default router