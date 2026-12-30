# WorkBuddy 的 RDK 硬件插件应用开发与版本管理

[首页](../README.md) · [使用手册](USER_GUIDE.md) · [贡献流程](../CONTRIBUTING.md)

## 六个独立仓库

|仓库|职责|
|---|---|
|[rdk-hardware-mcp](https://github.com/xuguosheng110/rdk-hardware-mcp)|在开发机用 stdio 或回环 HTTP 提供硬件工具，按需查询官方知识库。|
|[rdk-plugin-antigravity](https://github.com/xuguosheng110/rdk-plugin-antigravity)|用短标识 rdk 加载规则、四个技能和双 MCP，避免过长的工具名。|
|[rdk-plugin-claude-code](https://github.com/xuguosheng110/rdk-plugin-claude-code)|通过本地市场安装命令、技能、双 MCP 和 PreToolUse。|
|[rdk-plugin-codex](https://github.com/xuguosheng110/rdk-plugin-codex)|在 Codex CLI 注册市场、四个技能、PreToolUse 和本地及远端两项 MCP。|
|[rdk-plugin-dsh](https://github.com/xuguosheng110/rdk-plugin-dsh)|用 Cordis 注册 18 个工具和四步系统提示，本地 stdio 在首次使用时启动。|
|[rdk-plugin-workbuddy](https://github.com/xuguosheng110/rdk-plugin-workbuddy)|从 WorkBuddy 市场加载双语 MCP 条目、技能、命令和高风险操作检查。|

**本仓入口**。`.codebuddy-plugin/` 定义本地市场，`commands/` 提供四个命令，`.mcp.json` 使用 `${CODEBUDDY_PLUGIN_ROOT}` 和 x-workbuddy 双语显示。`hooks/hooks.json` 的 PreToolUse 拒绝时写 stderr 并退出 2。四份技能位于 `skills/`，许可归属见 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)。本仓硬件入口是 `server/dist/index.mjs`。

## 新增 MCP Tool

1. 先在核心 `src/schema.mjs` 定义唯一的 rdk_ 名称、描述、properties、required、类型和限值。默认无副作用，拒绝未知字段。条件约束写在 validate。由 `src/main.mjs` 的 actions 分派，按现有 device_id 生命周期解析连接。更新协议测试和五仓工具名单，DSH 同步检查参数映射。
2. 操作前验证路径、设备身份、权限和超时，网络与相机须明确授权。命令经过 guard。高风险操作保留宿主拦截、核心检查及用户二次确认。错误经 fail 返回稳定代码，仅附必要诊断。日志只记时间、工具名和状态，经 redact 脱敏，禁止原始参数、命令、凭据和结果。
3. 用合成夹具覆盖合法、缺参、越界、超时、权限不足、并发、资源释放及脱敏。做 stdio 和回环 HTTP 的 initialize、tools/list、tools/call 测试，逐项比对 schema，离线测试不得接真实串口或介质。更新[错误表](USER_GUIDE.md)和 CHANGELOG。

## 技能与宿主回归

修改 `skills/rdk-*/SKILL.md` 的 name、description 和步骤时核对工具名、无相机授权的 offline 分支、停止条件及回收动作。同步命令入口与引用文件。Codex 检查每项 references/boards.md。不要把现场数据写入示例。

四个 Hook 宿主用 `npm test` 的 PreToolUse 用例验证无令牌、空白令牌、带命名空间、嵌套调用和危险命令字符串均拒绝。普通指标查询和形式有效的合成令牌只交还权限判断。禁止实际执行危险样例。Claude 与 WorkBuddy 检查退出 2，Codex 检查 deny，Antigravity 检查 decision 和退出 0。DSH 通过 Cordis 注册，核对默认禁刷、rdk_kb_ 前缀、systemPrompt 和 dispose。

在隔离市场保留隐藏清单，检查 enabledPlugins、插件解析目录、4 个技能、2 项 MCP 和双语显示。独立加载结果与 GUI 实际调用分别记录。

## Linux 首用回归

Linux x86_64 普通用户实测无参发现、串口登录提示、空刷写列表、SSH 到 X5 离线推理和知识服务。未做 Linux USB 直连实板、GUI 对话、真实写盘、配网、Windows 或 Linux ARM64 开发机验收。Linux Claude Code 2.1.296 验证目录、插件与市场清单、本地安装、四个技能、双 MCP 连接及 PreToolUse 注册。按清单单独调用入口和 Hook，未做模型对话。 在全新 HOME 核对四通道冷启动和退出均不超过 3 秒。保留 dialout 加组前后及重新登录结果，检查 accessible、baudrate_hint 与提示停止条件。串口参数与安全切换见[使用手册](USER_GUIDE.md)。

## SemVer 与核心锁定

破坏协议、权限语义或兼容性的变化升主版本，兼容新增升次版本，兼容修复升补丁。同步包版本、清单、市场、断言、变更记录和发布资产名称。先冻结核心源码、构建和许可，测试后确定完整提交。按该提交锁定五仓 `CORE.json` 的 repository、version、commit、source、entry、sha256 和 noticesSha256，并更新 `scripts/check.mjs` 的独立断言。插件内禁止手工改写构建文件。核心仓本身不使用 CORE.json。

在各插件根目录执行下列命令，核心检出位置可换成其他路径。脚本核对 HEAD 和两份摘要后复制、逐字节复查。常规 CI 不依赖同级仓库。

```sh
git -C ../rdk-hardware-mcp rev-parse HEAD
shasum -a 256 ../rdk-hardware-mcp/dist/rdk-hardware-mcp.mjs ../rdk-hardware-mcp/THIRD_PARTY_NOTICES.md
node scripts/sync-core.mjs ../rdk-hardware-mcp
npm test
```

## Release Checklist

- [ ] 每仓用干净 checkout、Node 22、Python 3。核心先 `npm ci --registry=https://registry.npmmirror.com`，再 `npm test`，确认构建与 Git 一致。插件无需 npm install。六仓本版应通过 129 项（49 + 4×18 + 8），本地跳过 0 项。外部知识服务网络不可达、429 或 5xx 时单列 SKIP，恢复后复验。TLS、协议、版本、清单或本地断言异常仍失败。
- [ ] 核对 6 份核心 SHA256 `ee2a9e8ed0d52440ba8775c38b06d2694563cff736f9eb919e3bed26dd291dd0`，比对许可摘要。复测 Hook 正反例、agy strict 目录和 ZIP、DSH Cordis 注册与清理。按授权抽检板端与宿主，写明实际覆盖、时间、未验证项，禁止为发布自动触发真机操作。
- [ ] `python3 scripts/audit.py` 扫描追踪文件，另查历史、提交和标签身份、日志、说明及解包后全部文件。仅用 GitHub noreply。执行 `git diff --check`，核对目标 origin 和干净 main，确认远端无同名 Tag 或 Release。
- [ ] 在本仓根目录打包。以下为 v1.0.1 的复现命令，发布新版本时统一替换版本号，已存在的版本不得重发。

```sh
set -e
out=$(mktemp -d)
git archive --format=zip -o "$out/rdk-plugin-workbuddy-v1.0.1.zip" HEAD
unzip -t "$out/rdk-plugin-workbuddy-v1.0.1.zip"
(cd "$out" && shasum -a 256 rdk-plugin-workbuddy-v1.0.1.zip > SHA256SUMS.txt && shasum -a 256 -c SHA256SUMS.txt)
```

- [ ] 解包到新空目录，核对隐藏清单、权限、`server/dist/index.mjs` 的散列及四份技能，按手册实际验证启动。将审过的中文说明放在 `$out/notes.md`。先完成核心发布，再发插件。以下命令只用于尚未发布且已获授权的新版本，逐步执行，任一步失败即停。

```sh
git push origin main
gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)"
```

- [ ] 单独核实远端 main SHA 和 CI 成功，pending 不能放行。再次核对身份、版本与审批，禁止覆盖既有标签。附注标签须复查 tagger 和目标。

```sh
git tag -a v1.0.1 -m 'Release v1.0.1'
git show --no-patch v1.0.1
git push origin refs/tags/v1.0.1
gh release create v1.0.1 --verify-tag --title 'WorkBuddy 的 RDK 硬件插件 v1.0.1' --notes-file "$out/notes.md" "$out/rdk-plugin-workbuddy-v1.0.1.zip" "$out/SHA256SUMS.txt"
download=$(mktemp -d)
gh release download v1.0.1 --dir "$download"
(cd "$download" && shasum -a 256 -c SHA256SUMS.txt)
git ls-remote origin refs/heads/main 'refs/tags/v1.0.1*'
```

- [ ] 核对 PUBLIC、正式 Release 页、远端 main 与附注标签解引用提交、重新下载的资产名和内容，并再次比对包内核心。仅发布 GitHub Release，不向 npm 发布。回滚用上一个已验包，修复发新版本。
