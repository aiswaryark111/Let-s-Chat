import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

export const sendMessage = async (req, res) => {
  try {
    const { content, chatId, messageType } = req.body;
    if (!chatId) {
      return res.status(400).json({ message: "ChatId is required" });
    }
    const newMessage = await Message.create({
      sender: req.user.id,
      content: content,
      chat: chatId,
      messageType: messageType || "text",
    });

    let message = await Message.findById(newMessage._id)
      .populate("sender", "username email avatar")
      .populate("chat");
    message = await User.populate(message, {
      path: "chat.users",
      select: "username email avatar",
    });
    await Chat.findByIdAndUpdate({ lastMessage: message._id });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    let messages = await Message.find({ chat: chatId })
      .populate("sender", "username email avatar")
      .populate("chat");
    res.status(201).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadMedia = async (req, res) => {
  try {
    const { chatId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "chat-media", resource_type: "auto" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    // Determine message type
    let messageType = "document";
    if (result.resource_type === "image") messageType = "image";
    else if (result.resource_type === "video") messageType = "video";

    const message = await Message.create({
      sender: req.user._id,
      chat: chatId,
      messageType,
      mediaUrl: result.secure_url,
      content: req.file.originalname,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "username avatar")
      .populate("chat");

    await Chat.findByIdAndUpdate(chatId, { latestMessage: message._id });

    res.json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const shareLocation = async (req, res) => {
  try {
    const { chatId, latitude, longitude, address, isLive } = req.body;

    const message = await Message.create({
      sender: req.user._id,
      chat: chatId,
      messageType: "location",
      location: {
        latitude,
        longitude,
        address: address || "Location shared",
        isLive: isLive || false,
      },
      content: isLive ? "Live location" : "Location shared",
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "username avatar")
      .populate("chat");

    await Chat.findByIdAndUpdate(chatId, { latestMessage: message._id });

    res.json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
