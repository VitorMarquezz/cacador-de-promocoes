import { useState } from "react";
import { registerUser } from "../services/api.js";

const EMPTY_FORM = { name: "", email: "", password: "" };

export default function RegisterForm() {
  // Um objeto só para o formulário inteiro, em vez de 3 useState.
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Um handler para todos os campos: usa o "name" do input como chave.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const user = await registerUser(form);
      setSuccess(`Conta criada! Bem-vindo, ${user.name}.`);
      setForm(EMPTY_FORM);
    } catch (err) {
      // A mensagem vem do backend (ex: "Email já cadastrado")
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="register-form" onSubmit={handleSubmit}>
      <label>
        Nome
        <input name="name" value={form.name} onChange={handleChange} required />
      </label>
      <label>
        E-mail
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Senha (mínimo 8 caracteres)
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          required
        />
      </label>

      <button type="submit" disabled={loading}>
        {loading ? "Criando..." : "Criar conta"}
      </button>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
    </form>
  );
}
