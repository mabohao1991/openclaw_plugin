
# Session Logger Plugin for OpenClaw

一个 OpenClaw 插件，用于记录 OpenClaw 与大模型之间的原始交互数据。

## 功能

- 捕获发送给大模型的完整输入（`llm_input` 钩子）
- 捕获大模型返回的完整输出（`llm_output` 钩子）
- 在会话结束时保存最终状态（`agent_end` 钩子）
- 数据保存为 JSON 格式，文件名包含 session key 和时间戳
- 默认保存到工作区下的 `tmp_log` 目录

## 安装

1. 将插件目录复制到 OpenClaw 的扩展目录：
   - 工作区扩展目录：`<workspace>/.openclaw/extensions/`
   - 全局扩展目录：`~/.openclaw/extensions/`

2. 在 OpenClaw 配置文件（`~/.openclaw/openclaw.json`）中启用插件：
   ```json
   {
     "plugins": {
       "entries": {
         "session-logger": {
           "enabled": true
         }
       }
     }
   }
   ```

3. 重启 OpenClaw Gateway：
   ```bash
   openclaw gateway restart
   ```

## 使用

插件会自动运行，无需额外配置。每次会话交互时，数据会自动保存到 `tmp_log` 目录。

### 日志文件格式

每个日志文件是一个 JSON 对象，包含以下字段：

- `sessionId`: 会话 ID
- `sessionKey`: 会话 Key
- `interactions`: 交互数组，每个元素包含：
  - `type`: 交互类型（`llm_input` | `llm_output` | `agent_end`）
  - `timestamp`: 时间戳（毫秒）
  - `data`: 原始数据

## 配置

暂无配置项。

## 注意事项

- 插件不会修改 OpenClaw 核心源代码
- 日志文件可能会很大，建议定期清理
- 如果工作区未配置，日志会保存到 `/tmp` 目录

## 许可证

MIT
