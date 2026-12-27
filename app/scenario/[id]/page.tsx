"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SharedScenario({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [scenario, setScenario] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(p => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/scenarios/${id}`)
      .then(async r => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Unable to load scenario");
        setScenario(data.scenario);
      })
      .catch(e => setError(e.message));
  }, [id]);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-blue-400 hover:underline">← CloudWise dashboard</Link>
        <h1 className="mt-8 text-3xl font-bold">Shared CloudWise scenario</h1>
        {error && <p className="mt-6 text-red-400">{error}</p>}
        {!scenario && !error && <p className="mt-6 text-slate-400">Loading scenario…</p>}
        {scenario && (
          <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">{scenario.name}</h2>
            <p className="mt-2 text-sm text-slate-400">
              Created: {new Date(scenario.created_at).toLocaleString()}
            </p>
            <pre className="mt-5 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
              {JSON.stringify(scenario.payload, null, 2)}
            </pre>
          </section>
        )}
      </div>
    </main>
  );
}
