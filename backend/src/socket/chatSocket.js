const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");

// Send the latest counts to everyone
const sendStats = async (io) => {
  const totalChats = await Message.countDocuments();
  const totalUsers = await User.countDocuments();
  io.emit("stats", { totalChats, totalUsers });
};

// How many open connections (tabs) each user has, e.g. { "userId": 2 }
const onlineUsers = {};

const chatSocket = (io) => {
  // Check the token before letting the socket connect
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("No token"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.user._id.toString();
    console.log(`${socket.user.name} connected`);

    onlineUsers[userId] = (onlineUsers[userId] || 0) + 1;

    // Tell everyone that a user joined (only for their first tab)
    if (onlineUsers[userId] === 1) {
      io.emit("user_joined", {
        name: socket.user.name,
        time: new Date(),
      });
    }

    await sendStats(io);

    // When a user sends a message
    socket.on("send_message", async (text) => {
      try {
        if (!text || !text.trim()) return;

        // Save the message in MongoDB
        const message = await Message.create({
          sender: socket.user._id,
          senderName: socket.user.name,
          text: text.trim(),
        });

        // Send the message to everyone
        io.emit("message", message);

        await sendStats(io);
      } catch (error) {
        console.log("Error saving message:", error.message);
      }
    });

    socket.on("disconnect", () => {
      console.log(`${socket.user.name} disconnected`);

      onlineUsers[userId] = onlineUsers[userId] - 1;

      // Tell everyone that a user left (only when their last tab closes)
      if (onlineUsers[userId] === 0) {
        delete onlineUsers[userId];
        io.emit("user_left", {
          name: socket.user.name,
          time: new Date(),
        });
      }
    });
  });
};

module.exports = chatSocket;
