import { KnowledgeStore, PolicyDocument, ServiceDefinition, OnCallRoster } from "../../knowledge/knowledgeStore.js";

export interface ContextPayload {
  service: string;
  environment: "development" | "staging" | "production";
  branch?: string;
  timestamp?: string; // Optional simulated ISO string, defaults to now
}

export interface GuardrailEvaluation {
  hasFriction: boolean;
  activePolicies: PolicyDocument[];
  serviceInfo?: ServiceDefinition;
  onCallInfo: OnCallRoster;
  temporalViolation: boolean;
  warnings: string[];
}

export class GuardrailEngine {
  public static evaluate(intent: string, context: ContextPayload): GuardrailEvaluation {
    const activePolicies: PolicyDocument[] = [];
    const warnings: string[] = [];
    let hasFriction = false;
    let temporalViolation = false;

    // 1. Resolve Target Service Metadata
    const serviceInfo = KnowledgeStore.getService(context.service);
    if (serviceInfo && serviceInfo.tier === 1) {
      const pol18 = KnowledgeStore.getPolicy("POL-018");
      if (pol18) activePolicies.push(pol18);
      warnings.push(`Target service '${serviceInfo.name}' is classified as Tier-1 (Max Blast Radius).`);
    }

    // 2. Evaluate Temporal Constraints (Friday Deployment Freeze)
    const dateToEvaluate = context.timestamp ? new Date(context.timestamp) : new Date();
    const dayOfWeek = dateToEvaluate.getUTCDay(); // 5 = Friday
    const hourUTC = dateToEvaluate.getUTCHours();

    const isFridayAfternoon = dayOfWeek === 5 && hourUTC >= 12;
    const isDeployIntent = /deploy|release|merge|ship|push/i.test(intent);
    const isProd = context.environment === "production";

    if (isProd && isDeployIntent && isFridayAfternoon) {
      hasFriction = true;
      temporalViolation = true;
      const pol42 = KnowledgeStore.getPolicy("POL-042");
      if (pol42 && !activePolicies.some((p) => p.id === pol42.id)) {
        activePolicies.push(pol42);
      }
      warnings.push("Active Friday Release Freeze in effect (POL-042: Friday after 12:00 UTC).");
    }

    const onCallInfo = KnowledgeStore.getOnCallRoster();

    return {
      hasFriction,
      activePolicies,
      serviceInfo,
      onCallInfo,
      temporalViolation,
      warnings,
    };
  }
}