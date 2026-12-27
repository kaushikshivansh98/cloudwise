
export const CLOUD_CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: 720,
  daysPerMonth: 30,

  rates: {
    smallVM: {
      price: 4,
      capacity: 100,
    },
    mediumVM: {
      price: 8,
      capacity: 200,
    },
    largeVM: {
      price: 16,
      capacity: 400,
    },
    reservedDiscount: 0.40,
    paas: {
      price: 6,
      capacity: 150,
    },
    saasPerUser: 150,
    storagePerGB: 2,
    transferPerGB: 5,
    onPremise: {
      purchasePrice: 240000,
      monthlyMaintenance: 3000,
      lifetimeMonths: 36,
      capacity: 400,
    },
  },
};
