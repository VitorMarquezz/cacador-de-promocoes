// Mostra um jogo vindo da CheapShark.
// O link de "redirect" é o jeito oficial da CheapShark mandar o usuário pra loja.

import { useState } from "react";
import { addWishlistItem } from "../services/api.js";

export default function GameCard({ game, token }) {
  const dealUrl = `https://www.cheapshark.com/redirect?dealID=${game.cheapestDealID}`;
  const [editing, setEditing] = useState(false);
  const [targetPrice, setTargetPrice] = useState(game.cheapest);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [error, setError] = useState("");

  async function handleConfirm() {
    const valor = Number(targetPrice);
    if (!valor || valor <= 0) {
      setError("Digite um preço-alvo válido");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError("");
    try {
      await addWishlistItem(token, { title: game.external, targetPrice: valor });
      setStatus("done");
      setEditing(false);
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  return (
    <li className="card">
      <img src={game.thumb} alt={game.external} />
      <div className="card-info">
        <strong>{game.external}</strong>
        <span className="price">US$ {Number(game.cheapest).toFixed(2)}</span>
      </div>
      <a href={dealUrl} target="_blank" rel="noreferrer">
        Ver oferta
      </a>

      {token && !editing && status !== "done" && (
        <button onClick={() => setEditing(true)}>Adicionar à lista</button>
      )}

      {token && editing && (
        <div>
          <label>
            Preço-alvo
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
            />
          </label>
          <button onClick={handleConfirm} disabled={status === "loading"}>
            {status === "loading" ? "Salvando..." : "Confirmar"}
          </button>
          <button onClick={() => setEditing(false)}>Cancelar</button>
        </div>
      )}

      {status === "done" && <p className="success">Adicionado à lista!</p>}
      {status === "error" && <p className="error">{error}</p>}
    </li>
  );
}
