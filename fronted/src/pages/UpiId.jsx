import { useState  } from "react"
import { useLocation , useNavigate } from "react-router-dom";
import api from "../api/client";


export default function UpiId(){
    const {state} = useLocation();
    const [form , setForm] = useState({handle: "" , mpin:""});
    const [loading , setLoading] = useState(false);
    const [error , setError] = useState("");
    const navigate = useNavigate();

    const handle = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleUpiId = async(e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
          const res = await api.post("/account/upiId" , {bankAccountId: state.bankAccountId , handle:form.handle , mpin:form.mpin})
            console.log(res.data);
          navigate("/", { state: { message: "UPI ID created successfully!" } });
        } catch (error) {
            setError(error.message);
        }finally{
            setLoading(false);
        }
    }
    return(
       <div className="min-h-screen flex items-center justify-center bg-gray-200">
         <div className="flex flex-col items-center justify-center gap-3">
            {error && (
                <div className="bg-red-50 text-red-200">{error}</div>
            )}
            <form onSubmit={handleUpiId} className="flex text-black flex-col items-center justify-center gap-3">
                <input name="handle" value={form.handle} onChange={handle} type="text" placeholder="enter a handle" className="p-2 border border-black rounded " />
                <input name="mpin" value={form.mpin} onChange={handle} type="text" placeholder="enter mpin" className="p-2 border border-black rounded " />
                <button type="submit" className="text-white bg-emerald-500 p-2 rounded hover:bg-emerald-600 cursor-pointer font-medium">{loading? "Creating..":"Create UpiId"}</button>
            </form>
         </div>
       </div>
    )
}