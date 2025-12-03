import {
  getAllUsers,
  getUserById,
  updateProfile,
} from "../controllers/userController.js";
import express from "express";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getAllUsers);
router.get("/:id", protect, getUserById);
router.put("/profile", protect, updateProfile);

export default router;
