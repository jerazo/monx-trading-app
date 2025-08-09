import { Request, Response } from "express";
import { getUserProfile, listUserRatings, rateUser } from "../services/user.service";

export async function getUserProfileController(req: Request, res: Response) {
  const user = await getUserProfile(req.params.id);
  if (!user) return res.status(404).json({ error: "Not found" });
  return res.json(user);
}

export async function listUserRatingsController(req: Request, res: Response) {
  const ratings = await listUserRatings(req.params.id);
  return res.json(ratings);
}

export async function rateUserController(req: Request, res: Response) {
  const raterId = (req as any).user?.id as string | undefined;
  const rateeId = req.params.id;
  const result = await rateUser(raterId, rateeId, req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(201).json(result.data);
}
