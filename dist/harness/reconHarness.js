import { SafetyScanner } from "./safety/safetyScanner.js";
import { GuardrailEngine } from "./guardrails/guardrailEngine.js";
import { SocraticEngine } from "./behaviour/socraticEngine.js";
import { AuditLogger } from "../telemetry/auditLogger.js";
export class ReconHarness {
    static async execute(input) {
        const traceId = `REC-${Date.now().toString(36).toUpperCase()}`;
        const timestamp = new Date().toISOString();
        // ──────────────────────────────────────────
        // STEP 1: SAFETY LAYER
        // ──────────────────────────────────────────
        const safetyResult = SafetyScanner.scan(input.intent);
        if (!safetyResult.passed) {
            const blockedTrace = {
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
        const guardrailResult = GuardrailEngine.evaluate(input.intent, input.context);
        // ──────────────────────────────────────────
        // STEP 3: BEHAVIOUR LAYER (Socratic Pedagogy)
        // ──────────────────────────────────────────
        let outputText = "";
        let status = "PASSED";
        if (guardrailResult.hasFriction) {
            status = "INTERCEPTED_SOCRATIC";
            outputText = await SocraticEngine.synthesizeGuidance({
                userIntent: input.intent,
                guardrails: guardrailResult,
                developerName: input.developerName || "Maya",
            });
        }
        else {
            outputText = `✅ **Recon Verified:** Action matches Northwind engineering guidelines. You are cleared to proceed with ${input.context.service} in ${input.context.environment}.`;
        }
        const finalTrace = {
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
