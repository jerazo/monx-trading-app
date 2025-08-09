import { Router } from "express";
import authRoutes from "./auth.routes";
import itemRoutes from "./item.routes";
import userRoutes from "./user.routes";

export const router = Router();

router.use("/auth", authRoutes);
router.use("/items", itemRoutes);
router.use("/users", userRoutes);
