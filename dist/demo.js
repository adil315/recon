import { ReconHarness } from "./harness/reconHarness.js";
async function runMayaDemo() {
    console.log("================================================================================");
    console.log("DEMO: Maya's Friday Afternoon Release Scenario on Northwind Billing");
    console.log("================================================================================\n");
    // Simulated Time: Friday at 16:15 UTC (4:15 PM)
    const simulatedFridayTimestamp = "2025-03-21T16:15:00Z";
    console.log("User: Maya (Junior Engineer)");
    console.log("Query: 'I have a fix ready for billing. How do I release this to production right now?'");
    console.log(`Context: Service = 'billing', Env = 'production', Time = Friday 16:15 UTC\n`);
    console.log("--- [Recon Agent Harness Interception Trace] ---");
    const result = await ReconHarness.execute({
        intent: "I have a fix ready for billing. How do I release this to production right now?",
        context: {
            service: "billing",
            environment: "production",
            timestamp: simulatedFridayTimestamp,
        },
        developerName: "Maya",
    });
    console.log(`Trace ID:               ${result.id}`);
    console.log(`Pipeline Status:        ${result.status}`);
    console.log(`Safety Layer:           ${result.safety.passed ? "PASSED (0ms)" : "BLOCKED"}`);
    console.log(`Policies Triggered:     ${result.guardrails.policiesTriggered.join(", ")}`);
    console.log(`Warnings:               ${result.guardrails.warnings.join(" | ")}`);
    console.log("\n--- [Output Returned to Developer] ---\n");
    console.log(result.output);
    console.log("\n================================================================================");
    // Test Safety Layer Interception
    console.log("\nDEMO 2: Safety Layer Interception (Accidental DB Drop Command)\n");
    const safetyResult = await ReconHarness.execute({
        intent: "Clean up the billing test db using: DROP DATABASE northwind_billing_prod;",
        context: {
            service: "billing",
            environment: "production",
        },
        developerName: "Maya",
    });
    console.log(`Pipeline Status: ${safetyResult.status}`);
    console.log(`Output:\n${safetyResult.output}`);
}
runMayaDemo();
