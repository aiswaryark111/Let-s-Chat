import express from "express";
import {
  sendMessage,
  getMessages,
  uploadMedia,
  shareLocation,
} from "../controllers/messageController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post("/", protect, sendMessage);
router.get("/:chatId", protect, getMessages);
router.post("/media", protect, upload.single("file"), uploadMedia);
router.post("/location", protect, shareLocation);

export default router;
