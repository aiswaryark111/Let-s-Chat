import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getMe,
  login,
  logout,
  register,
} from "../controllers/authcontroller.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

export default router;
