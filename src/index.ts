import dotenv from "dotenv";
import { runMcpServer } from "./mcp/server.js";

dotenv.config();

runMcpServer().catch((error: unknown) => {
  console.error("[Fatal] Recon MCP Server Error:", error);
  process.exit(1);
});