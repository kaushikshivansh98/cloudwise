
export interface WorkloadInput {
  workload: string;
  users: number;
  storage: number;
  dataOut: number;
  osControl: boolean;
  campusData: boolean;
}

export function getRecommendation(input: WorkloadInput) {
  let serviceModel = "PaaS";
  let serviceReason = "";

  // Rule 1: OS-level control requires IaaS.
  if (input.osControl) {
    serviceModel = "IaaS";
    serviceReason =
      "OS-level control is required, so Infrastructure as a Service provides the necessary control.";
  }

  // Rule 2: Standard ERP workloads can use SaaS.
  else if (input.workload === "College ERP") {
    serviceModel = "SaaS";
    serviceReason =
      "A standard college ERP can use ready-made software without managing the underlying infrastructure.";
  }

  // Rule 3: Custom applications use PaaS.
  else {
    serviceModel = "PaaS";
    serviceReason =
      "A managed application platform reduces infrastructure management while supporting application deployment.";
  }

  let deploymentModel = "Public";
  let deploymentReason =
    "Public cloud provides shared provider infrastructure and flexible access.";

  if (input.campusData) {
    deploymentModel = "Private";
    deploymentReason =
      "Campus-only data requirements favour a private cloud environment.";
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
  };
}
