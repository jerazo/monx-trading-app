import { Router } from "express";
import { loginController, registerController, meController, ssoController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginController);
router.post("/sso", ssoController);
router.get("/me", authenticate, meController);

export default router;
