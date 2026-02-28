import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [budgetSummary, setBudgetSummary] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const trans = await axios.get("http://127.0.0.1:8000/api/transactions/");
    setTransactions(trans.data);

    const pred = await axios.get("http://127.0.0.1:8000/api/predict-expense/");
    setPrediction(pred.data.predicted_expense_next_month);

    const budget = await axios.get("http://127.0.0.1:8000/api/budget-summary/");
    setBudgetSummary(budget.data);
  };

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const chartData = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        label: "Financial Overview",
        data: [totalIncome, totalExpense],
        backgroundColor: ["#4CAF50", "#F44336"],
      },
    ],
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>Smart Finance Dashboard</h2>

      <div style={{ display: "flex", gap: "20px", marginBottom: "30px" }}>
        <div style={cardStyle}>
          <h3>Total Income</h3>
          <p>₹ {totalIncome}</p>
        </div>

        <div style={cardStyle}>
          <h3>Total Expense</h3>
          <p>₹ {totalExpense}</p>
        </div>

        <div style={cardStyle}>
          <h3>Predicted Next Month</h3>
          <p>₹ {prediction ? prediction : "Not enough data"}</p>
        </div>
      </div>

      <Bar data={chartData} />

      <h3 style={{ marginTop: "40px" }}>Budget Status</h3>
      {budgetSummary.map((b, index) => (
        <div key={index} style={cardStyle}>
          <p>Category: {b.category}</p>
          <p>Limit: ₹{b.monthly_limit}</p>
          <p>Spent: ₹{b.total_spent}</p>
          <p
            style={{
              color: b.status === "Exceeded" ? "red" : "green",
              fontWeight: "bold",
            }}
          >
            {b.status}
          </p>
        </div>
      ))}
    </div>
  );
};

const cardStyle = {
  border: "1px solid #ddd",
  padding: "15px",
  borderRadius: "10px",
  width: "200px",
  boxShadow: "2px 2px 8px rgba(0,0,0,0.1)",
};

export default Dashboard;