
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError("Correo o contraseña incorrectos.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <form
        onSubmit={login}
        className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8"
      >
        <h1 className="text-3xl font-black text-[#173B63] text-center">
          PAUDETH
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Sistema de administración comercial
        </p>

        <label className="block mb-2 font-semibold">
          Correo electrónico
        </label>

        <input
          type="email"
          className="w-full border rounded-lg p-3 mb-5"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label className="block mb-2 font-semibold">
          Contraseña
        </label>

        <input
          type="password"
          className="w-full border rounded-lg p-3 mb-5"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <p className="text-red-600 text-sm mb-4">{error}</p>
        )}

        <button
          disabled={loading}
          className="w-full bg-[#173B63] text-white p-3 rounded-lg font-bold disabled:opacity-50"
        >
          {loading ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>
    </main>
  );
}
