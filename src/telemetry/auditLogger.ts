import fs from "fs";
import { ReconExecutionTrace } from "../harness/reconHarness.js";

// Fixed absolute path so Claude Desktop and the API always write and read the exact same file
const TRACE_FILE = "/home/tranzmeo/Documents/recon/traces.json";

export interface StoredTrace extends ReconExecutionTrace {
  intent: string;
  service: string;
  environment: string;
  developerName: string;
}

export class AuditLogger {
  public static logTrace(trace: StoredTrace): void {
    let traces: StoredTrace[] = [];
    try {
      if (fs.existsSync(TRACE_FILE)) {
        const raw = fs.readFileSync(TRACE_FILE, "utf-8");
        traces = JSON.parse(raw);
      }
    } catch (e) {
      traces = [];
    }

    traces.unshift(trace);
    if (traces.length > 50) traces = traces.slice(0, 50);

    try {
      fs.writeFileSync(TRACE_FILE, JSON.stringify(traces, null, 2), "utf-8");
      console.error("[AuditLogger] Successfully wrote trace to " + TRACE_FILE);
    } catch (err) {
      console.error("[AuditLogger Error] Failed to write trace file:", err);
    }
  }

  public static getTraces(): StoredTrace[] {
    try {
      if (!fs.existsSync(TRACE_FILE)) {
        return [];
      }
      return JSON.parse(fs.readFileSync(TRACE_FILE, "utf-8"));
    } catch {
      return [];
    }
  }
}