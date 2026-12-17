import { useState } from "react";
import SearchGames from "./components/SearchGames.jsx";
import RegisterForm from "./components/RegisterForm.jsx";
import LoginForm from "./components/LoginForm.jsx";
import WishlistScreen from "./components/WishlistScreen.jsx";

export default function App() {
  const [screen, setScreen] = useState("search");
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  function handleLogin(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setScreen("wishlist");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setScreen("search");
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🎮 Caçador de Promoções</h1>
        <nav>
          <button
            className={screen === "search" ? "tab active" : "tab"}
            onClick={() => setScreen("search")}
          >
            Buscar jogos
          </button>

          {!token && (
            <>
              <button
                className={screen === "register" ? "tab active" : "tab"}
                onClick={() => setScreen("register")}
              >
                Criar conta
              </button>
              <button
                className={screen === "login" ? "tab active" : "tab"}
                onClick={() => setScreen("login")}
              >
                Entrar
              </button>
            </>
          )}

          {token && (
            <>
              <button
                className={screen === "wishlist" ? "tab active" : "tab"}
                onClick={() => setScreen("wishlist")}
              >
                Minha lista
              </button>
              <button className="tab" onClick={handleLogout}>
                Sair
              </button>
            </>
          )}
        </nav>
      </header>

      <main>
        {screen === "search" && <SearchGames token={token} />}
        {screen === "register" && !token && <RegisterForm />}
        {screen === "login" && !token && <LoginForm onLogin={handleLogin} />}
        {screen === "wishlist" && token && <WishlistScreen token={token} />}
      </main>
    </div>
  );
}
