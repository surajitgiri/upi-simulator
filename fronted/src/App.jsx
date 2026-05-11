import { BrowserRouter , Routes , Route ,Navigate } from "react-router-dom"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Layout from "./components/Layout"
import Dashboard from "./pages/Dashboard"
import History from "./pages/History"
import SendMoney from "./pages/SendMoney"
import LinkBank from "./pages/LinkBank"
import UpiId from "./pages/upiId"
import "./index.css"

const PrivateRoute = ({children}) => {
   return localStorage.getItem("token")
   ? children
   : <Navigate to="/login" replace/>
}

export default function App(){
   return(
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
          <Route path="/" element={
            <PrivateRoute>
               <Layout/>
            </PrivateRoute>
          }>
             <Route index  element={<Dashboard/>}/>
            <Route path="send"  element={<SendMoney/>}/>
            <Route path="create-upi" element={<UpiId/>}/>
              <Route path="history"  element={<History/>}/>
               <Route path="link"  element={<LinkBank/>}/>
          </Route>
           <Route path="*" element={<Navigate to="/login" replace/>}/>
        </Routes>
      </BrowserRouter>
   )
}


