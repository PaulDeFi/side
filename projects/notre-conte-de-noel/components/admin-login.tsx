"use client";

import { useState } from "react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Mot de passe refusé, ou ADMIN_PASSWORD non défini.");
      return;
    }
    window.location.reload();
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={submit}>
      <input
        type="password"
        className="w-full rounded-2xl border border-border bg-card px-4 py-3"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        data-testid="admin-password"
        placeholder="Mot de passe"
      />
      {error ? <p className="text-sm text-primary">{error}</p> : null}
      <button className="w-full rounded-full bg-primary px-4 py-3 text-primary-foreground" type="submit">
        Entrer
      </button>
    </form>
  );
}
