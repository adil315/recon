export interface PolicyDocument {
  id: string;
  title: string;
  category: "deployment" | "security" | "architecture";
  content: string;
}

export interface OnCallRoster {
  currentWeek: string;
  primary: { name: string; handle: string; email: string };
  secondary: { name: string; handle: string; email: string };
  escalationChannel: string;
}

export interface ServiceDefinition {
  name: string;
  tier: 1 | 2 | 3;
  description: string;
  blastRadius: "maximum" | "medium" | "low";
  specialRequirements: string[];
}

export class KnowledgeStore {
  private static policies: Map<string, PolicyDocument> = new Map([
    [
      "POL-042",
      {
        id: "POL-042",
        title: "Releases and Friday Deployment Freeze",
        category: "deployment",
        content: `
# POL-042: Releases and Deployment Rules
- Standard Releases: Monday through Thursday, 09:00 - 15:00 UTC.
- Friday Freeze: Deployments to production after Friday 12:00 UTC are strictly frozen.
- Rationale: A prior uncoordinated Friday release broke the billing engine over an entire weekend with no triage team available.
- Exception Protocol: Friday afternoon releases require explicit written sign-off in #devops-oncall from the active on-call primary engineer.
- Mandatory Prerequisites: Verified rollback script, canary plan, and staging test verification.
        `.trim(),
      },
    ],
    [
      "POL-018",
      {
        id: "POL-018",
        title: "Tier-1 Critical Service Modification Rules",
        category: "architecture",
        content: `
# POL-018: Tier-1 Service Protection (Billing & Core Auth)
- Tier-1 services (northwind-billing, auth-gateway) directly affect revenue and authentication.
- Any change requires dual-engineer code review and integration testing in Staging before promotion.
        `.trim(),
      },
    ],
    [
      "POL-012",
      {
        id: "POL-012",
        title: "Secret Management and Production Data Governance",
        category: "security",
        content: `
# POL-012: Data and Secret Governance
- Never include live Stripe secret keys, database credentials, or AWS keys in conversation prompts.
- Direct database mutation commands (e.g. DROP TABLE, TRUNCATE, DELETE without WHERE) are strictly prohibited via AI tools.
        `.trim(),
      },
    ],
  ]);

  private static services: Map<string, ServiceDefinition> = new Map([
    [
      "billing",
      {
        name: "northwind-billing",
        tier: 1,
        description: "Customer subscription, invoicing, and Stripe payment gateway",
        blastRadius: "maximum",
        specialRequirements: [
          "Dual-engineer PR review",
          "On-call notification",
          "POL-042 Friday freeze compliance",
        ],
      },
    ],
    [
      "frontend",
      {
        name: "northwind-web",
        tier: 2,
        description: "Customer-facing React application",
        blastRadius: "medium",
        specialRequirements: ["E2E test suite passing"],
      },
    ],
  ]);

  private static onCall: OnCallRoster = {
    currentWeek: "2025-W12",
    primary: {
      name: "Alex Chen",
      handle: "@alex.chen",
      email: "alex.chen@northwind.io",
    },
    secondary: {
      name: "Sarah Miller",
      handle: "@sarah.m",
      email: "sarah.m@northwind.io",
    },
    escalationChannel: "#devops-oncall",
  };

  public static getPolicy(id: string): PolicyDocument | undefined {
    return this.policies.get(id);
  }

  public static getAllPolicies(): PolicyDocument[] {
    return Array.from(this.policies.values());
  }

  public static getService(name: string): ServiceDefinition | undefined {
    const key = name.toLowerCase().replace("northwind-", "");
    return this.services.get(key);
  }

  public static getOnCallRoster(): OnCallRoster {
    return this.onCall;
  }
}