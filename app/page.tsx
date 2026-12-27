"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getRecommendation, DECISION_RULES } from "@/lib/recommendation";
import { calculateCosts } from "@/lib/costCalculator";
import { simulateElasticity } from "@/lib/elasticity";

const initialTraffic = [20,15,10,8,5,10,25,50,80,100,120,150,130,110,90,100,120,140,100,80,60,40,30,20];
const templates: Record<string, number[]> = {
  "College ERP": [5,3,2,2,2,5,20,60,120,180,200,220,210,180,160,180,220,240,180,100,50,25,15,8],
  "Food Delivery": [8,5,3,2,3,8,20,40,70,90,110,130,100,80,70,90,140,190,220,200,150,80,35,15],
  "Custom Workload": initialTraffic,
};

const money = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function Home() {
  const [workload, setWorkload] = useState("College ERP");
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(100);
  const [dataOut, setDataOut] = useState(50);
  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);
  const [traffic, setTraffic] = useState<number[]>(templates["College ERP"]);
  const [scenarioName, setScenarioName] = useState("My CloudWise scenario");
  const [saved, setSaved] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [apiBusy, setApiBusy] = useState(false);

  const peak = Math.max(...traffic);
  const recommendation = useMemo(() => getRecommendation({
    workload, users, storage, dataOut, osControl, campusData,
  }), [workload, users, storage, dataOut, osControl, campusData]);
  const costs = useMemo(() => calculateCosts({
    peakRequests: peak, users, storage, dataOut,
  }), [peak, users, storage, dataOut]);
  const elasticity = useMemo(() => simulateElasticity(traffic), [traffic]);
  const cheapest = Math.min(...costs.map(c => c.total));
  const payload = { workload, users, storage, dataOut, osControl, campusData, traffic };

  async function loadScenarios() {
    try {
      const res = await fetch("/api/scenarios");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSaved(data.scenarios || []);
    } catch (e: any) {
      setMessage(e.message || "Could not load saved scenarios. Check database setup.");
    }
  }

  async function saveScenario() {
    setApiBusy(true); setMessage("");
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scenarioName, payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage(`Saved! Share URL: ${window.location.origin}${data.url}`);
      await loadScenarios();
    } catch (e: any) {
      setMessage(e.message || "Save failed. Configure DATABASE_URL and create the table.");
    } finally { setApiBusy(false); }
  }

  function updateTraffic(index: number, value: number) {
    setTraffic(old => old.map((v, i) => i === index ? Math.max(0, value) : v));
  }

  const selectedA = saved.find(s => s.id === compareA);
  const selectedB = saved.find(s => s.id === compareB);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-slate-900 p-6 md:block">
        <h1 className="text-2xl font-bold text-blue-400">☁ CloudWise</h1>
        <p className="mt-2 text-xs text-slate-400">Cloud Service & Cost Advisor</p>
        <nav className="mt-10 space-y-2 text-sm">
          <a href="#overview" className="block rounded-lg bg-blue-600 px-4 py-3">Dashboard</a>
          <a href="#workload" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">Workload</a>
          <a href="#recommendation" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">Recommendations</a>
          <a href="#costs" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">Cost Analysis</a>
          <a href="#elasticity" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">Elasticity Simulator</a>
          <a href="#scenarios" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">Saved Scenarios</a>
          <a href="#rules" className="block rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800">How We Decide</a>
        </nav>
        <div className="absolute bottom-6 text-xs text-slate-500">CloudWise · Problem 2</div>
      </aside>

      <section className="p-5 md:ml-64 md:p-9">
        <header id="overview" className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-400">CLOUD COMPUTING ADVISOR</p>
            <h2 className="mt-2 text-3xl font-bold">CloudWise Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">Estimate costs, choose a cloud model and simulate elastic scaling.</p>
          </div>
          <span className="rounded-full border border-green-800 bg-green-950 px-4 py-2 text-xs text-green-300">Simulation only · No real charges</span>
        </header>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Active users", users.toLocaleString("en-IN")],
            ["Peak traffic", `${peak} req/s`],
            ["Storage", `${storage} GB`],
            ["Peak PaaS instances", `${elasticity.fixedInstances}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">{label}</p><p className="mt-3 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <section id="workload" className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-xl font-semibold">1. Workload configuration</h3>
            <label className="mt-5 block text-sm text-slate-300">Workload template</label>
            <select value={workload} onChange={e => { setWorkload(e.target.value); if (templates[e.target.value]) setTraffic(templates[e.target.value]); }} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 p-3">
              <option>College ERP</option><option>Food Delivery</option><option>Custom Workload</option>
            </select>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-300">Users
                <input type="number" min="1" value={users} onChange={e => setUsers(Math.max(1, Number(e.target.value) || 1))} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"/>
              </label>
              <label className="text-sm text-slate-300">Storage (GB)
                <input type="number" min="0" value={storage} onChange={e => setStorage(Math.max(0, Number(e.target.value) || 0))} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"/>
              </label>
              <label className="text-sm text-slate-300">Data out (GB/month)
                <input type="number" min="0" value={dataOut} onChange={e => setDataOut(Math.max(0, Number(e.target.value) || 0))} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"/>
              </label>
            </div>
            <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={osControl} onChange={e => setOsControl(e.target.checked)}/> OS-level control required</label>
            <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={campusData} onChange={e => setCampusData(e.target.checked)}/> Data must stay on campus</label>
            <p className="mt-5 text-xs text-slate-500">Traffic templates can be selected above or edited hour by hour in the simulator.</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-xl font-semibold">2. Cloud recommendation</h3>
            <div id="recommendation" className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-blue-900 bg-blue-950/30 p-4">
                <p className="text-xs text-blue-300">SERVICE MODEL</p><h4 className="mt-2 text-2xl font-bold">{recommendation.serviceModel}</h4>
                <p className="mt-3 text-sm leading-6 text-slate-300">{recommendation.serviceReason}</p>
              </div>
              <div className="rounded-lg border border-green-900 bg-green-950/30 p-4">
                <p className="text-xs text-green-300">DEPLOYMENT MODEL</p><h4 className="mt-2 text-2xl font-bold">{recommendation.deploymentModel}</h4>
                <p className="mt-3 text-sm leading-6 text-slate-300">{recommendation.deploymentReason}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="costs" className="mt-9">
          <p className="text-xs font-semibold tracking-wider text-blue-400">CLOUD ECONOMICS</p>
          <h3 className="mt-2 text-2xl font-bold">3. Monthly cost comparison</h3>
          <p className="mt-2 text-sm text-slate-400">30-day month; compute, storage and transfer shown separately. Costs are simulated in INR.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {costs.map(item => (
              <article key={item.name} className={`rounded-xl border p-5 ${item.total === cheapest ? "border-green-600 bg-green-950/20" : "border-slate-800 bg-slate-900"}`}>
                {item.total === cheapest && <span className="rounded-full bg-green-900 px-3 py-1 text-xs text-green-200">Lowest cost</span>}
                <h4 className="mt-3 font-semibold">{item.name}</h4><p className="mt-3 text-2xl font-bold text-blue-300">{money(item.total)}</p>
                <p className="mt-1 text-xs text-slate-500">{item.description}</p>
                <div className="mt-4 space-y-2 border-t border-slate-700 pt-4 text-sm">
                  <div className="flex justify-between"><span className="text-slate-400">Compute</span><span>{money(item.compute)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Storage</span><span>{money(item.storage)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Transfer</span><span>{money(item.transfer)}</span></div>
                  <div className="flex justify-between border-t border-slate-700 pt-2 font-semibold"><span>Total</span><span>{money(item.total)}</span></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="elasticity" className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-2xl font-bold">4. Elasticity simulator</h3>
          <p className="mt-2 text-sm text-slate-400">Edit requests per second for each hour. PaaS capacity is 150 req/s at 70% target utilisation; scale-up takes one hour.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {traffic.map((v, i) => (
              <label key={i} className="text-xs text-slate-400">{String(i).padStart(2, "0")}:00
                <input type="number" min="0" value={v} onChange={e => updateTraffic(i, Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-slate-700 bg-slate-800 p-2 text-white"/>
              </label>
            ))}
          </div>
          <div className="mt-6 overflow-x-auto">
            <div className="flex h-52 min-w-[650px] items-end gap-1 border-b border-slate-700">
              {elasticity.rows.map(row => (
                <div key={row.hour} className="flex h-full flex-1 flex-col justify-end gap-1" title={`${row.hour}:00 · required ${row.required}, available ${row.available}`}>
                  <div className="w-full rounded-t bg-blue-500" style={{ height: `${Math.max(2, row.required / elasticity.fixedInstances * 100)}%` }}/>
                  <div className={`w-full ${row.breach ? "bg-red-500" : "bg-emerald-500"}`} style={{ height: `${Math.max(2, row.available / elasticity.fixedInstances * 100)}%` }}/>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-500"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
            <p className="mt-2 text-xs text-slate-500">Blue = instances required; green = instances available after the one-hour delay; red = insufficient instances (SLA breach).</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Fixed peak instances", elasticity.fixedInstances],
              ["Over-provisioning waste", `${elasticity.wastePercent.toFixed(1)}%`],
              ["Estimated monthly savings", money(elasticity.moneySaved)],
              ["SLA breach hours", elasticity.breachHours.length ? elasticity.breachHours.map(h => `${String(h).padStart(2,"0")}:00`).join(", ") : "None"],
            ].map(([label, value]) => <div key={String(label)} className="rounded-lg bg-slate-800 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 break-words text-lg font-bold">{value}</p></div>)}
          </div>
          <p className="mt-4 text-xs text-slate-500">Savings compare fixed peak provisioning with the simulated available-instance schedule, repeating the 24-hour curve for 30 days. A breach occurs when the previous hour's provisioned count is below current demand.</p>
        </section>

        <section id="scenarios" className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-2xl font-bold">5. Saved scenarios</h3>
          <p className="mt-2 text-sm text-slate-400">Save the current workload to Neon PostgreSQL and share its unique URL.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input value={scenarioName} onChange={e => setScenarioName(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 p-3" placeholder="Scenario name"/>
            <button disabled={apiBusy} onClick={saveScenario} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50">{apiBusy ? "Saving…" : "Save scenario"}</button>
            <button onClick={loadScenarios} className="rounded-lg border border-slate-700 px-5 py-3 hover:bg-slate-800">Refresh list</button>
          </div>
          {message && <p className="mt-4 break-all text-sm text-cyan-300">{message}</p>}
          <div className="mt-5 space-y-2">
            {saved.map(s => <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-800 p-3 text-sm">
              <span>{s.name}</span><Link className="text-blue-300 hover:underline" href={`/scenario/${s.id}`}>Open / share scenario →</Link>
            </div>)}
            {!saved.length && <p className="text-sm text-slate-500">Click Refresh list after configuring the database, or save your first scenario.</p>}
          </div>
          {saved.length >= 2 && <div className="mt-6 border-t border-slate-700 pt-5">
            <h4 className="font-semibold">Compare two saved scenarios</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <select value={compareA} onChange={e => setCompareA(e.target.value)} className="rounded-lg bg-slate-800 p-3"><option value="">Select scenario A</option>{saved.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <select value={compareB} onChange={e => setCompareB(e.target.value)} className="rounded-lg bg-slate-800 p-3"><option value="">Select scenario B</option>{saved.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </div>
            {selectedA && selectedB && <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[selectedA, selectedB].map(s => <div key={s.id} className="rounded-lg bg-slate-800 p-4"><p className="font-semibold">{s.name}</p><p className="mt-2 text-sm text-slate-400">Users: {s.payload.users} · Storage: {s.payload.storage} GB · Peak: {Math.max(...s.payload.traffic)} req/s</p></div>)}
            </div>}
          </div>}
        </section>

        <section id="rules" className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-2xl font-bold">6. How we decide</h3>
          <p className="mt-2 text-sm text-slate-400">Transparent rules used by the recommendation engine.</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-300">{DECISION_RULES.map(rule => <li key={rule}>{rule}</li>)}</ol>
        </section>

        <footer className="mt-10 border-t border-slate-800 pt-5 text-xs text-slate-500">
          CloudWise · Fundamental Cloud Computing (25VA302) · All costs are fictional simulations, not real cloud quotes.
        </footer>
      </section>
    </main>
  );
}
