import { Request, Response } from "express";
import { loginUser, registerUser, getUserById, loginWithSSO } from "../services/auth.service";

export async function registerController(req: Request, res: Response) {
  const result = await registerUser(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(201).json(result.data);
}

export async function loginController(req: Request, res: Response) {
  const result = await loginUser(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.json(result.data);
}

export async function ssoController(req: Request, res: Response) {
  const result = await loginWithSSO(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.json(result.data);
}

export async function meController(req: Request, res: Response) {
  const userId = (req as any).user?.id as string | undefined;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const user = await getUserById(userId);
  if (!user) return res.status(404).json({ error: "Not found" });
  return res.json(user);
}
