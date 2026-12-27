"use client";

import { useState } from "react";
import { getRecommendation } from "@/lib/recommendation";
import { calculateCosts } from "@/lib/costCalculator";
export default function Home() {
  const [workload, setWorkload] = useState("College ERP");
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(100);
  const [dataOut, setDataOut] = useState(50);
  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);

  const [traffic, setTraffic] = useState([
    20, 15, 10, 8, 5, 10, 25, 50,
    80, 100, 120, 150, 130, 110, 90,
    100, 120, 140, 100, 80, 60, 40, 30, 20
  ]);
const recommendation = getRecommendation({
  workload,
  users,
  storage,
  dataOut,
  osControl,
  campusData,
});
  const peak = Math.max(...traffic);
  const costComparison = calculateCosts({
  peakRequests: peak,
  users,
  storage,
  dataOut,
});

const cheapestCost = Math.min(
  ...costComparison.map((item) => item.total)
);
  const instances = Math.max(1, Math.ceil(peak / 70));
  
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-slate-900 p-6 md:block">
        <h1 className="text-2xl font-bold text-blue-400">
          ☁ CloudWise
        </h1>

        <p className="mt-2 text-xs text-slate-400">
          Cloud Service & Cost Advisor
        </p>

        <nav className="mt-12 space-y-3">
          {["Dashboard", "Workload", "Cost Analysis",
            "Elasticity Simulator", "Saved Scenarios",
            "How We Decide"].map((item, index) => (
            <div
              key={item}
              className={`rounded-lg px-4 py-3 text-sm ${
                index === 0
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              {item}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-6 text-xs text-slate-500">
          CloudWise © 2026
        </div>
      </aside>

      <section className="p-5 md:ml-64 md:p-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-blue-400">
              CLOUD COMPUTING ADVISOR
            </p>
            <h2 className="mt-2 text-3xl font-bold">
              Dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Analyse your workload and discover the best cloud solution.
            </p>
          </div>

          <div className="rounded-lg border border-green-700 bg-green-950 px-4 py-2 text-sm text-green-400">
            ● Simulation Mode
          </div>
        </header>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Active Users", users.toLocaleString()],
            ["Peak Traffic", `${peak} req/s`],
            ["Storage", `${storage} GB`],
            ["Required Instances", instances.toString()]
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">{label}</p>
              <h3 className="mt-3 text-2xl font-bold">{value}</h3>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-6 text-xl font-semibold">
              Workload Configuration
            </h3>

            <label className="mb-2 block text-sm text-slate-300">
              Workload Type
            </label>
            <select
              value={workload}
              onChange={(e) => setWorkload(e.target.value)}
              className="mb-5 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            >
              <option>College ERP</option>
              <option>Food Delivery</option>
              <option>E-commerce</option>
              <option>Custom Workload</option>
            </select>

            <label className="mb-2 block text-sm text-slate-300">
              Number of Users
            </label>
            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(Math.max(1, Number(e.target.value) || 1))}
              className="mb-5 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />

            <label className="mb-2 block text-sm text-slate-300">
              Storage (GB)
            </label>
            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) => setStorage(Math.max(0, Number(e.target.value) || 0))}
              className="mb-5 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />

            <label className="mb-2 block text-sm text-slate-300">
              Data Transfer Out (GB)
            </label>
            <input
              type="number"
              min="0"
              value={dataOut}
              onChange={(e) => setDataOut(Math.max(0, Number(e.target.value) || 0))}
              className="mb-5 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />

            <label className="flex items-center gap-3 py-3 text-sm">
              <input
                type="checkbox"
                checked={osControl}
                onChange={(e) => setOsControl(e.target.checked)}
              />
              I need OS-level control
            </label>

            <label className="flex items-center gap-3 py-3 text-sm">
              <input
                type="checkbox"
                checked={campusData}
                onChange={(e) => setCampusData(e.target.checked)}
              />
              Data must stay on campus
            </label>

            <p className="mt-5 text-xs text-slate-500">
              All costs and recommendations are simulated using the ABES Cloud rate card.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-2 text-xl font-semibold">
              24-Hour Traffic Curve
            </h3>

            <p className="mb-6 text-sm text-slate-400">
              Requests per second throughout the day.
            </p>

            <div className="flex h-56 items-end gap-1 border-b border-slate-700">
              {traffic.map((value, index) => (
                <div
                  key={index}
                  className="group relative flex-1 rounded-t bg-blue-500 hover:bg-cyan-400"
                  style={{
                    height: `${Math.max(3, (value / peak) * 100)}%`
                  }}
                  title={`${index}:00 - ${value} requests/sec`}
                />
              ))}
            </div>

            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>

            <div className="mt-8 rounded-lg bg-slate-800 p-4">
              <p className="text-sm text-slate-400">
                Peak traffic
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-400">
                {peak} requests/sec
              </p>
            </div>

            <div className="mt-4 rounded-lg bg-slate-800 p-4">
              <p className="text-sm text-slate-400">
                Estimated instances at peak
              </p>
              <p className="mt-2 text-2xl font-bold text-green-400">
                {instances}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-blue-900 bg-blue-950/40 p-6">
          <h3 className="text-xl font-semibold">
            Workload Summary
          </h3>
          <p className="mt-3 text-sm text-slate-300">
            You are analysing a {workload} workload with {users} users,
            {storage} GB storage and {dataOut} GB monthly data transfer.
          </p>
          <p className="mt-2 text-sm text-slate-400">
            OS control: {osControl ? "Required" : "Not required"} |
            Campus data: {campusData ? "Required" : "Not required"}
          </p>
        </div>

<div className="mt-8 grid gap-6 md:grid-cols-2">

  <div className="rounded-xl border border-blue-800 bg-slate-900 p-6">
    <p className="text-sm text-blue-400">
      RECOMMENDED SERVICE MODEL
    </p>

    <h3 className="mt-4 text-3xl font-bold text-white">
      {recommendation.serviceModel}
    </h3>

    <p className="mt-4 text-sm leading-6 text-slate-400">
      {recommendation.serviceReason}
    </p>
  </div>

  <div className="rounded-xl border border-green-800 bg-slate-900 p-6">
    <p className="text-sm text-green-400">
      RECOMMENDED DEPLOYMENT MODEL
    </p>

    <h3 className="mt-4 text-3xl font-bold text-white">
      {recommendation.deploymentModel}
    </h3>

    <p className="mt-4 text-sm leading-6 text-slate-400">
      {recommendation.deploymentReason}
    </p>
  </div>

</div>

{/* CLOUD COST COMPARISON */}

<div className="mt-10">

  <div className="mb-6">
    <p className="text-sm font-semibold text-blue-400">
      CLOUD ECONOMICS
    </p>

    <h2 className="mt-2 text-2xl font-bold">
      Monthly Cost Comparison
    </h2>

    <p className="mt-2 text-sm text-slate-400">
      Compare five infrastructure options using the fictional ABES Cloud rate card.
    </p>
  </div>

  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

    {costComparison.map((item) => (
      <div
        key={item.name}
        className={`rounded-xl border p-5 ${
          item.total === cheapestCost
            ? "border-green-600 bg-green-950/30"
            : "border-slate-800 bg-slate-900"
        }`}
      >

        {item.total === cheapestCost && (
          <span className="rounded-full bg-green-900 px-3 py-1 text-xs text-green-300">
            Lowest cost
          </span>
        )}

        <h3 className="mt-4 text-lg font-semibold">
          {item.name}
        </h3>

        <p className="mt-3 text-2xl font-bold text-blue-400">
          ₹{item.total.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {item.description}
        </p>

        <div className="mt-5 space-y-3 border-t border-slate-700 pt-4">

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Compute</span>
            <span>₹{item.compute.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Storage</span>
            <span>₹{item.storage.toLocaleString("en-IN")}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Data Transfer</span>
            <span>₹{item.transfer.toLocaleString("en-IN")}</span>
          </div>

          <div className="flex justify-between border-t border-slate-700 pt-3 font-semibold">
            <span>Total</span>
            <span className="text-green-400">
              ₹{item.total.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

        </div>
      </div>
    ))}

  </div>

  <div className="mt-6 rounded-xl border border-blue-900 bg-blue-950/30 p-5">
    <p className="text-sm text-blue-300">
      Cost Analysis
    </p>

    <h3 className="mt-2 text-2xl font-bold">
      ₹{cheapestCost.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })}
    </h3>

    <p className="mt-2 text-sm text-slate-400">
      Lowest estimated monthly cost among the five available options.
    </p>
  </div>

</div>

      </section>
    </main>
  );
}
