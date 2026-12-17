// Toda conversa com o backend passa por aqui.
// Assim, se a URL ou o formato de erro mudar, você mexe em um lugar só.

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

async function apiRequest(path, { token, ...options } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers,
      ...options,
    });
  } catch {
    // fetch só cai aqui quando nem chegou no servidor (servidor desligado, sem internet...)
    throw new Error("Não consegui falar com o servidor. Ele está rodando?");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // O backend sempre responde erros como { error: "mensagem" }
    throw new Error(data?.error ?? `Erro ${response.status}`);
  }

  return data;
}

export function searchGames(title) {
  return apiRequest(`/games/search?title=${encodeURIComponent(title)}`);
}

export function registerUser({ name, email, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginUser({ email, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getWishlist(token) {
  return apiRequest("/wishlist", { token });
}

export function addWishlistItem(token, { title, targetPrice }) {
  return apiRequest("/wishlist", {
    token,
    method: "POST",
    body: JSON.stringify({ title, targetPrice }),
  });
}

export function deleteWishlistItem(token, id) {
  return apiRequest(`/wishlist/${id}`, {
    token,
    method: "DELETE",
  });
}
