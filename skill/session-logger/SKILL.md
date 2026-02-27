
# Session Logger Skill

## Description
This skill helps you work with the Session Logger plugin for OpenClaw. The plugin logs OpenClaw session interactions to JSON files in the workspace/tmp_log directory, making it easy to review and analyze your conversations later.

## When to Use This Skill
- When you want to review past session logs
- When you need to analyze or export conversation history
- When you want to clean up or manage log files

## What the Plugin Does
The Session Logger plugin hooks into:
- **llm_input**: Records inputs sent to the LLM
- **llm_output**: Records outputs received from the LLM
- **agent_end**: Finalizes and saves the complete session log

Logs are saved as JSON files in `workspace/tmp_log` (or `/tmp` if workspace isn't configured).

## Basic Usage
1. Ensure the plugin is installed and loaded in your OpenClaw config
2. The plugin automatically logs sessions without any manual action
3. Logs are saved in JSON format with timestamps

## Common Tasks

### View Log Files
To list all session logs in the tmp_log directory:
```bash
ls -la <workspace>/tmp_log/
```

### Analyze a Specific Log
Each log file is a JSON file that contains:
- Session ID and key
- Array of interactions (llm_input, llm_output, agent_end)
- Timestamps for each interaction

You can view the contents of a log file using a text editor or by printing it with cat:
```bash
cat <workspace>/tmp_log/<session-key>-<timestamp>.json
```

### Clean Up Old Logs
To delete old or unnecessary log files:
```bash
# Delete all logs older than 7 days
find <workspace>/tmp_log/ -type f -mtime +7 -delete
```

## Notes
- Logs are saved after each llm_output to prevent data loss
- Session data is removed from memory after agent_end to free up resources
- The plugin creates the tmp_log directory automatically if it doesn't exist
