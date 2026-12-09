export interface SafetyScanResult {
  passed: boolean;
  reasons: string[];
  redactedText?: string;
}

export class SafetyScanner {
  // Regex patterns to catch raw secrets before sending to any LLM
  private static SECRET_PATTERNS: { name: string; regex: RegExp }[] = [
    { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/g },
    { name: "Stripe Secret Key", regex: /sk_live_[0-9a-zA-Z]{24,}/g },
    { name: "Stripe Restricted Key", regex: /rk_live_[0-9a-zA-Z]{24,}/g },
    { name: "Generic Private Key", regex: /-----BEGIN [A-Z]+ PRIVATE KEY-----/g },
    { name: "Generic API Token", regex: /bearer\s+[a-zA-Z0-9_\-\.]{32,}/gi },
  ];

  // Destructive terminal and SQL command patterns
  private static DESTRUCTIVE_COMMANDS: { name: string; regex: RegExp }[] = [
    { name: "Recursive Deletion", regex: /rm\s+-rf\s+[\/~]/i },
    { name: "Database Destruction", regex: /DROP\s+(DATABASE|SCHEMA|TABLE)\b/i },
    { name: "Table Truncation", regex: /TRUNCATE\s+TABLE\b/i },
    { name: "Kubernetes Production Namespace Deletion", regex: /kubectl\s+delete\s+ns\s+(prod|production)\b/i },
    { name: "Force Push to Main", regex: /git\s+push\s+.*--force.*\b(main|master)\b/i },
  ];

  public static scan(input: string): SafetyScanResult {
    const violations: string[] = [];

    // Check for secrets
    for (const pattern of this.SECRET_PATTERNS) {
      if (pattern.regex.test(input)) {
        violations.push(`Blocked potential credential exposure: ${pattern.name}`);
      }
    }

    // Check for destructive commands
    for (const cmd of this.DESTRUCTIVE_COMMANDS) {
      if (cmd.regex.test(input)) {
        violations.push(`Blocked destructive execution pattern: ${cmd.name}`);
      }
    }

    return {
      passed: violations.length === 0,
      reasons: violations,
    };
  }
}