import { Router } from "express";
import {
  createItemController,
  listItemsController,
  getItemController,
  updateItemController,
  deleteItemController,
  addCommentController,
  listCommentsController,
} from "../controllers/item.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get("/", listItemsController);
router.get("/:id", getItemController);
router.post("/", authenticate, createItemController);
router.put("/:id", authenticate, updateItemController);
router.delete("/:id", authenticate, deleteItemController);

router.get("/:id/comments", listCommentsController);
router.post("/:id/comments", authenticate, addCommentController);

export default router;
