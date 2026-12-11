"use client";

import { useState } from "react";

export function RetractForm() {
  const [sent, setSent] = useState(false);
  if (sent) {
    return <p className="mt-6 rounded-2xl border border-border bg-card p-4">Demande enregistrée dans votre navigateur. En production, elle partira à paul@instatech.fr.</p>;
  }
  return (
    <form
      className="mt-6 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <input required className="min-h-12 w-full rounded-2xl border border-border px-4" placeholder="E-mail de la commande" type="email" />
      <input className="min-h-12 w-full rounded-2xl border border-border px-4" placeholder="N° de commande" />
      <textarea required className="min-h-28 w-full rounded-2xl border border-border px-4 py-3" placeholder="Votre demande" />
      <button className="min-h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground" type="submit">
        Envoyer
      </button>
    </form>
  );
}
