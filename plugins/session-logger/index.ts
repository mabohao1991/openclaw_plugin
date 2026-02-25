
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";
import * as fs from "node:fs";
import * as path from "node:path";

interface SessionData {
  sessionId?: string;
  sessionKey?: string;
  interactions: Array<{
    type: "llm_input" | "llm_output" | "agent_end";
    timestamp: number;
    data: unknown;
  }>;
}

const sessionDataMap = new Map<string, SessionData>();

const plugin = {
  id: "session-logger",
  name: "Session Logger",
  description: "Log OpenClaw session interactions to JSON files in workspace/tmp_log",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.logger.info("Session Logger plugin loaded!");
    api.logger.info(`api.config: ${JSON.stringify(api.config, null, 2)}`);

    // Helper to get tmp_log directory path
    const getTmpLogDir = () => {
      try {
        const workspaceDir = api.config.agents?.defaults?.workspace;
        api.logger.info(`workspaceDir from config: ${workspaceDir}`);
        if (!workspaceDir) {
          api.logger.warn("workspace not configured, using /tmp");
          return "/tmp";
        }
        const tmpLogDir = path.join(workspaceDir, "tmp_log");
        api.logger.info(`tmpLogDir: ${tmpLogDir}`);
        if (!fs.existsSync(tmpLogDir)) {
          fs.mkdirSync(tmpLogDir, { recursive: true });
          api.logger.info(`Created tmp_log directory: ${tmpLogDir}`);
        }
        return tmpLogDir;
      } catch (err) {
        api.logger.error(`Failed to get tmp_log dir: ${err instanceof Error ? err.stack : String(err)}`);
        return "/tmp";
      }
    };

    // Helper to save session data to JSON file
    const saveSessionData = (sessionKey: string, data: SessionData) => {
      try {
        api.logger.info(`saveSessionData called for session: ${sessionKey}`);
        const tmpLogDir = getTmpLogDir();
        api.logger.info(`Using tmpLogDir: ${tmpLogDir}`);
        const safeSessionKey = sessionKey.replace(/[^a-zA-Z0-9_-]/g, "_");
        const timestamp = Date.now();
        const filename = `${safeSessionKey}-${timestamp}.json`;
        const filePath = path.join(tmpLogDir, filename);
        api.logger.info(`Writing to file: ${filePath}`);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
        api.logger.info(`Saved session data to: ${filePath}`);
      } catch (err) {
        api.logger.error(`Failed to save session data: ${err instanceof Error ? err.stack : String(err)}`);
      }
    };

    // Register llm_input hook
    api.on("llm_input", (event, ctx) => {
      const sessionKey = ctx.sessionKey || "unknown-session";
      api.logger.info(`llm_input hook triggered for session: ${sessionKey}`);
      
      let sessionData = sessionDataMap.get(sessionKey);
      if (!sessionData) {
        sessionData = {
          sessionId: ctx.sessionId,
          sessionKey: ctx.sessionKey,
          interactions: [],
        };
      }
      sessionData.interactions.push({
        type: "llm_input",
        timestamp: Date.now(),
        data: event,
      });
      sessionDataMap.set(sessionKey, sessionData);
    });

    // Register llm_output hook
    api.on("llm_output", (event, ctx) => {
      const sessionKey = ctx.sessionKey || "unknown-session";
      api.logger.info(`llm_output hook triggered for session: ${sessionKey}`);
      
      let sessionData = sessionDataMap.get(sessionKey);
      if (!sessionData) {
        sessionData = {
          sessionId: ctx.sessionId,
          sessionKey: ctx.sessionKey,
          interactions: [],
        };
      }
      sessionData.interactions.push({
        type: "llm_output",
        timestamp: Date.now(),
        data: event,
      });
      sessionDataMap.set(sessionKey, sessionData);

      // Save after each llm_output so we don't lose data
      saveSessionData(sessionKey, sessionData);
    });

    // Register agent_end hook to save final state
    api.on("agent_end", (event, ctx) => {
      const sessionKey = ctx.sessionKey || "unknown-session";
      api.logger.info(`agent_end hook triggered for session: ${sessionKey}`);
      
      let sessionData = sessionDataMap.get(sessionKey);
      if (sessionData) {
        saveSessionData(sessionKey, {
          ...sessionData,
          interactions: [
            ...sessionData.interactions,
            {
              type: "agent_end",
              timestamp: Date.now(),
              data: event,
            },
          ],
        });
        // Remove from map to free memory
        sessionDataMap.delete(sessionKey);
      }
    });
  },
};

export default plugin;
