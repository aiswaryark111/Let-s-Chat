import express from "express";
import {
  createChat,
  getUserChats,
  createGroupChat,
} from "../controllers/chatController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createChat);
router.get("/", protect, getUserChats);
router.post("/group", protect, createGroupChat);

export default router;
