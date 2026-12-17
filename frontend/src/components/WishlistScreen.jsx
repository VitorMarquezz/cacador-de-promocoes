import { useEffect, useState } from "react";
import {
  getWishlist,
  addWishlistItem,
  deleteWishlistItem,
} from "../services/api.js";

const EMPTY_FORM = { title: "", targetPrice: "" };

export default function WishlistScreen({ token }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      const data = await getWishlist(token);
      setItems(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await addWishlistItem(token, {
        title: form.title,
        targetPrice: Number(form.targetPrice),
      });
      setForm(EMPTY_FORM);
      await loadItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await deleteWishlistItem(token, id);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <form className="register-form" onSubmit={handleSubmit}>
        <label>
          Jogo
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Preço-alvo (R$)
          <input
            name="targetPrice"
            type="number"
            step="0.01"
            min="0.01"
            value={form.targetPrice}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Adicionando..." : "Adicionar à lista"}
        </button>

        {error && <p className="error">{error}</p>}
      </form>

      <ul className="results" style={{ marginTop: 20 }}>
        {items.length === 0 && <p className="muted">Sua lista está vazia.</p>}
        {items.map((item) => (
          <li key={item.id} className="card">
            <div className="card-info">
              <strong>{item.title}</strong>
              <span className="price">
                Alvo: R$ {Number(item.targetPrice).toFixed(2)}
              </span>
            </div>
            <button onClick={() => handleDelete(item.id)}>Remover</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
