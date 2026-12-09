import http from "http";
import { AuditLogger } from "./telemetry/auditLogger.js";
const PORT = 3001;
const server = http.createServer((req, res) => {
    // Enable CORS for Vite frontend
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }
    if (req.url === "/api/sessions" && req.method === "GET") {
        const traces = AuditLogger.getTraces();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(traces));
        return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
});
server.listen(PORT, () => {
    console.log(`[Recon Telemetry API] Listening on http://localhost:${PORT}`);
});
