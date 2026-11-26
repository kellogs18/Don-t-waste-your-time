"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UnlockPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setBusy(false);
    if (res.ok) router.replace("/");
    else setError(res.status === 401 ? "Code incorrect." : "Accès indisponible.");
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-end gap-4 p-4 pb-10">
      <h1 className="text-2xl font-bold">Flip ou pas</h1>
      <p className="text-neutral-600 dark:text-neutral-400">Version de test. Entre le code d&apos;accès.</p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          type="password"
          autoComplete="current-password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="rounded-xl border border-neutral-300 bg-transparent px-4 py-4 text-lg dark:border-neutral-700"
          placeholder="Code d'accès"
          aria-label="Code d'accès"
        />
        {error && <p className="text-red-600">{error}</p>}
        <button
          disabled={busy || !code}
          className="rounded-xl bg-neutral-900 py-4 text-lg font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-neutral-900"
        >
          {busy ? "…" : "Entrer"}
        </button>
      </form>
    </main>
  );
}
