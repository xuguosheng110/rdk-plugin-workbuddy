# WorkBuddy 的 RDK 硬件插件

从 WorkBuddy 市场加载双语 MCP 条目、技能、命令和高风险操作检查。支持串口与 USB 网络发现、SSH 调试、指标采样、SFTP、回环转发、BPU 首次检测及受保护的介质校验。

[下载 v1.0.1](https://github.com/xuguosheng110/rdk-plugin-workbuddy/releases/tag/v1.0.1) · [rdk-hardware-mcp v1.0.1 基线](https://github.com/xuguosheng110/rdk-hardware-mcp/releases/tag/v1.0.1) · [官方只读知识服务](https://rdk.d-robotics.cc/mcp)

本地 11 项工具，独立知识端 7 项。核心单文件 SHA256 为 `ee2a9e8ed0d52440ba8775c38b06d2694563cff736f9eb919e3bed26dd291dd0`。

[使用手册](docs/USER_GUIDE.md) · [应用开发与版本管理](docs/DEV_MANAGEMENT.md) · [变更记录](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md) · [安全规则](SECURITY.md)

## 五分钟安装

准备 Node.js >=22、对应宿主、Git、curl、shasum 及解包工具。macOS/Linux 串口需 Python 3。先备份目标配置和启用状态。已配置同名服务或市场时先核对来源，避免重复安装。在新终端选下面一条路径，成功后留在当前目录继续启用。

### A · Release 下载与校验

逐项核对 Release 说明中的 SHA256 和下列命令的 OK 结果，失败立即停下。

```sh
set -e
mkdir rdk-plugin-workbuddy-v1.0.1
cd rdk-plugin-workbuddy-v1.0.1
url=https://github.com/xuguosheng110/rdk-plugin-workbuddy/releases/download/v1.0.1
for file in rdk-plugin-workbuddy-v1.0.1.zip SHA256SUMS.txt; do
  curl -fLsS "$url/$file" -o "$file"
done
shasum -a 256 -c SHA256SUMS.txt
unzip -q rdk-plugin-workbuddy-v1.0.1.zip
```

### B · 从 Git 标签安装

```sh
git clone --branch v1.0.1 --depth 1 https://github.com/xuguosheng110/rdk-plugin-workbuddy.git
cd rdk-plugin-workbuddy
npm test
```

### 启用并验证

```sh
test -f .codebuddy-plugin/marketplace.json && test -f .mcp.json && pwd
```

在 WorkBuddy 插件市场导入上面打印的本地根目录，选择 `rdk-plugins` 中的 `rdk-hardware-agent`，安装并启用。检查“RDK 本地硬件”“RDK 知识库”、四个技能与 PreToolUse。Git 市场也可用 `https://github.com/xuguosheng110/rdk-plugin-workbuddy.git`，跟随默认分支时需另核对版本。

Linux WorkBuddy 5.5.6 内置扫描器识别 4 份技能、2 项 MCP，展开后单独运行入口。macOS WorkBuddy 5.13.2 · 已安装，应用内置无窗口扫描识别 4 个技能和 2 项 MCP，按安装配置独立验证 11+7。未走 GUI 聊天。以上是已验证版本，不代表宿主最低要求。

在根目录运行以下只读检查。第一行应输出 `11`，第二行联网成功时应列出 7 个工具和版本 `0.4.1`。进入新会话另查服务加载和四份技能 rdk-connect、rdk-dev、rdk-first-run、rdk-flash，详见手册。文件自检不能证明宿主已启用。

```sh
node --input-type=module -e "import {tools} from './server/dist/index.mjs'; console.log(tools.length)"
node server/dist/index.mjs --knowledge-check
```

## 安全与隐私

只处理已授权板卡。凭据仅通过环境引用，知识查询只用公开资料。未获拍摄许可请指定 `mode:offline`。刷写须人工二次确认，保留所有 Hook 和系统盘保护。X5 的 115200 已实测英文登录和密码提示，多串口及串口认证未测。USB IPv6 直连仅验证 TCP 22 可达，未认证。六块板经独立 SSH 路径做过 BPU 短测，USB 摄像头预览仅覆盖 X5、S100、S100P。Linux x86_64 普通用户实测无参发现、串口登录提示、空刷写列表、SSH 到 X5 离线推理和知识服务。未做 Linux USB 直连实板、GUI 对话、真实写盘、配网、Windows 或 Linux ARM64 开发机验收。

分发时保留[第三方声明](THIRD_PARTY_NOTICES.md)。
