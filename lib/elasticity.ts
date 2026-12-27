import { CLOUD_CONFIG } from "./cloudConfig";

export interface ElasticityResult {
  hour: number;
  requests: number;
  required: number;
  available: number;
  fixed: number;
  breach: boolean;
}

export function simulateElasticity(traffic: number[]) {
  const cfg = CLOUD_CONFIG;
  if (traffic.length !== 24) {
    throw new Error("Traffic curve must contain exactly 24 hourly values.");
  }
  const values = traffic.map(v => {
    if (!Number.isFinite(v) || v < 0) throw new Error("Traffic values must be non-negative numbers.");
    return v;
  });

  const capacity = cfg.rates.paas.capacity * cfg.targetUtilisation;
  const required = values.map(v => Math.max(cfg.minimumInstances, Math.ceil(v / capacity)));
  const fixed = Math.max(...required);
  const rows: ElasticityResult[] = values.map((requests, hour) => {
    // One-hour scale-up delay: the instances requested in the previous hour
    // become available in this hour. Hour 0 starts with the minimum.
    const available = hour === 0
      ? cfg.minimumInstances
      : Math.max(cfg.minimumInstances, required[hour - 1]);
    return {
      hour, requests, required: required[hour], available, fixed,
      breach: available < required[hour],
    };
  });

  const requiredInstanceHours = required.reduce((a, b) => a + b, 0);
  const fixedInstanceHours = fixed * 24;
  const availableInstanceHours = rows.reduce((sum, row) => sum + row.available, 0);
  const wastePercent = fixedInstanceHours === 0
    ? 0
    : ((fixedInstanceHours - requiredInstanceHours) / fixedInstanceHours) * 100;

  const monthlyFixedCost = fixed * cfg.rates.paas.price * cfg.hoursPerMonth;
  const monthlyElasticCost = availableInstanceHours * cfg.rates.paas.price * cfg.daysPerMonth;
  const moneySaved = monthlyFixedCost - monthlyElasticCost;

  return {
    rows,
    fixedInstances: fixed,
    requiredInstanceHours,
    fixedInstanceHours,
    wastePercent: Math.max(0, wastePercent),
    monthlyFixedCost,
    monthlyElasticCost,
    moneySaved,
    breachHours: rows.filter(row => row.breach).map(row => row.hour),
  };
}
