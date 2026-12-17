import { Router } from "express";
import { checkPrices } from "../services/priceChecker";

export const jobsRouter = Router();

jobsRouter.post("/check-prices", async (req, res) => {
  const secret = req.headers["x-cron-secret"];

  if (secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: "Não autorizado" });
  }

  const alertas = await checkPrices();

  res.json({ itensComAlerta: alertas.length });
});