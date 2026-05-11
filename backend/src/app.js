import "dotenv/config"
import express from "express"
import auth from "./routes/auth.js"
import account from "./routes/account.js"
import payment from "./routes/payment.js"
import transaction from "./routes/transaction.js"
import { getAllBanks } from "./mock/banks.js"
import cors from "cors";

const app = express();

app.use(express.json());



app.use(cors({
  origin: "http://localhost:5173", // or your frontend URL
  credentials: true
}));
//unprotected route
app.use("/api/v1/user" , auth);

//protected route
app.use("/api/v1/account" , account);
app.use("/api/v1/payment" , payment);
app.use("/api/v1/transaction" , transaction);

app.get("/" , (req,res) => {
    res.send("Server is running");
})
app.get("/api/v1/banks" , (req , res) => {
    res.json({banks: getAllBanks()})
})

const PORT = process.env.PORT || 5000;

app.listen(PORT , () => {
    console.log(`server running on http://localhost:${PORT}`);
    
})