import { useEffect, useRef, useState } from "react";
import api from "../api";

function Chat({ user, socket, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [stats, setStats] = useState({ totalChats: 0, totalUsers: 0 });
  const listRef = useRef(null);

  // Load old messages and stats from the API
  useEffect(() => {
    const loadData = async () => {
      try {
        const msgRes = await api.get("/messages");
        const oldMessages = msgRes.data.map((m) => ({ ...m, type: "message" }));
        setMessages((prev) => [...oldMessages, ...prev]);

        const statsRes = await api.get("/stats");
        setStats(statsRes.data);
      } catch (err) {
        if (err.response?.status === 401) onLogout();
      }
    };
    loadData();
  }, []);

  // Listen to socket events
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (message) => {
      setMessages((prev) => [...prev, { ...message, type: "message" }]);
    };

    const handleJoin = (data) => {
      setMessages((prev) => [
        ...prev,
        { _id: "join-" + Date.now() + Math.random(), type: "info", text: `${data.name} joined the chat` },
      ]);
    };

    const handleLeave = (data) => {
      setMessages((prev) => [
        ...prev,
        { _id: "left-" + Date.now() + Math.random(), type: "info", text: `${data.name} left the chat` },
      ]);
    };

    const handleStats = (data) => {
      setStats(data);
    };

    socket.on("message", handleMessage);
    socket.on("user_joined", handleJoin);
    socket.on("user_left", handleLeave);
    socket.on("stats", handleStats);

    // Remove the listeners when leaving the page (the socket itself stays connected)
    return () => {
      socket.off("message", handleMessage);
      socket.off("user_joined", handleJoin);
      socket.off("user_left", handleLeave);
      socket.off("stats", handleStats);
    };
  }, [socket]);

  // Scroll the message box (not the whole page) to the newest message
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;

    socket.emit("send_message", text);
    setText("");
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center text-2xl">💬</div>
          <div>
            <p className="text-slate-500 text-sm">Total Chats</p>
            <p className="text-2xl font-bold">{stats.totalChats}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-2xl">👥</div>
          <div>
            <p className="text-slate-500 text-sm">Total Users</p>
            <p className="text-2xl font-bold">{stats.totalUsers}</p>
          </div>
        </div>
      </div>

      {/* Chat box */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-semibold"># General</h2>
          <p className="text-xs text-slate-400">Messages are shown live to everyone</p>
        </div>

        {/* Message list */}
        <div ref={listRef} className="h-[58vh] overflow-y-auto p-4 bg-slate-50">
          {messages.length === 0 && (
            <p className="text-slate-400 text-center mt-10">No messages yet. Say hi! 👋</p>
          )}

          {messages.map((msg) => {
            if (msg.type === "info") {
              return (
                <div key={msg._id} className="text-center my-3">
                  <span className="text-xs text-slate-500 bg-slate-200 px-3 py-1 rounded-full">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isMine = msg.sender === user._id;

            return (
              <div
                key={msg._id}
                className={`flex items-end gap-2 mb-3 ${isMine ? "justify-end" : "justify-start"}`}
              >
                {!isMine && (
                  <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center text-sm font-semibold shrink-0">
                    {msg.senderName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div
                  className={`max-w-xs sm:max-w-md px-4 py-2 rounded-2xl shadow-sm ${
                    isMine
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"
                  }`}
                >
                  {!isMine && <p className="text-xs font-semibold text-indigo-600 mb-0.5">{msg.senderName}</p>}
                  <p className="break-words">{msg.text}</p>
                  <p className={`text-[10px] mt-1 text-right ${isMine ? "text-indigo-200" : "text-slate-400"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input box */}
        <form onSubmit={sendMessage} className="flex gap-2 p-3 border-t border-slate-200">
          <input
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 border border-slate-300 px-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 rounded-full font-medium hover:bg-indigo-700"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default Chat;
