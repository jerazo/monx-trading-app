import { prisma } from "../config/prisma";
import { z } from "zod";

export async function getUserProfile(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      bio: true,
      ratingAverage: true,
      ratingsCount: true,
      createdAt: true,
      items: {
        select: { id: true, title: true, price: true, conditionType: true, images: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export async function listUserRatings(userId: string) {
  return prisma.rating.findMany({
    where: { rateeId: userId },
    orderBy: { createdAt: "desc" },
    include: { rater: { select: { id: true, name: true } } },
  });
}

const ratingSchema = z.object({
  score: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

export async function rateUser(raterId: string | undefined, rateeId: string, input: unknown) {
  if (!raterId) return { ok: false as const, error: "Unauthorized" };
  if (raterId === rateeId) return { ok: false as const, error: "Cannot rate yourself" };

  const parsed = ratingSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };

  const { score, comment } = parsed.data;

  // Upsert rating from rater to ratee
  const rating = await prisma.rating.upsert({
    where: { raterId_rateeId: { raterId, rateeId } },
    update: { score, comment },
    create: { raterId, rateeId, score, comment },
  });

  // Recompute aggregates
  const aggregate = await prisma.rating.aggregate({
    where: { rateeId },
    _avg: { score: true },
    _count: { score: true },
  });

  await prisma.user.update({
    where: { id: rateeId },
    data: {
      ratingAverage: aggregate._avg.score ?? 0,
      ratingsCount: aggregate._count.score ?? 0,
    },
  });

  return { ok: true as const, data: rating };
}
