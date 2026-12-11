const Message = require("../models/Message");
const User = require("../models/User");

// GET /api/messages - last 50 messages
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(50);
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stats - total chats and total users
const getStats = async (req, res) => {
  try {
    const totalChats = await Message.countDocuments();
    const totalUsers = await User.countDocuments();
    res.json({ totalChats, totalUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMessages, getStats };
