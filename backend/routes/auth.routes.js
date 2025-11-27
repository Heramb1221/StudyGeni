import express from "express";
import { login, signUp, getMe } from "../controller/user.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router()

router.post('/signup',signUp)
router.get("/me", protectRoute, getMe);
router.post('/login', login);

export default router;