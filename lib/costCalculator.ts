import { CLOUD_CONFIG } from "./cloudConfig";

export interface CostInput {
  peakRequests: number;
  users: number;
  storage: number;
  dataOut: number;
}

export interface CostResult {
  name: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  instances: number;
  description: string;
}

const safeNonNegative = (value: number) =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

export function calculateCosts(input: CostInput): CostResult[] {
  const c = CLOUD_CONFIG;
  const r = c.rates;
  const peak = safeNonNegative(input.peakRequests);
  const users = safeNonNegative(input.users);
  const storage = safeNonNegative(input.storage);
  const dataOut = safeNonNegative(input.dataOut);

  const count = (capacity: number) =>
    Math.max(c.minimumInstances, Math.ceil(peak / (capacity * c.targetUtilisation)));

  const vmChoices = [
    { name: "Small VM", price: r.smallVM.price, capacity: r.smallVM.capacity },
    { name: "Medium VM", price: r.mediumVM.price, capacity: r.mediumVM.capacity },
    { name: "Large VM", price: r.largeVM.price, capacity: r.largeVM.capacity },
  ].map(vm => {
    const instances = count(vm.capacity);
    return { ...vm, instances, compute: vm.price * c.hoursPerMonth * instances };
  }).sort((a, b) => a.compute - b.compute);

  const bestVM = vmChoices[0];
  const storageCost = storage * r.storagePerGB;
  const transferCost = dataOut * r.transferPerGB;
  const reservedCompute = bestVM.compute * (1 - r.reservedDiscount);
  const paasInstances = count(r.paas.capacity);
  const paasCompute = paasInstances * r.paas.price * c.hoursPerMonth;
  const saasCompute = users * r.saasPerUser;
  const onPremiseInstances = count(r.onPremise.capacity);
  const onPremiseCompute = onPremiseInstances * (
    r.onPremise.purchasePrice / r.onPremise.lifetimeMonths +
    r.onPremise.monthlyMaintenance
  );

  const rows: CostResult[] = [
    {
      name: "On-demand IaaS", compute: bestVM.compute, storage: storageCost,
      transfer: transferCost, total: bestVM.compute + storageCost + transferCost,
      instances: bestVM.instances, description: `${bestVM.instances} × ${bestVM.name}`,
    },
    {
      name: "Reserved IaaS", compute: reservedCompute, storage: storageCost,
      transfer: transferCost, total: reservedCompute + storageCost + transferCost,
      instances: bestVM.instances, description: "40% compute discount; charged for all 720 hours",
    },
    {
      name: "PaaS", compute: paasCompute, storage: storageCost,
      transfer: transferCost, total: paasCompute + storageCost + transferCost,
      instances: paasInstances, description: `${paasInstances} PaaS instance(s)`,
    },
    {
      name: "SaaS", compute: saasCompute, storage: storageCost,
      transfer: transferCost, total: saasCompute + storageCost + transferCost,
      instances: 1, description: `${users.toLocaleString("en-IN")} user subscription(s)`,
    },
    {
      name: "On-premise", compute: onPremiseCompute, storage: storageCost,
      transfer: transferCost, total: onPremiseCompute + storageCost + transferCost,
      instances: onPremiseInstances,
      description: `${onPremiseInstances} server(s); purchase cost amortised over 36 months plus upkeep`,
    },
  ];
  return rows;
}
