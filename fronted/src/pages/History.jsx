import { useEffect, useState } from "react"
import api from "../api/client";

export default function History() {
  const [history, setHistory] = useState([]);  // ✅ array, not ""
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const getHistory = async () => {  // ✅ no event param
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/transaction");
        setHistory(res.data.transactions);  // ✅ unwrap correctly
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    getHistory();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {history.map((txn) => (
        <div key={txn.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px", borderBottom: "1px solid #eee" }}>
          <div>
            <p>{txn.type === "DEBIT" ? txn.receiverName : txn.senderName}</p>
            <p style={{ fontSize: 12, color: "#888" }}>{txn.refId}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ color: txn.type === "DEBIT" ? "red" : "green" }}>
              {txn.type === "DEBIT" ? "-" : "+"}₹{txn.amount}
            </p>
            <p style={{ fontSize: 12 }}>{txn.status}</p>
          </div>
        </div>
      ))}
    </div>
  );
}