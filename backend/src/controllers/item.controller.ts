import { Request, Response } from "express";
import {
  createItem,
  deleteItem,
  getItemById,
  listItems,
  updateItem,
  addCommentToItem,
  listItemComments,
} from "../services/item.service";

export async function createItemController(req: Request, res: Response) {
  const userId = (req as any).user?.id as string | undefined;
  const result = await createItem(userId, req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(201).json(result.data);
}

export async function listItemsController(req: Request, res: Response) {
  const result = await listItems(req.query);
  return res.json(result);
}

export async function getItemController(req: Request, res: Response) {
  const item = await getItemById(req.params.id);
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(item);
}

export async function updateItemController(req: Request, res: Response) {
  const userId = (req as any).user?.id as string | undefined;
  const result = await updateItem(userId, req.params.id, req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.json(result.data);
}

export async function deleteItemController(req: Request, res: Response) {
  const userId = (req as any).user?.id as string | undefined;
  const result = await deleteItem(userId, req.params.id);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.json({ ok: true });
}

export async function addCommentController(req: Request, res: Response) {
  const userId = (req as any).user?.id as string | undefined;
  const result = await addCommentToItem(userId, req.params.id, req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(201).json(result.data);
}

export async function listCommentsController(req: Request, res: Response) {
  const comments = await listItemComments(req.params.id);
  return res.json(comments);
}
