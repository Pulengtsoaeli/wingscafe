import React, { useEffect, useState } from "react";
import "./index.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
} from "recharts";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function Sidebar({ active, setActive }) {
  return (
    <aside className="sidebar">
      <h2>Wings Cafe</h2>
      <nav>
        <button
          className={active === "dashboard" ? "active" : ""}
          onClick={() => setActive("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={active === "products" ? "active" : ""}
          onClick={() => setActive("products")}
        >
          Products
        </button>
        <button
          className={active === "sales" ? "active" : ""}
          onClick={() => setActive("sales")}
        >
          Sales
        </button>
        <button
          className={active === "reports" ? "active" : ""}
          onClick={() => setActive("reports")}
        >
          Reports
        </button>
      </nav>
    </aside>
  );
}

function Footer() {
  return <footer className="footer">© Wings Cafe 2025 by Puleng</footer>;
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [low, setLow] = useState([]);
  const [salesData, setSalesData] = useState([]);

  useEffect(() => {
    
    fetch(`${API_URL}/summary`)
      .then((r) => r.json())
      .then(setSummary)
      .catch(() =>
        setSummary({ totalProducts: 10, totalSales: 500, totalTransactions: 20 })
      );

    
    fetch(`${API_URL}/lowStock`)
      .then((r) => r.json())
      .then(setLow)
      .catch(() => setLow([{ id: 1, name: "kota", quantity: 3 }]));

    
    fetch(`${API_URL}/sales/trends`)
      .then((r) => r.json())
      .then(setSalesData)
      .catch(() =>
        setSalesData([
          { day: "Mon", sales: 50 },
          { day: "Tue", sales: 80 },
          { day: "Wed", sales: 40 },
          { day: "Thu", sales: 90 },
          { day: "Fri", sales: 120 },
          { day: "Sat", sales: 200 },
          { day: "Sun", sales: 150 },
        ])
      );
  }, []);

  return (
    <div className="card">
      <h1>Dashboard</h1>
      <div className="cards">
        <div className="card-small">
          Total Products: {summary?.totalProducts ?? "-"}
        </div>
        <div className="card-small">
          Total Sales: M{summary?.totalSales ?? "-"}
        </div>
        <div className="card-small">
          Transactions: {summary?.totalTransactions ?? "-"}
        </div>
      </div>

      <h3>Sales Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={salesData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip formatter={(value) => `M${value}`} />
          <Legend />
          <Line type="monotone" dataKey="sales" stroke="#8884d8" />
        </LineChart>
      </ResponsiveContainer>

      <h3>Low stock</h3>
      <ul>
        {low.length ? (
          low.map((p) => (
            <li key={p.id}>
              {p.name} ({p.quantity})
            </li>
          ))
        ) : (
          <li>None</li>
        )}
      </ul>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: 0,
    quantity: 0,
    reorder: 5,
  });

  const load = () =>
    fetch(`${API_URL}/products`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() =>
        setProducts([
          { id: 1, name: "Kota", category: "Beef", price: 2.5, quantity: 50 },
        ])
      );

  useEffect(() => load(), []);

  const add = () => {
    fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(() => {
      setForm({ name: "", category: "", price: 0, quantity: 0, reorder: 5 });
      load();
    });
  };

  return (
    <div className="card">
      <h1>Products</h1>
      <div className="form-inline">
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: parseFloat(e.target.value) || 0 })
          }
        />
        <input
          type="number"
          placeholder="Qty"
          value={form.quantity}
          onChange={(e) =>
            setForm({ ...form, quantity: parseInt(e.target.value) || 0 })
          }
        />
        <button onClick={add}>Add</button>
      </div>
      <table className="products-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price (M)</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>M{p.price}</td>
              <td>{p.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sales() {
  return (
    <div className="card">
      <h1>Sales Module</h1>
      <p>Here you’ll manage transactions, daily sales, and receipts.</p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={[
            { product: "KOTA", sold: 120 },
            { product: "Tea", sold: 80 },
            { product: "Sandwich", sold: 50 },
          ]}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="product" />
          <YAxis />
          <Tooltip formatter={(value) => value} />
          <Legend />
          <Bar dataKey="sold" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Reports() {
  const [monthly, setMonthly] = useState([]);
  const [yearly, setYearly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState({ monthly: false, yearly: false });

  useEffect(() => {
    let ignore = false;

    const fetchMonthly = async () => {
      try {
        const res = await fetch(`${API_URL}/reports/monthly`);
        if (!ignore && res.ok) {
          const data = await res.json();
          setMonthly(data);
        } else {
          throw new Error("Monthly fetch failed");
        }
      } catch {
        if (!ignore) setError((prev) => ({ ...prev, monthly: true }));
      }
    };

    const fetchYearly = async () => {
      try {
        const res = await fetch(`${API_URL}/reports/yearly`);
        if (!ignore && res.ok) {
          const data = await res.json();
          setYearly(data);
        } else {
          throw new Error("Yearly fetch failed");
        }
      } catch {
        if (!ignore) setError((prev) => ({ ...prev, yearly: true }));
      }
    };

    Promise.all([fetchMonthly(), fetchYearly()]).finally(() => {
      if (!ignore) setLoading(false);
    });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <div className="card">Loading reports...</div>;

  return (
    <div className="card">
      <h1>Reports</h1>

      {error.monthly && <p>Error loading monthly reports.</p>}
      {error.yearly && <p>Error loading yearly reports.</p>}

      {!error.monthly && monthly.length > 0 && (
        <>
          <h3>Monthly Sales Report</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `M${value}`} />
              <Legend />
              <Bar dataKey="sales" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}

      {!error.yearly && yearly.length > 0 && (
        <>
          <h3>Yearly Sales Report</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={yearly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip formatter={(value) => `M${value}`} />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#82ca9d" />
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

function App() {
  const [active, setActive] = useState("dashboard");

  return (
    <div className="app">
      <Sidebar active={active} setActive={setActive} />
      <main className="main">
        {active === "dashboard" && <Dashboard />}
        {active === "products" && <Products />}
        {active === "sales" && <Sales />}
        {active === "reports" && <Reports />}
        <Footer />
      </main>
    </div>
  );
}

export default App;
