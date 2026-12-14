// Superoutine MCP server entry point. See handler.ts.
import { handler } from "./handler.ts";

Deno.serve(handler);
