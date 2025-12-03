import Message from "../models/Message.js";

export const setupSocket = (io) => {
  const users = new Map();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User joins
    socket.on("setup", (userData) => {
      socket.join(userData._id);
      users.set(userData._id, socket.id);
      socket.emit("connected");

      // Broadcast user online status
      io.emit("userOnline", userData._id);
    });

    // Join chat room
    socket.on("joinChat", (room) => {
      socket.join(room);
      console.log("User joined room:", room);
    });

    // Send message
    socket.on("sendMessage", (message) => {
      const chat = message.chat;

      if (!chat.users) return;

      chat.users.forEach((user) => {
        if (user._id === message.sender._id) return;
        socket.in(user._id).emit("messageReceived", message);
      });
    });

    // Typing indicator
    socket.on("typing", (room) => {
      socket.in(room).emit("typing", room);
    });

    socket.on("stopTyping", (room) => {
      socket.in(room).emit("stopTyping", room);
    });

    // Live location sharing
    socket.on("shareLocation", (data) => {
      socket.in(data.chatId).emit("locationUpdate", data);
    });

    // Message status update
    socket.on("messageRead", async (data) => {
      try {
        await Message.findByIdAndUpdate(data.messageId, {
          status: "read",
          $addToSet: { readBy: data.userId },
        });

        socket.in(data.chatId).emit("messageStatusUpdate", {
          messageId: data.messageId,
          status: "read",
        });
      } catch (error) {
        console.error("Error updating message status:", error);
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);

      // Find and remove user
      for (const [userId, socketId] of users.entries()) {
        if (socketId === socket.id) {
          users.delete(userId);
          io.emit("userOffline", userId);
          break;
        }
      }
    });
  });
};
