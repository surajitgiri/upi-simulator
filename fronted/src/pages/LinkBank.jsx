import { useState } from "react"
import api from "../api/client";
import { useNavigate } from "react-router-dom";

export default function LinkBank(){
    const navigate = useNavigate();
    const [form , setForm] = useState({bankId: "" , accountNumber: "" , ifsc:""});
    const [loading , setLoading] = useState(false);
    const [error , setError] = useState("");
    const [message , setMessage] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]:e.target.value
        })
    }
    const handleSubmit = async(e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");
        
        try {
         const res =  await api.post("/account/link",form);
           navigate("/create-upi", {
            state: {bankAccountId: res.data.account.id}
           })
            setMessage("Account Linked Successfully")
            
        } catch (error) {
           setError(error.response?.data?.error || error.message); 
        }finally{
            setLoading(false)
        }
       
    }
   return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">  {/* ✅ wrapper div */}
            
            {error && (
                <div className="text-red-500 text-sm">{error}</div> 
            )}
            {message && (
                <div className="bg-green-500 text-sm">{message}</div>
            )}

            <form onSubmit={handleSubmit} className="text-black flex flex-col justify-center items-center gap-3">
                <input onChange={handleChange} name="bankId" value={form.bankId} className="border border-black rounded p-2 w-64" placeholder="Enter bankId" type="text" />
                <input onChange={handleChange} name="accountNumber" value={form.accountNumber} className="border border-black rounded p-2 w-64" type="text" placeholder="Enter AccountNumber"/>
                <input onChange={handleChange} name="ifsc" value={form.ifsc} className="border border-black rounded p-2 w-64" type="text" placeholder="Enter Ifsc"/>
                <button className="text-white bg-emerald-500 p-2 rounded hover:bg-emerald-600 cursor-pointer font-medium" type="submit">
                    {loading ? "Linking..." : "Link Bank Account"}  {/* ✅ loading state */}
                </button>
            </form>

        </div>
    </div>
)
}