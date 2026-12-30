# 变更记录

遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 和 [SemVer](https://semver.org/lang/zh-CN/)。

## [1.0.1](https://github.com/xuguosheng110/rdk-plugin-workbuddy/releases/tag/v1.0.1) - 2026-12-30

- 限制发现子进程和名称解析时间，改进 Linux USB 直连、串口芯片和权限识别。
- 保留原串口错误码并提示原因，乱码时给出速率建议。Linux 过滤不可移动盘和属性不明的介质。
- Linux x86_64 普通用户实测无参发现、串口登录提示、空刷写列表、SSH 到 X5 离线推理和知识服务。未做 Linux USB 直连实板、GUI 对话、真实写盘、配网、Windows 或 Linux ARM64 开发机验收。

## [1.0.0](https://github.com/xuguosheng110/rdk-plugin-workbuddy/releases/tag/v1.0.0) - 2026-12-30

### 新增

- WorkBuddy 的 RDK 硬件插件首个正式版本。从 WorkBuddy 市场加载双语 MCP 条目、技能、命令和高风险操作检查。
- 基于 [rdk-hardware-mcp v1.0.0](https://github.com/xuguosheng110/rdk-hardware-mcp/releases/tag/v1.0.0)，提供 11 个本地工具、7 个只读知识工具及四份工作流技能。
- 提供独立包、校验清单、安装和开发文档及 Node 22 CI。

### 适配与安全

- `.codebuddy-plugin/` 定义本地市场，`commands/` 提供四个命令，`.mcp.json` 使用 `${CODEBUDDY_PLUGIN_ROOT}` 和 x-workbuddy 双语显示。`hooks/hooks.json` 的 PreToolUse 拒绝时写 stderr 并退出 2。
- 串口被动采集、单回车唤醒和提示识别，USB 直连保留 IPv6 作用域。镜像摘要、整盘身份和单次确认分阶段检查。

### 验证与限制

- WorkBuddy 5.13.2 · 已安装，应用内置无窗口扫描识别 4 个技能和 2 项 MCP，按安装配置独立验证 11+7。未走 GUI 聊天。
- X5 的 115200 已实测英文登录和密码提示，多串口及串口认证未测。USB IPv6 直连仅验证 TCP 22 可达，未认证。六块板经独立 SSH 路径做过 BPU 短测，USB 摄像头预览仅覆盖 X5、S100、S100P。未做 GUI 端到端、真实写盘、实机配网、Windows 或 Linux 开发机硬件验收。Claude 未在本机安装。离线样图不证明相机可用，端口开放不证明 SSH 已登录。
