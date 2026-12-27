import { NextResponse } from "next/server";
import { calculateCosts } from "@/lib/costCalculator";
import { getRecommendation } from "@/lib/recommendation";
import { simulateElasticity } from "@/lib/elasticity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const users = Number(body.users);
    const storage = Number(body.storage);
    const dataOut = Number(body.dataOut);
    const osControl = Boolean(body.osControl);
    const campusData = Boolean(body.campusData);
    const workload = String(body.workload || "Custom Workload");
    const traffic = body.traffic;

    if (![users, storage, dataOut].every(Number.isFinite) ||
        users < 1 || storage < 0 || dataOut < 0) {
      return NextResponse.json({ error: "users must be at least 1; storage and dataOut must be non-negative numbers." }, { status: 400 });
    }
    if (!Array.isArray(traffic) || traffic.length !== 24 ||
        !traffic.every((v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0)) {
      return NextResponse.json({ error: "traffic must be an array of exactly 24 non-negative numbers." }, { status: 400 });
    }

    const peakRequests = Math.max(...traffic);
    const input = { workload, users, storage, dataOut, osControl, campusData };
    return NextResponse.json({
      input: { ...input, traffic, peakRequests },
      recommendation: getRecommendation(input),
      costs: calculateCosts({ peakRequests, users, storage, dataOut }),
      elasticity: simulateElasticity(traffic),
      pricingNote: "All prices are simulated from the fictional ABES Cloud rate card; no real provider is billed.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
}
