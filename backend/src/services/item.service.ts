import { prisma } from "../config/prisma";
import { z } from "zod";

const createItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.coerce.number().positive(),
  conditionType: z.enum(["NEW", "PRELOVED"]),
  images: z.array(z.string().url()).max(10).default([]),
});

const updateItemSchema = createItemSchema.partial();

export async function createItem(userId: string | undefined, input: unknown) {
  if (!userId) return { ok: false as const, error: "Unauthorized" };
  const parsed = createItemSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };

  const { title, description, price, conditionType, images } = parsed.data;
  const item = await prisma.item.create({
    data: { title, description, price, conditionType, images, sellerId: userId },
  });
  return { ok: true as const, data: item };
}

export async function listItems(query: any) {
  const conditionType = typeof query.type === "string" && ["NEW", "PRELOVED"].includes(query.type)
    ? (query.type as "NEW" | "PRELOVED")
    : undefined;
  const take = query.take ? Number(query.take) : 20;
  const skip = query.skip ? Number(query.skip) : 0;

  const where = conditionType ? { conditionType } : {};

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { seller: { select: { id: true, name: true, ratingAverage: true, ratingsCount: true } } },
    }),
    prisma.item.count({ where }),
  ]);

  return { items, total, take, skip };
}

export async function getItemById(id: string) {
  return prisma.item.findUnique({
    where: { id },
    include: {
      seller: { select: { id: true, name: true, ratingAverage: true, ratingsCount: true } },
    },
  });
}

export async function updateItem(userId: string | undefined, id: string, input: unknown) {
  if (!userId) return { ok: false as const, error: "Unauthorized" };
  const parsed = updateItemSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };

  const existing = await prisma.item.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== userId) return { ok: false as const, error: "Not found or forbidden" };

  const item = await prisma.item.update({ where: { id }, data: parsed.data });
  return { ok: true as const, data: item };
}

export async function deleteItem(userId: string | undefined, id: string) {
  if (!userId) return { ok: false as const, error: "Unauthorized" };
  const existing = await prisma.item.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== userId) return { ok: false as const, error: "Not found or forbidden" };

  await prisma.item.delete({ where: { id } });
  return { ok: true as const };
}

const commentSchema = z.object({ content: z.string().min(1) });

export async function addCommentToItem(userId: string | undefined, itemId: string, input: unknown) {
  if (!userId) return { ok: false as const, error: "Unauthorized" };
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.flatten().fieldErrors };

  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) return { ok: false as const, error: "Item not found" };

  const comment = await prisma.comment.create({
    data: { content: parsed.data.content, itemId, authorId: userId },
  });
  return { ok: true as const, data: comment };
}

export async function listItemComments(itemId: string) {
  return prisma.comment.findMany({
    where: { itemId },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, name: true } } },
  });
}
