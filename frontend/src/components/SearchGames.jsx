import { useState } from "react";
import { searchGames } from "../services/api.js";
import GameCard from "./GameCard.jsx";

export default function SearchGames({ token }) {
  const [title, setTitle] = useState("");
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false); // já buscou alguma vez?

  async function handleSubmit(event) {
    event.preventDefault(); // impede o navegador de recarregar a página

    if (title.trim() === "") {
      setError("Digite o nome de um jogo para buscar");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const resultado = await searchGames(title);
      setGames(resultado);
    } catch (err) {
      setError(err.message);
      setGames([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }

  return (
    <section>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Digite o nome do jogo (ex: hollow knight)"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {searched && !loading && !error && games.length === 0 && (
        <p className="muted">Nenhum jogo encontrado.</p>
      )}

      <ul className="results">
        {games.map((game) => (
          <GameCard key={game.gameID} game={game} token={token} />
        ))}
      </ul>
    </section>
  );
}
