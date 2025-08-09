import { prisma } from "../config/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { OAuth2Client } from "google-auth-library";
import appleSignin from "apple-signin-auth";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  bio: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const ssoSchema = z.object({
  provider: z.enum(["GOOGLE", "APPLE", "FACEBOOK", "X"]),
  idToken: z.string().min(10),
  name: z.string().optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().url().optional(),
});

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : undefined;

export async function registerUser(input: unknown) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };
  const { email, password, name, bio } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { ok: false as const, error: "Email already in use" };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash, name, bio },
    select: { id: true, email: true, name: true, bio: true, ratingAverage: true, ratingsCount: true }
  });

  const token = signToken(user.id);
  return { ok: true as const, data: { user, token } };
}

export async function loginUser(input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) return { ok: false as const, error: "Invalid credentials" };

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return { ok: false as const, error: "Invalid credentials" };

  const safeUser = { id: user.id, email: user.email, name: user.name, bio: user.bio, ratingAverage: user.ratingAverage, ratingsCount: user.ratingsCount };
  const token = signToken(user.id);
  return { ok: true as const, data: { user: safeUser, token } };
}

export async function loginWithSSO(input: unknown) {
  const parsed = ssoSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };
  const { provider, idToken, name, email, avatarUrl } = parsed.data;

  let providerId: string | undefined;
  let resolvedEmail: string | undefined = email;
  let resolvedName: string | undefined = name;

  if (provider === "GOOGLE") {
    if (!googleClient) return { ok: false as const, error: "Google not configured" };
    const ticket = await googleClient.verifyIdToken({ idToken, audience: googleClientId });
    const payload = ticket.getPayload();
    if (!payload?.sub) return { ok: false as const, error: "Invalid Google token" };
    providerId = payload.sub;
    resolvedEmail = resolvedEmail ?? payload.email ?? undefined;
    resolvedName = resolvedName ?? payload.name ?? undefined;
  } else if (provider === "APPLE") {
    try {
      const payloadJson = Buffer.from(idToken.split(".")[1], "base64").toString("utf8");
      const payload = JSON.parse(payloadJson);
      providerId = payload.sub;
      resolvedEmail = resolvedEmail ?? payload.email ?? undefined;
      resolvedName = resolvedName ?? name;
    } catch {
      return { ok: false as const, error: "Invalid Apple token" };
    }
  } else if (provider === "FACEBOOK" || provider === "X") {
    if (!resolvedEmail && !resolvedName) return { ok: false as const, error: "Email or name required" };
    providerId = idToken.slice(0, 20);
  }

  if (!providerId) return { ok: false as const, error: "Invalid token" };

  const user = await prisma.user.upsert({
    where: {
      authProvider_authProviderId: { authProvider: provider as any, authProviderId: providerId },
    },
    update: {
      email: resolvedEmail,
      name: resolvedName ?? "User",
      avatarUrl,
    },
    create: {
      email: resolvedEmail,
      name: resolvedName ?? "User",
      avatarUrl,
      authProvider: provider as any,
      authProviderId: providerId,
    },
    select: { id: true, email: true, name: true, bio: true, ratingAverage: true, ratingsCount: true },
  });

  const token = signToken(user.id);
  return { ok: true as const, data: { user, token } };
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, bio: true, ratingAverage: true, ratingsCount: true, createdAt: true }
  });
}

function signToken(userId: string) {
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  return jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
}
