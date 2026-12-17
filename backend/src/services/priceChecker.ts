import { prisma } from "../lib/prisma";
import { searchGames } from "./cheapshark";
import { resend } from "../lib/resend";

function isSameDay(a: Date, b: Date) {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

export async function checkPrices() {
  const items = await prisma.wishlist.findMany({
    include: {
      user: true,
      priceHistory: { orderBy: { checkedAt: "desc" }, take: 1 },
    },
  });

  const alertas = [];

  for (const item of items) {
    const ultimaChecagem = item.priceHistory[0];

    if (ultimaChecagem && isSameDay(ultimaChecagem.checkedAt, new Date())) {
      continue; // já checou esse item hoje — não duplica (idempotência)
    }

    const jogos = await searchGames(item.title);
    if (jogos.length === 0) continue;

    const preco = parseFloat(jogos[0].cheapest);

    await prisma.priceHistory.create({
      data: { wishlistId: item.id, price: preco },
    });

    if (preco <= item.targetPrice) {
  await resend.emails.send({
    from: "onboarding@resend.dev",
    to: item.user.email,
    subject: `Alerta de preço: ${item.title}`,
    html: `<p>O jogo <strong>${item.title}</strong> está por R$ ${preco.toFixed(2)}, dentro do seu alvo de R$ ${item.targetPrice.toFixed(2)}!</p>`,
  });

  alertas.push({ item, preco });
}
  }

  return alertas;
}