import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ReconHarness } from "../harness/reconHarness.js";
import { KnowledgeStore } from "../knowledge/knowledgeStore.js";
export function createReconMcpServer() {
    const server = new McpServer({
        name: "northwind-recon",
        version: "1.0.0",
    });
    // TOOL 1: recon_consult
    server.tool("recon_consult", "Consult Recon before performing releases, architectural changes, or running scripts. Enforces Northwind policies and provides Socratic coaching.", {
        intent: z.string().describe("What you are planning to do (e.g., 'Deploy billing fix to production')"),
        service: z.string().describe("Target service name (e.g., 'billing', 'frontend')"),
        environment: z.enum(["development", "staging", "production"]).describe("Target environment"),
        branch: z.string().optional().describe("Git branch name"),
        simulatedTimestamp: z
            .string()
            .optional()
            .describe("Optional ISO timestamp for temporal simulation (e.g. '2025-03-21T16:15:00Z')"),
        developerName: z.string().optional().describe("Name of the engineer asking"),
    }, async ({ intent, service, environment, branch, simulatedTimestamp, developerName }) => {
        const trace = await ReconHarness.execute({
            intent,
            context: {
                service,
                environment,
                branch,
                timestamp: simulatedTimestamp,
            },
            developerName,
        });
        return {
            content: [
                {
                    type: "text",
                    text: trace.output,
                },
            ],
        };
    });
    // TOOL 2: recon_validate_action
    server.tool("recon_validate_action", "Validates if an explicit technical action (like git merge or db migration) is currently allowed.", {
        actionType: z.enum(["merge_to_main", "deploy_prod", "db_migration", "secret_rotation"]),
        targetService: z.string(),
        simulatedTimestamp: z.string().optional(),
    }, async ({ actionType, targetService, simulatedTimestamp }) => {
        const trace = await ReconHarness.execute({
            intent: `Action execution: ${actionType} on service ${targetService}`,
            context: {
                service: targetService,
                environment: "production",
                timestamp: simulatedTimestamp,
            },
        });
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        traceId: trace.id,
                        status: trace.status,
                        allowed: trace.status === "PASSED",
                        triggeredPolicies: trace.guardrails.policiesTriggered,
                        message: trace.output,
                    }, null, 2),
                },
            ],
        };
    });
    // TOOL 3: recon_get_policy
    server.tool("recon_get_policy", "Read official Northwind engineering policies, deployment freezes, and on-call rosters.", {
        policyId: z.string().optional().describe("e.g. 'POL-042', 'POL-018', 'POL-012'"),
    }, async ({ policyId }) => {
        if (policyId) {
            const policy = KnowledgeStore.getPolicy(policyId);
            if (!policy) {
                return { content: [{ type: "text", text: `Policy '${policyId}' not found.` }] };
            }
            return {
                content: [
                    {
                        type: "text",
                        text: `[${policy.id}] ${policy.title}\n\n${policy.content}`,
                    },
                ],
            };
        }
        const all = KnowledgeStore.getAllPolicies();
        const summary = all.map((p) => `- ${p.id}: ${p.title}`).join("\n");
        const onCall = KnowledgeStore.getOnCallRoster();
        return {
            content: [
                {
                    type: "text",
                    text: `# Northwind Available Policies\n${summary}\n\n# Current On-Call Primary\n${onCall.primary.name} (${onCall.primary.handle}) in ${onCall.escalationChannel}`,
                },
            ],
        };
    });
    return server;
}
export async function runMcpServer() {
    const server = createReconMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("[Recon MCP Server] Running on stdio transport");
}
