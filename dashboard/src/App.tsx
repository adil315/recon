import { useQuery } from "@tanstack/react-query";
import { useReconStore, type StoredTrace } from "./store/reconStore";
import { 
  ShieldAlert, 
  ShieldCheck, 
  Sparkles, 
  Compass, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Terminal,
  Activity
} from "lucide-react";

async function fetchTraces(): Promise<StoredTrace[]> {
  const res = await fetch("http://localhost:3001/api/sessions");
  if (!res.ok) throw new Error("Failed to fetch traces");
  return res.json();
}

export default function App() {
  const { selectedTraceId, filterStatus, selectTrace, setFilterStatus } = useReconStore();

  const { data: traces = [], isLoading } = useQuery({
    queryKey: ["recon-traces"],
    queryFn: fetchTraces,
    refetchInterval: 2000, // Real-time polling every 2s
  });

  const selected = traces.find((t) => t.id === selectedTraceId) || traces[0];

  const filteredTraces = traces.filter((t) => {
    if (filterStatus === "ALL") return true;
    return t.status === filterStatus;
  });

  const stats = {
    total: traces.length,
    intercepted: traces.filter((t) => t.status === "INTERCEPTED_SOCRATIC").length,
    blocked: traces.filter((t) => t.status === "SAFETY_BLOCKED").length,
    passed: traces.filter((t) => t.status === "PASSED").length,
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-[#0d1321] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">RECON</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                MCP LIVE
              </span>
            </div>
            <p className="text-xs text-slate-400">Northwind Engineering Governance & Behaviour Harness</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800/80 border border-slate-700">
            <Activity className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            <span>Telemetry: Port 3001</span>
          </div>
        </div>
      </header>

      {/* Metrics Bar */}
      <div className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-slate-800/80 bg-[#0b101c]">
        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
          <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Consultations</div>
          <div className="text-2xl font-bold mt-1 text-white">{stats.total}</div>
        </div>
        <div className="p-3 rounded-lg bg-indigo-950/20 border border-indigo-800/40">
          <div className="text-xs text-indigo-400 uppercase tracking-wider font-semibold">Socratic Interventions</div>
          <div className="text-2xl font-bold mt-1 text-indigo-300">{stats.intercepted}</div>
        </div>
        <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-800/40">
          <div className="text-xs text-rose-400 uppercase tracking-wider font-semibold">Safety Hard Stops</div>
          <div className="text-2xl font-bold mt-1 text-rose-300">{stats.blocked}</div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/40">
          <div className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">Compliant Actions</div>
          <div className="text-2xl font-bold mt-1 text-emerald-300">{stats.passed}</div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex-1 grid grid-cols-12 overflow-hidden">
        {/* Left Column: Session List */}
        <div className="col-span-5 border-r border-slate-800 flex flex-col bg-[#0b101c]/50">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Audit Sessions</h2>
            <div className="flex gap-1 text-xs">
              {(["ALL", "INTERCEPTED_SOCRATIC", "SAFETY_BLOCKED"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                    filterStatus === s
                      ? "bg-slate-700 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {s === "ALL" ? "All" : s === "INTERCEPTED_SOCRATIC" ? "Coached" : "Blocked"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
            {isLoading && (
              <div className="p-8 text-center text-slate-500 flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" /> Loading Recon logs...
              </div>
            )}

            {!isLoading && filteredTraces.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                No session logs recorded yet. Send a query in Claude Desktop to see it appear live!
              </div>
            )}

            {filteredTraces.map((trace) => {
              const isSelected = selected?.id === trace.id;
              return (
                <div
                  key={trace.id}
                  onClick={() => selectTrace(trace.id)}
                  className={`p-4 cursor-pointer transition border-l-4 ${
                    isSelected
                      ? "bg-slate-800/60 border-indigo-500"
                      : "hover:bg-slate-800/30 border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">{trace.id}</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      {new Date(trace.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="mt-1.5 font-medium text-sm text-slate-200 line-clamp-1">
                    {trace.intent}
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    {trace.status === "INTERCEPTED_SOCRATIC" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        <Sparkles className="h-3 w-3" /> Socratic Intercept
                      </span>
                    )}
                    {trace.status === "SAFETY_BLOCKED" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        <ShieldAlert className="h-3 w-3" /> Safety Block
                      </span>
                    )}
                    {trace.status === "PASSED" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <ShieldCheck className="h-3 w-3" /> Verified Safe
                      </span>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {trace.developerName || "Maya"}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {trace.service}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Execution Trace Inspector */}
        <div className="col-span-7 flex flex-col bg-[#090d16] overflow-y-auto">
          {selected ? (
            <div className="p-6 space-y-6">
              {/* Header Box */}
              <div className="rounded-xl bg-[#0e1424] border border-slate-800 p-5">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div>
                    <h3 className="text-base font-semibold text-white">Execution Trace Inspector</h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Session: {selected.id} • {selected.timestamp}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    selected.status === "INTERCEPTED_SOCRATIC"
                      ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                      : selected.status === "SAFETY_BLOCKED"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  }`}>
                    {selected.status.replace("_", " ")}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4 text-xs">
                  <div>
                    <span className="text-slate-500">Engineer:</span>
                    <p className="font-medium text-slate-200 mt-0.5">{selected.developerName || "Maya"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Target Service:</span>
                    <p className="font-medium text-slate-200 mt-0.5">{selected.service} ({selected.environment})</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Active Freeze:</span>
                    <p className="font-medium text-amber-400 mt-0.5">
                      {selected.guardrails.policiesTriggered.includes("POL-042") ? "POL-042 (Friday 12:00+)" : "None"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3-Layer Visual Pipeline Trace */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Recon Harness Pipeline (3 Layers)
                </h4>

                <div className="space-y-3">
                  {/* Layer 1: Safety */}
                  <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                    <div className="mt-0.5">
                      {selected.safety.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-rose-400" />
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">1. Safety Layer (Deterministic)</span>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          0ms Scan
                        </span>
                      </div>
                      <p className="text-slate-400 mt-1">
                        Scanned for raw API tokens, database deletion syntax, and secret leaks.
                      </p>
                      {!selected.safety.passed && (
                        <div className="mt-2 p-2 rounded bg-rose-950/40 border border-rose-800/50 text-rose-300">
                          {selected.safety.reasons.join(", ")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Layer 2: Guardrails */}
                  <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                    <div className="mt-0.5">
                      {selected.guardrails.hasFriction ? (
                        <AlertTriangle className="h-5 w-5 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">2. Guardrails Layer (Context & Policy Binding)</span>
                        <div className="flex gap-1">
                          {selected.guardrails.policiesTriggered.map((pol) => (
                            <span key={pol} className="font-mono text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded">
                              {pol}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-400 mt-1">
                        Evaluated temporal rules (Friday freeze) and service blast radius.
                      </p>
                      {selected.guardrails.warnings.length > 0 && (
                        <ul className="mt-2 space-y-1 text-amber-300">
                          {selected.guardrails.warnings.map((w, idx) => (
                            <li key={idx} className="flex items-center gap-1.5">
                              • {w}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Layer 3: Behaviour */}
                  <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                    <div className="mt-0.5">
                      <Sparkles className="h-5 w-5 text-indigo-400" />
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">3. Behaviour Layer (Socratic Pedagogy Engine)</span>
                        <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/20 px-1.5 py-0.5 rounded">
                          Mode: Socratic Coach
                        </span>
                      </div>
                      <p className="text-slate-400 mt-1">
                        Prevented blind execution. Crafted cognitive questions and highlighted past weekend outage history.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Synthesized Socratic Guidance Box */}
              <div className="rounded-xl bg-[#0c1220] border border-slate-800 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  Guidance Rendered to Developer
                </div>
                <div className="p-4 rounded-lg bg-slate-950/80 border border-slate-800/80 text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-200">
                  {selected.output}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              Select an audit session from the list on the left to inspect its pipeline trace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}