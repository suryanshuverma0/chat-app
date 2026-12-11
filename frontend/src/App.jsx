import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { io } from "socket.io-client";
import { API_URL } from "./api";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import Users from "./pages/Users";

const getSavedUser = () => {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
};

function App() {
  const [user, setUser] = useState(getSavedUser);
  const [socket, setSocket] = useState(null);

  // If the login changes in another tab, update this tab too.
  // (All tabs share the same localStorage, so they must show the same user.)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "user" || e.key === "token") {
        setUser(getSavedUser());
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // One socket connection while the user is logged in.
  // It lives here (not in the Chat page) so switching pages does not reconnect.
  const userId = user ? user._id : null;
  useEffect(() => {
    if (!userId) return;

    const newSocket = io(API_URL, {
      auth: { token: localStorage.getItem("token") },
    });
    newSocket.on("connect_error", (err) => {
      console.log("Socket error:", err.message);
    });
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [userId]);

  const handleLogin = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const handleUserUpdate = (updatedUser) => {
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <div className="min-h-screen">
      {user && <Navbar user={user} onLogout={handleLogout} />}

      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/" /> : <Register onLogin={handleLogin} />}
        />
        <Route
          path="/"
          element={
            user ? (
              // key makes the page reset if a different user logs in
              <Chat key={user._id} user={user} socket={socket} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/users"
          element={
            user ? (
              <Users
                key={user._id}
                user={user}
                onUserUpdate={handleUserUpdate}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;
