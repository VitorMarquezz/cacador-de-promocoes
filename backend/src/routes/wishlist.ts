import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware } from "../middlewares/auth";

export const wishlistRouter = Router();

wishlistRouter.use(authMiddleware);

wishlistRouter.post("/", async (req, res) => {
  const { title, targetPrice } = req.body ?? {};
  const userId = req.userId;

  if (typeof userId !== "string") {
    return res.status(400).json({ error: "userId não encontrado" });
  }

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Titulo é obrigatório" });
  }

  if (typeof targetPrice !== "number" || targetPrice <= 0) {
    return res.status(400).json({ error: "Target price inexistente" });
  }

  const game = await prisma.wishlist.create({
    data: {
      title,
      targetPrice,
      userId,
    },
  });

  res.status(201).json(game);
});

wishlistRouter.get("/", async (req, res) => {
  const userId = req.userId;

  if (typeof userId !== "string") {
    return res.status(400).json({ error: "userId não encontrado" });
  }

  const resultadoWishlist = await prisma.wishlist.findMany({
    where: { userId },
  });

  return res.status(200).json(resultadoWishlist);
});

wishlistRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const userId = req.userId;

  if (typeof userId !== "string") {
    return res.status(400).json({ error: "userId não encontrado" });
  }

  const item = await prisma.wishlist.findUnique({
    where: { id },
  });

  if (item === null || item.userId !== userId) {
    return res.status(404).json({ error: "Item não encontrado" });
  }

  await prisma.wishlist.delete({
    where: { id },
  });

  
  res.status(204).send()
});
