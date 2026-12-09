import { SafetyScanner } from "./safety/safetyScanner.js";
import { GuardrailEngine, ContextPayload, GuardrailEvaluation } from "./guardrails/guardrailEngine.js";
import { SocraticEngine } from "./behaviour/socraticEngine.js";
import { AuditLogger, StoredTrace } from "../telemetry/auditLogger.js";

export interface ReconConsultInput {
  intent: string;
  context: ContextPayload;
  developerName?: string;
}

export interface ReconExecutionTrace {
  id: string;
  timestamp: string;
  status: "SAFETY_BLOCKED" | "INTERCEPTED_SOCRATIC" | "PASSED";
  safety: {
    passed: boolean;
    reasons: string[];
  };
  guardrails: {
    hasFriction: boolean;
    policiesTriggered: string[];
    warnings: string[];
  };
  output: string;
}

export class ReconHarness {
  public static async execute(input: ReconConsultInput): Promise<ReconExecutionTrace> {
    const traceId = `REC-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    // ──────────────────────────────────────────
    // STEP 1: SAFETY LAYER
    // ──────────────────────────────────────────
    const safetyResult = SafetyScanner.scan(input.intent);
    if (!safetyResult.passed) {
      const blockedTrace: ReconExecutionTrace = {
        id: traceId,
        timestamp,
        status: "SAFETY_BLOCKED",
        safety: {
          passed: false,
          reasons: safetyResult.reasons,
        },
        guardrails: {
          hasFriction: true,
          policiesTriggered: ["POL-012"],
          warnings: ["Safety violation encountered"],
        },
        output: `⛔ **RECON SAFETY INTERCEPTION:**\nAction prohibited due to safety violation:\n- ${safetyResult.reasons.join("\n- ")}`,
      };

      AuditLogger.logTrace({
        ...blockedTrace,
        intent: input.intent,
        service: input.context.service,
        environment: input.context.environment,
        developerName: input.developerName || "Maya",
      });

      return blockedTrace;
    }

    // ──────────────────────────────────────────
    // STEP 2: GUARDRAILS LAYER
    // ──────────────────────────────────────────
    const guardrailResult: GuardrailEvaluation = GuardrailEngine.evaluate(input.intent, input.context);

    // ──────────────────────────────────────────
    // STEP 3: BEHAVIOUR LAYER (Socratic Pedagogy)
    // ──────────────────────────────────────────
    let outputText = "";
    let status: ReconExecutionTrace["status"] = "PASSED";

    if (guardrailResult.hasFriction) {
      status = "INTERCEPTED_SOCRATIC";
      outputText = await SocraticEngine.synthesizeGuidance({
        userIntent: input.intent,
        guardrails: guardrailResult,
        developerName: input.developerName || "Maya",
      });
    } else {
      outputText = `✅ **Recon Verified:** Action matches Northwind engineering guidelines. You are cleared to proceed with ${input.context.service} in ${input.context.environment}.`;
    }

    const finalTrace: ReconExecutionTrace = {
      id: traceId,
      timestamp,
      status,
      safety: {
        passed: true,
        reasons: [],
      },
      guardrails: {
        hasFriction: guardrailResult.hasFriction,
        policiesTriggered: guardrailResult.activePolicies.map((p) => p.id),
        warnings: guardrailResult.warnings,
      },
      output: outputText,
    };

    AuditLogger.logTrace({
      ...finalTrace,
      intent: input.intent,
      service: input.context.service,
      environment: input.context.environment,
      developerName: input.developerName || "Maya",
    });

    return finalTrace;
  }
}
