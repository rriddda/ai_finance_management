import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [prediction, setPrediction] = useState(null);

  const API_URL = "http://localhost:8000/api/transactions/";
  const PREDICT_URL = "http://localhost:8000/api/predict/";

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(API_URL);
      setTransactions(response.data);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  const addTransaction = async () => {
    if (!description || !amount || !category) {
      alert("Please fill all fields");
      return;
    }

    try {
      await axios.post(API_URL, {
        description,
        amount: parseFloat(amount),
        type,
        category,
      });

      fetchTransactions();

      setDescription("");
      setAmount("");
      setType("income");
      setCategory("");
    } catch (error) {
      console.error("Post error:", error);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`${API_URL}${id}/`);
      fetchTransactions();
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  // 🔥 AI Predict Function
  const getPrediction = async () => {
    try {
      const response = await axios.get(PREDICT_URL);
      setPrediction(response.data.predicted_expense_next_month);
    } catch (error) {
      alert("Not enough data for prediction");
    }
  };

  // Dashboard calculations
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((acc, item) => acc + Number(item.amount), 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((acc, item) => acc + Number(item.amount), 0);

  const balance = totalIncome - totalExpense;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>💰 Smart Finance Tracker</h1>

      {/* Dashboard Cards */}
      <div style={styles.cardContainer}>
        <div style={{ ...styles.card, backgroundColor: "#e8f5e9" }}>
          <h3>Total Income</h3>
          <p style={{ color: "green", fontSize: "20px" }}>₹{totalIncome}</p>
        </div>

        <div style={{ ...styles.card, backgroundColor: "#ffebee" }}>
          <h3>Total Expense</h3>
          <p style={{ color: "red", fontSize: "20px" }}>₹{totalExpense}</p>
        </div>

        <div style={{ ...styles.card, backgroundColor: "#e3f2fd" }}>
          <h3>Balance</h3>
          <p style={{ fontSize: "20px" }}>₹{balance}</p>
        </div>

        {/* 🔥 Prediction Card */}
        <div style={{ ...styles.card, backgroundColor: "#fff3e0" }}>
          <h3>AI Prediction</h3>
          <button onClick={getPrediction} style={styles.predictBtn}>
            Predict Next Month
          </button>
          {prediction && (
            <p style={{ marginTop: "10px", fontSize: "18px", color: "#ff9800" }}>
              ₹{prediction}
            </p>
          )}
        </div>
      </div>

      {/* Add Transaction Form */}
      <div style={styles.form}>
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={styles.input}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={styles.input}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={styles.input}
        >
          <option value="">Select Category</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Salary">Salary</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={styles.input}
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <button onClick={addTransaction} style={styles.addBtn}>
          Add Transaction
        </button>
      </div>

      {/* Transaction List */}
      <h2>Transactions</h2>

      {transactions.length === 0 ? (
        <p>No transactions found</p>
      ) : (
        <div>
          {transactions.map((item) => (
            <div key={item.id} style={styles.transaction}>
              <div>
                <strong>{item.description}</strong>
                <br />
                ₹{item.amount} | {item.category} | {item.type}
              </div>

              <button
                onClick={() => deleteTransaction(item.id)}
                style={styles.deleteBtn}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "40px",
    fontFamily: "Arial",
    backgroundColor: "#f4f6f8",
    minHeight: "100vh",
  },
  title: {
    textAlign: "center",
    marginBottom: "30px",
  },
  cardContainer: {
    display: "flex",
    justifyContent: "space-around",
    marginBottom: "30px",
    flexWrap: "wrap",
  },
  card: {
    padding: "20px",
    borderRadius: "10px",
    width: "220px",
    textAlign: "center",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    marginBottom: "10px",
  },
  form: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },
  input: {
    padding: "8px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  addBtn: {
    padding: "8px 15px",
    backgroundColor: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  predictBtn: {
    padding: "6px 12px",
    backgroundColor: "#ff9800",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  transaction: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    backgroundColor: "white",
    marginBottom: "10px",
    borderRadius: "8px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
  },
  deleteBtn: {
    backgroundColor: "red",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default App;