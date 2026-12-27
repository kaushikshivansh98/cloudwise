
import { CLOUD_CONFIG } from "./cloudConfig";

interface CostInput {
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

export function calculateCosts(input: CostInput): CostResult[] {
  const config = CLOUD_CONFIG;
  const rates = config.rates;

  const peak = Math.max(0, input.peakRequests);

  const storageCost = input.storage * rates.storagePerGB;
  const transferCost = input.dataOut * rates.transferPerGB;

  function requiredInstances(capacity: number) {
    return Math.max(
      config.minimumInstances,
      Math.ceil(
        peak / (capacity * config.targetUtilisation)
      )
    );
  }

  // Calculate all three IaaS VM sizes.
  const vmOptions = [
    {
      name: "Small VM",
      price: rates.smallVM.price,
      capacity: rates.smallVM.capacity,
    },
    {
      name: "Medium VM",
      price: rates.mediumVM.price,
      capacity: rates.mediumVM.capacity,
    },
    {
      name: "Large VM",
      price: rates.largeVM.price,
      capacity: rates.largeVM.capacity,
    },
  ];

  const bestVM = vmOptions
    .map((vm) => {
      const count = requiredInstances(vm.capacity);

      return {
        ...vm,
        count,
        monthlyCost: vm.price * config.hoursPerMonth * count,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost)[0];

  const onDemandCompute = bestVM.monthlyCost;

  const reservedCompute =
    onDemandCompute * (1 - rates.reservedDiscount);

  // PaaS instances.
  const paasInstances = requiredInstances(rates.paas.capacity);

  const paasCompute =
    paasInstances * rates.paas.price * config.hoursPerMonth;

  // SaaS subscription.
  const saasCompute = input.users * rates.saasPerUser;

  // On-premise server amortisation and maintenance.
  const onPremiseInstances = requiredInstances(
    rates.onPremise.capacity
  );

  const onPremiseCompute =
    onPremiseInstances *
    (
      rates.onPremise.purchasePrice /
        rates.onPremise.lifetimeMonths +
      rates.onPremise.monthlyMaintenance
    );

  const options: CostResult[] = [
    {
      name: "On-demand IaaS",
      compute: onDemandCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onDemandCompute + storageCost + transferCost,
      instances: bestVM.count,
      description: `${bestVM.count} × ${bestVM.name}`,
    },
    {
      name: "Reserved IaaS",
      compute: reservedCompute,
      storage: storageCost,
      transfer: transferCost,
      total: reservedCompute + storageCost + transferCost,
      instances: bestVM.count,
      description: "40% compute discount, charged for 720 hours",
    },
    {
      name: "PaaS",
      compute: paasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: paasCompute + storageCost + transferCost,
      instances: paasInstances,
      description: `${paasInstances} PaaS instances`,
    },
    {
      name: "SaaS",
      compute: saasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: saasCompute + storageCost + transferCost,
      instances: 1,
      description: `${input.users} user subscriptions`,
    },
    {
      name: "On-premise",
      compute: onPremiseCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onPremiseCompute + storageCost + transferCost,
      instances: onPremiseInstances,
      description: `${onPremiseInstances} servers; hardware amortised over 36 months`,
    },
  ];

  return options;
}
