import { Router } from "express";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../lib/jwtSecret";
import { authMiddleware } from "../middlewares/auth";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Nome é obrigatório" });
  }

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({ error: "Email e senha são obrigatórios" });
  }

  if (password.length < 8) {
    return res
      .status(400)
      .json({ error: "A senha deve conter pelo menos 8 caracteres" });
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing !== null) {
    return res.status(409).json({ error: "Email já cadastrado" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
    },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  res.status(201).json(user);
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({ error: "Email e senha são obrigatórios" });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user === null) {
    return res.status(401).json({ error: "Email ou senha inválidos" });
  }

  const senhaCorreta = await bcrypt.compare(password, user.password);

  if (senhaCorreta !== true) {
    return res.status(401).json({ error: "Email ou senha inválidos" });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "5d" });

  res.json({ token });
});

authRouter.get("/me", authMiddleware, (req, res) => {
  res.json({ userId: req.userId });
});
