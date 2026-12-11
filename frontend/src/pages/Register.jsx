import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Register({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/register", { name, email, password });
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Register failed");
    }
  };

  const inputClass =
    "w-full border border-slate-300 p-2.5 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400";

  return (
    <div className="flex justify-center items-center min-h-screen px-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">💬</div>
          <h2 className="text-2xl font-bold">Create account</h2>
          <p className="text-slate-500 text-sm">Join the chat in a few seconds</p>
        </div>

        {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded-lg mb-4">{error}</p>}

        <label className="block text-sm font-medium mb-1">Name</label>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          required
        />

        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          required
        />

        <label className="block text-sm font-medium mb-1">Password</label>
        <input
          type="password"
          placeholder="Min 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass + " mb-6"}
          required
        />

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white p-2.5 rounded-lg font-medium hover:bg-indigo-700"
        >
          Register
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-600 font-medium hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
