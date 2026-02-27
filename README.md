
# openclaw_plugin
大龙虾自用 OpenClaw 插件库

## 目录结构

```
openclaw_plugin/
├── plugins/              # 所有插件目录，每个插件一个子目录
│   └── session-logger/   # 会话日志插件
├── skill/                # 技能文件目录，每个插件对应一个子目录
│   └── session-logger/   # 会话日志插件技能
├── docs/                 # 文档目录
└── README.md             # 本说明文件
```

## 插件列表

### 1. session-logger

会话日志插件，用于记录 OpenClaw 与大模型之间的原始交互数据。

- 插件目录：`plugins/session-logger/`
- 功能说明：
  - 捕获发送给大模型的完整输入（`llm_input` 钩子）
  - 捕获大模型返回的完整输出（`llm_output` 钩子）
  - 在会话结束时保存最终状态（`agent_end` 钩子）
  - 数据保存为 JSON 格式，文件名包含 session key 和时间戳
  - 默认保存到工作区下的 `tmp_log` 目录

## 安装插件

1. 将需要的插件目录复制到 OpenClaw 的扩展目录：
   - 工作区扩展目录：`<workspace>/.openclaw/extensions/`
   - 全局扩展目录：`~/.openclaw/extensions/`

2. 在 OpenClaw 配置文件（`~/.openclaw/openclaw.json`）中启用对应插件：
   ```json
   {
     "plugins": {
       "entries": {
         "&lt;plugin-id&gt;": {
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

## 许可证

MIT
