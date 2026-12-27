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
  let serviceReason =
    "A managed application platform reduces infrastructure administration while supporting a custom application.";

  if (input.osControl) {
    serviceModel = "IaaS";
    serviceReason =
      "OS-level control is required, so IaaS is recommended because it gives the workload control over virtual machines and the operating system.";
  } else if (input.workload === "College ERP") {
    serviceModel = "SaaS";
    serviceReason =
      "A standard college ERP can use ready-made software without managing the underlying application infrastructure.";
  }

  let deploymentModel = "Public";
  let deploymentReason =
    "No campus-only data restriction was selected, so public cloud is the simplest default with provider-managed shared infrastructure.";

  if (input.campusData) {
    deploymentModel = "Private";
    deploymentReason =
      "The workload requires data to stay on campus, so a private deployment is recommended. A real deployment would need campus-controlled infrastructure and verified data residency.";
  }

  return { serviceModel, serviceReason, deploymentModel, deploymentReason };
}

export const DECISION_RULES = [
  "If OS-level control is required, recommend IaaS.",
  "Otherwise, if the workload is College ERP, recommend SaaS.",
  "Otherwise, recommend PaaS for a custom application.",
  "If data must stay on campus, recommend Private deployment.",
  "Otherwise, recommend Public deployment.",
  "Hybrid and Community are not selected by the current input rules; they remain valid deployment concepts and can be added when the workload form captures hybrid connectivity or shared-community ownership requirements.",
];
