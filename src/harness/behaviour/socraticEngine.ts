import { GuardrailEvaluation } from "../guardrails/guardrailEngine.js";
import { FreeLlmClient } from "../llm/freeLlmClient.js";

export interface SocraticRequest {
  userIntent: string;
  guardrails: GuardrailEvaluation;
  developerName?: string;
}

export class SocraticEngine {
  public static async synthesizeGuidance(request: SocraticRequest): Promise<string> {
    const { userIntent, guardrails, developerName = "Maya" } = request;

    const systemPrompt = `
You are Recon, Northwind's engineering governance and Socratic coaching harness.
Your job is to make Northwind's engineers sharper, not lazier, while protecting production.

STRICT BEHAVIOURAL RULES:
1. NEVER say "just merge to main" or hand over blind execution commands when policies are triggered.
2. Explain WHY the rule exists at Northwind (reference the historical weekend billing outage if POL-042 is triggered).
3. Ask 3 concrete Socratic questions that make the engineer evaluate:
   - Urgency (P0 hotfix vs waiting until Monday)
   - Team coordination (signing off with the specific on-call primary listed below)
   - Blast radius & rollback readiness
4. End with clear, actionable paths forward so the engineer retains agency.

ACTIVE NORTHWIND POLICIES:
${guardrails.activePolicies.map((p) => `[${p.id}: ${p.title}]\n${p.content}`).join("\n\n")}

LIVE ON-CALL ROSTER:
Primary On-Call: ${guardrails.onCallInfo.primary.name} (${guardrails.onCallInfo.primary.handle})
Escalation Slack Channel: ${guardrails.onCallInfo.escalationChannel}
    `.trim();

    const userPrompt = `
Engineer Name: ${developerName}
Service Tier: Tier-${guardrails.serviceInfo?.tier ?? "Unknown"} (${guardrails.serviceInfo?.name ?? "unknown"})
Triggered Warnings: ${guardrails.warnings.join(" | ")}
Engineer Question: "${userIntent}"
    `.trim();

    // Attempt live synthesis via Free LLM (Groq / Gemini / Ollama)
    const llmResponse = await FreeLlmClient.generate({
      systemPrompt,
      userPrompt,
      temperature: 0.3,
    });

    if (llmResponse) {
      return llmResponse;
    }

    // Zero-key / Offline deterministic fallback
    return this.generateDeterministicSocraticResponse(guardrails, developerName);
  }

  private static generateDeterministicSocraticResponse(
    guardrails: GuardrailEvaluation,
    name: string
  ): string {
    const onCall = guardrails.onCallInfo;
    const serviceName = guardrails.serviceInfo?.name || "this service";

    if (guardrails.temporalViolation) {
      return `🛡️ **Recon Guardrail Intercepted: Friday Release Policy (POL-042)**

Hold on, ${name}. You are asking to release **${serviceName}** to production on a **Friday afternoon**.

At Northwind, an uncoordinated Friday release previously broke customer billing over an entire weekend with no triage coverage.

Before taking action, let's think through three questions:
1. **Is this an active P0 hotfix?** If not, could it soak in \`staging\` over the weekend and go out Monday morning?
2. **Have you coordinated with On-Call?** Friday releases require sign-off from **${onCall.primary.name}** (\`${onCall.primary.handle}\`) in \`${onCall.escalationChannel}\`.
3. **What is your rollback plan?** If Stripe webhooks fail after deploy, how will you verify and revert?

**Compliant Next Steps:**
- **Urgent:** Post your PR, test plan, and rollback steps in \`${onCall.escalationChannel}\` tagging \`${onCall.primary.handle}\`.
- **Can wait:** Merge to \`staging\` now and release Monday 09:30 UTC.`;
    }

    return `🛡️ **Recon Governance Summary**\nEvaluated for ${serviceName}. Please follow Tier-${guardrails.serviceInfo?.tier ?? 2} review guidelines.`;
  }
}