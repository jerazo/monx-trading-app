import { Router } from "express";
import { getUserProfileController, listUserRatingsController, rateUserController } from "../controllers/user.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get("/:id", getUserProfileController);
router.get("/:id/ratings", listUserRatingsController);
router.post("/:id/ratings", authenticate, rateUserController);

export default router;
