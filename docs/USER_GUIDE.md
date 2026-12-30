# WorkBuddy 的 RDK 硬件插件使用手册

[首页](../README.md) · [版本记录](../CHANGELOG.md) · [下载 v1.0.1](https://github.com/xuguosheng110/rdk-plugin-workbuddy/releases/tag/v1.0.1)

## 安装和启用

Node.js >=22。Linux WorkBuddy 5.5.6 内置扫描器识别 4 份技能、2 项 MCP，展开后单独运行入口。macOS WorkBuddy 5.13.2 · 已安装，应用内置无窗口扫描识别 4 个技能和 2 项 MCP，按安装配置独立验证 11+7。未走 GUI 聊天。版本是实际验证点，其他版本须自行核实兼容性。备份前先停下本次任务与转发。把将改动的配置、市场来源、插件版本及启用状态保存到权限受限的仓外目录，恢复前只比较相关条目，保留后续变更和凭据。已配置同名服务或市场时先核对来源，避免重复安装。

**下载路径**。在空目录执行，校验应全部为 OK。也可改按[源码安装](../README.md)检出固定标签并测试，然后执行本节的启用步骤。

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

```sh
test -f .codebuddy-plugin/marketplace.json && test -f .mcp.json && pwd
```

在 WorkBuddy 插件市场导入上面打印的本地根目录，选择 `rdk-plugins` 中的 `rdk-hardware-agent`，安装并启用。检查“RDK 本地硬件”“RDK 知识库”、四个技能与 PreToolUse。Git 市场也可用 `https://github.com/xuguosheng110/rdk-plugin-workbuddy.git`，跟随默认分支时需另核对版本。

`.codebuddy-plugin/` 定义本地市场，`commands/` 提供四个命令，`.mcp.json` 使用 `${CODEBUDDY_PLUGIN_ROOT}` 和 x-workbuddy 双语显示。`hooks/hooks.json` 的 PreToolUse 拒绝时写 stderr 并退出 2。

### 升级、回滚和卸载

备份 `~/.workbuddy` 中对应市场、installed_plugins、settings 启用项和缓存。升级在市场刷新来源并重装，回滚先停用当前版、从已验旧目录导入。卸载用市场管理，仅移除本插件。ARM64 Linux/NAS 仅同步共享技能文件无需重启 workbuddy.service，检查权限并在下次会话确认加载。技能文件本身不注册 MCP 或 Hook。每次变更后新开会话，按下文重新验收。卸载后确认本插件消失且其他服务不受影响。

## 宿主验证索引

每个链接提供对应安装、启用、备份和回滚步骤。以下记录区分清单校验与加载，不代表完整 GUI 端到端验收。

|安装手册|实际验证范围|
|---|---|
|[RDK Hardware MCP](https://github.com/xuguosheng110/rdk-hardware-mcp/blob/v1.0.1/docs/USER_GUIDE.md)|Node.js 22.22.0 · 单文件独立启动，完成 stdio 与本机 HTTP 握手、工具枚举及受限调用。|
|[Antigravity 的 RDK 硬件插件](https://github.com/xuguosheng110/rdk-plugin-antigravity/blob/v1.0.1/docs/USER_GUIDE.md)|Antigravity CLI 1.6.5 · 严格校验及安装列表通过，宿主缓存可见 11+7，独立启动入口验证。旧会话热更新未确认。|
|[Claude Code 的 RDK 硬件插件](https://github.com/xuguosheng110/rdk-plugin-claude-code/blob/v1.0.1/docs/USER_GUIDE.md)|Linux Claude Code 2.1.296 验证目录、插件与市场清单、本地安装、四个技能、双 MCP 连接及 PreToolUse 注册。按清单单独调用入口和 Hook，未做模型对话。|
|[Codex 的 RDK 硬件插件](https://github.com/xuguosheng110/rdk-plugin-codex/blob/v1.0.1/docs/USER_GUIDE.md)|Linux Codex CLI 0.161.0 在隔离市场实装，app-server 原生发现 CH340 并调用 get_status。macOS Codex CLI 0.180.0 · 已安装并在 app-server 只读线程枚举 11+7，调用发现及 get_status。同名知识配置另按清单独立核实，未做模型推理。|
|[DeepSeek Harness 的 RDK 硬件插件](https://github.com/xuguosheng110/rdk-plugin-dsh/blob/v1.0.1/docs/USER_GUIDE.md)|DSH 0.3.0-rc.5 · 独立 headless profile 实测 Cordis 4.2.1 注册与调用、提示组装，未验证桌面或 Web profile。|
|[WorkBuddy 的 RDK 硬件插件](https://github.com/xuguosheng110/rdk-plugin-workbuddy/blob/v1.0.1/docs/USER_GUIDE.md)|Linux WorkBuddy 5.5.6 内置扫描器识别 4 份技能、2 项 MCP，展开后单独运行入口。macOS WorkBuddy 5.13.2 · 已安装，应用内置无窗口扫描识别 4 个技能和 2 项 MCP，按安装配置独立验证 11+7。未走 GUI 聊天。|

## 板卡与环境速查

开发机使用 Node.js >=22。macOS 和 Linux 串口还需要 PATH 中的 Python 3（`python3`），Windows 分支使用 PowerShell SerialPort。以下终端示例用 Bash 或 zsh、Git、curl、unzip 和 shasum。Linux 没有 shasum 时可换成 `sha256sum -c SHA256SUMS.txt`。板端需 Linux、Bash、SSH/SFTP 和 Python 3，检测另需 NumPy、OpenCV、BPU 驱动、匹配的运行时、模型与样图。先核对设备树、板卡版本和系统镜像。

|板型|调试串口起点（baud）|检测环境与短测结果|
|---|---|---|
|X3|常见 921600，按镜像确认|pyeasy_dnn、YOLOv5s v6，离线样图|
|X5|默认 115200，CH340 现场验证|hbm_runtime、YOLO11n detect，USB 相机与预览|
|S100|常见 921600，按镜像确认|hbm_runtime、对应平台模型，USB 相机与预览|
|S100P|按该板版本与控制台配置确认|hbm_runtime，USB 预览及离线样图|
|S600|常见 921600，按镜像确认|hbm_runtime，两种容量版本均为离线样图|

串口工具统一默认 115200。表中其他速率仅供排查，不自动切换。六块板通过 SSH、指标、SFTP 往返、回环转发和 BPU 目标检测短测。USB 相机指板端视频输入，与开发机 USB 网络分开验证。X3、两块 S600 未取得相机帧，MIPI 预览、精度、长稳均未验收。开发机原有 macOS arm64 短测。Linux x86_64 普通用户实测无参发现、串口登录提示、空刷写列表、SSH 到 X5 离线推理和知识服务。未做 Linux USB 直连实板、GUI 对话、真实写盘、配网、Windows 或 Linux ARM64 开发机验收。

## 先验收工具，再接设备

在新会话中查看服务状态与工具列表。用 `tools/list` 核对下表，宿主可能添加命名空间。DSH 通过 Cordis 注册，给远端名称加 `rdk_kb_` 前缀。纯核心的两个服务分别接入。目录中应有 `skills/rdk-connect`、`skills/rdk-dev`、`skills/rdk-first-run`、`skills/rdk-flash` 各自的 `SKILL.md`，在支持技能的宿主逐一检查发现状态。纯 MCP 不会自动安装技能，DSH 另核对系统提示。

|来源|预期工具|
|---|---|
|本地发现与连接|`rdk_discover_devices`、`rdk_serial_exec`、`rdk_wifi_configure`、`rdk_ssh_connect`|
|本地开发|`rdk_device_metrics`、`rdk_ssh_exec`、`rdk_sync_files`、`rdk_port_forward`|
|本地检测及介质|`rdk_first_run`、`rdk_flash_list_targets`、`rdk_flash_write_image`|
|[知识服务](https://rdk.d-robotics.cc/mcp)（7 项只读）|`get_status`、`list_manuals`、`list_toc`、`search_docs`、`get_page`、`search_skills`、`get_skill`|

第一次只查工具清单。全新空配置下调用 `rdk_discover_devices`，传 `{"channels":["profiles"]}` 应得 `{"profiles":[]}`。已有配置会探测已保存主机端口，须先确认授权范围。调用 `get_status` 传 `{}`，基线版本为 0.4.1。可再用 `search_docs` 传 `{"query":"RDK X5 BPU","limit":2}`。只发公开关键词，技能检索不会安装软件。知识端异常时单独查 DNS、HTTPS、代理和版本，本地工具仍可独立检查。

下面每行是工具名和 JSON 入参，供宿主逐次调用，不能整段交给 shell。示例主机名、端口名、用户名和句柄均为合成数据。请将 D、J、路径及端口换成本会话真实返回值，授权范围外停下。所有连接、任务和转发都依赖同一个服务进程。

## Linux 普通用户首用

先调用 `rdk_discover_devices {}`，默认并发检查 profiles、serial、usb、wifi。Wi-Fi 的 mDNS 结果见 `mdns`，空数组只表示本轮未取得地址。默认不扫网段。Linux 可选装 Avahi 工具，缺少时尝试 getent。仅在匹配的直连 USB 接口探测链路本地地址。

Linux 串口的 `accessible` 表示当前用户读写检查结果，不保证设备空闲。先核对设备属组。若为 dialout 且无权限，请在普通用户的终端运行 `sudo usermod -aG dialout "$(id -un)"`。完全注销并重新登录，或新建独立 SSH 连接，执行 `id -nG` 确认，再重新启动客户端并发现。切勿以 sudo 启动整个 Agent 或强改设备权限。遇到 `ERR_SERIAL_OPEN_FAILED`，按 reason 处理。EACCES 查权限，EBUSY 查占用并在确认任务结束后关闭占用端，ENOENT 检查连接和驱动并重新枚举。Linux 的 `chip_hint` 仅供参考，1a86、0403、10c4、067b 分别提示 CH340、FTDI、CP2102、PL2303，具体型号以实物为准。

X5 常用 115200，X3/S100/S600 常用 921600，先核对板卡和镜像的控制台设置。省略 command 和 wake 被动监听。仅当 `received_bytes` 大于零、替换字符占比高且 `prompt_type` 为 none 时返回 `baudrate_hint`。静默时也要检查供电、接线和端口。确认无占用、无引导或交互任务后才可切换速率重新监听。必要时仅在确认空闲后用 `wake:true` 唤醒一次，遇登录、密码或 shell 提示立即停止。禁止自动重放命令、密码或盲目重复回车。

Linux 刷写列表要求可移动标记明确，仍会排除系统盘和异常挂载。USB 连接本身不足以判定可写。候选为空时停止。

## rdk-connect · 从 USB 闪连到 Wi-Fi

> 只找我授权的 USB 直连板，先报告端口和指纹。核实板型后扫描 Wi-Fi，等我确认再换网。

1. 使用支持数据的 Type-C 线和板端设备模式接口，检查供电及 RNDIS/CDC-ECM。调用 `rdk_discover_devices {"channels":["usb"]}`。看 `usb.interfaces` 和 `usb.probes`。macOS 分到 APIPA 自分配地址时可能返回 `ERR_USB_SUBNET_MISMATCH`，它仅描述 IPv4。不要自动应用 `suggestions`。
2. 在同一接口找 `family:6` 且 `open:true` 的探测项。复制完整 IPv6 Link-Local 地址，保留末尾 `%接口名` 作用域作为 `host`，无需手改 IPv4。直连实测 TCP 22 可达，未在该链路认证。没有命中时先核对接口、邻居发现和板端 SSH 状态，再评估经授权的地址配置。
3. Wi-Fi/LAN 可直接用已知主机，或 `rdk_discover_devices {"channels":["wifi"]}` 看 mDNS。只有明确授权时才加私有 IPv4 子网 `subnet`（/24 至 /32）。端口开放后仍需认证。首次连接采用首次信任，先独立核对主机及公钥指纹。后续指纹变化立即停止。优先用专用低权限账号和密钥（`auth_method` 为 `key`，按需设置 `private_key_path`）。口令只传环境变量名，由启动服务的进程安全注入。`install_pubkey` 默认关闭，安装需另行确认。
4. 经授权逐行执行。先读指标比对型号。配网需要板端 nmcli，扫描后再确认目标 SSID、网络切换及断线恢复方案，最后一行会改网。返回 `lan_ip` 后重新核对目标、登录并获取新句柄。

```text
rdk_ssh_connect {"host":"board.example.invalid","username":"operator","auth_method":"env","password_env":"RDK_BOARD_PASS"}
rdk_device_metrics {"device_id":"D"}
rdk_wifi_configure {"device_id":"D","channel":"ssh","scan_only":true}
rdk_wifi_configure {"device_id":"D","channel":"ssh","ssid":"Lab-Example","password_env":"RDK_WIFI_PASS"}
```

`password_env` 和 `password_ref`（如 `env:RDK_WIFI_PASS`）只能选一个。串口配网会发送命令，仅适用于已登录、可信的 115200 Bash 控制台，此时 `channel` 为 `serial`，`device_id` 用枚举出的端口。

**只读串口排障**。先查 `rdk_discover_devices {"channels":["serial"]}`，相同芯片靠物理连接和端口逐一核对。按实测板型调用 `rdk_serial_exec {"port":"COM7","baudrate":115200,"capture_ms":3000,"timeout_ms":8000,"expect_login":true}`。macOS/Linux 应替换成枚举出的设备路径。观察 `received_bytes`、`prompt_type`、`login_prompt`、`password_prompt` 和 `expected_login_missing`。无数据不等于正常。只有明确获准、控制台空闲且排除引导和密码输入时，才可省略 `command` 并加 `wake:true` 发送单个回车。X5 实测识别英文密码及登录提示，未验证串口认证、中文真机提示、多串口同时工作或最终版 1500000 真机速率。

## rdk-dev · 采样、同步、调试和转发

> 读取板型、温度和 BPU 指标。把我审过的 demo.py 放到指定空目录，检查语法，短时启动预览并只转发到本机，完成后回收。

假设板端已有归本人所有的空目录，脚本启动后仅在板端回环 9000 监听。先检查路径和覆盖风险。SFTP 的 `direction` 也可为 `download`，此时本地为目的地。目录默认排除 .git、node_modules、__pycache__、.DS_Store、.env 前缀和符号链接，`ignore` 追加精确名称。不要上传凭据。

```text
rdk_device_metrics {"device_id":"D"}
rdk_sync_files {"device_id":"D","direction":"upload","local_path":"./demo.py","remote_path":"/srv/rdk-demo/demo.py"}
rdk_ssh_exec {"device_id":"D","cwd":"/srv/rdk-demo","command":"python3 -m py_compile demo.py"}
rdk_ssh_exec {"device_id":"D","cwd":"/srv/rdk-demo","command":"python3 -u demo.py","background":"start","timeout_s":120}
rdk_ssh_exec {"device_id":"D","background":"logs","job_id":"J"}
rdk_port_forward {"device_id":"D","action":"start","local_port":8900,"remote_port":9000}
rdk_port_forward {"device_id":"D","action":"list"}
rdk_port_forward {"device_id":"D","action":"stop","local_port":8900}
rdk_ssh_exec {"device_id":"D","background":"stop","job_id":"J"}
```

检查 `exit_code`、`stdout` 和 `stderr`，失败即停。后台操作用返回的 `job_id`。默认端口占用时顺延，请按实际 `local_port` 访问和停止，需固定时传 `auto_fallback:false`。只回收本次资源。指标中 null 或 diagnostic 表示缺采，应查 Python 和驱动，不能记作零负载。

## rdk-first-run · 先离线，再按需拍摄

> 只用板载样图完成 BPU 检测，返回标注图和逐步结果，不启用摄像头。

```text
rdk_first_run {"device_id":"D","mode":"offline","local_output_dir":"./results"}
```

依次核对连接和设备树、检查 BPU 与 Python 环境、在 `~/rdk_first_run/` 随机子目录隔离部署、运行推理并取回 JPEG、查看五步 `steps`。在 `artifact` 打开标注图，检查 `mode`、`frames`、`latency_ms`、`fps` 和 `bpu_samples`。模型耗时和包含采集、处理的帧率口径不同，设备级采样可能含其他任务。脚本不自动安装缺失的模型。

> 已同意拍摄。请短时使用板端 USB 摄像头推理，确认输入来源和 MJPEG 帧，然后关闭预览。

确认摄像头空闲、取景范围及结果保存权限后，调用 `rdk_first_run {"device_id":"D","mode":"camera","preview_port":8080,"local_output_dir":"./results"}`。camera 要求实际相机帧，无法用该参数锁定某个 USB 设备，需复核返回来源。默认 `auto` 会先尝试相机，失败可回退离线，未经许可必须显式使用 offline。仅本机打开 `preview_url`，预览约五分钟到期。按上节 stop 顺序关闭返回的 `local_port` 和 `job_id`，复查列表，按授权处理图像及本次部署目录。

## rdk-flash · 两阶段确认

> 只列可移动介质。先让我确认备份、目标整盘和官方原始镜像摘要，只申请 dry_run，绝不自动写入。

1. 调用 `rdk_flash_list_targets {}`。只考虑唯一识别的外置整盘，断开无关存储并备份。空列表即停。系统盘、内部盘、身份不确定或发生变化的盘受保护。核对板型、型号、容量和独立来源的 SHA256，使用未压缩原始镜像，HTTPS 需直链。
2. Antigravity、Claude Code、Codex、WorkBuddy 的 PreToolUse 会拒绝无 `confirm_token` 的 `rdk_flash_write_image`，包括 dry_run。DSH 默认 `allowFlash=false`。遇到拦截应停止，请勿关闭 Hook、伪造令牌、改用 shell 写盘或自动更改配置。有令牌也只表示可交回后续审批。
3. 在用户已批准且支持完整确认流程的核心 MCP 客户端中，首次请求提供 `image_url_or_path`、64 位十六进制 `sha256`、`target_disk` 和显式 `dry_run:true`，省略令牌。收到 `ERR_CONFIRM_TOKEN_REQUIRED` 后只展示目标、容量、摘要和操作，等待用户明确二次确认。禁止显示、记录、跨会话转交或自动批准令牌。
4. 获准后同一会话、同一服务进程、原参数加返回的单次令牌重试（90 秒有效）。dry_run 成功应见 `written:false`，只校验镜像和设备，不卸载、不写入、不弹出。真实写入须重新申请、重新确认。省略 dry_run 有实写风险。操作中断或弹出失败先核查现场。写入成功也需独立回读和启动验证。

## 错误与定位

先确认本地服务可启动、当前会话有效和权限范围。MCP 工具失败看 `isError`、`structuredContent.code` 与文本 JSON。USB 诊断查 `usb.code`，令牌无效查 `reason`。DSH 将结果序列化到 text。协议层另有 JSON-RPC -32700（解析）、-32600（请求格式）、-32601（方法）、-32602（工具名）等错误，按协议核对请求。未采到数据时明确记录未知。

|标识|检查与处理|
|---|---|
|ERR_ARGUMENT|核对 tools/list 的必填字段、枚举、类型及多余键，串口命令只能单行，网络范围须已授权。|
|ERR_PROFILE|备份后检查 profiles.json 顶层是否为数组，按条恢复可信记录。|
|ERR_DRIVER_MISSING|未发现可用 USB 网卡，先查数据线和设备模式，再查驱动及系统枚举。|
|ERR_USB_SUBNET_MISMATCH|对照接口 IPv4 与路由，先找可用的带作用域 IPv6 探测结果。|
|ERR_SERIAL_OPEN_FAILED|重新枚举，核对占用、权限、Python 3 和速率。串口配网还需确认关闭回显成功。|
|ERR_WIFI|未得到地址，检查 nmcli、SSID、授权和 DHCP，先确认当前连接状态。|
|ERR_SECRET_MISSING|检查启动服务的进程环境和变量名，切勿输出值。|
|ERR_SSH_UNREACHABLE|核对地址作用域、端口、路由和板端探测，过期 device_id 需重连。|
|ERR_SSH_AUTH_FAILED|先排查指纹变化，再检查用户、密钥文件和环境引用。不得直接清空信任记录。|
|ERR_KEY|核对 Ed25519 公钥格式、路径及远端写权限，重新确认公钥安装授权。|
|ERR_JOB|job_id 不在该连接，核对会话及是否已停止。|
|ERR_PORT|本连接无此转发，先 list 查实际端口。|
|ERR_PORT_BUSY|端口被占用，选空闲端口或允许自动顺延，不终止未知进程。|
|ERR_PATH|核对目录所有权、链接及目标类型，换自己的空目录。|
|ERR_BPU_UNAVAILABLE|按 steps 和 diagnostic 查型号、BPU 节点、Python 包、剩余空间、模型与输入帧，先复测 offline。|
|ERR_HIGH_RISK_BLOCKED|命令或策略拒绝，停止并复核操作目的，保留防护。|
|ERR_SYSTEM_DISK_BLOCKED|目标受保护、移除或身份不明，停止并核对物理介质，不能手填绕过。|
|ERR_CONFIRM_TOKEN_REQUIRED|先核对设备与摘要，在有效期内取得二次确认，未获批准就终止。|
|ERR_CONFIRM_TOKEN_INVALID|上项的 reason，旧令牌失效或请求变化，丢弃旧值并重新确认。|
|ERR_BUSY|有镜像任务进行中，核对其结果，禁止并发重试。|
|ERR_IMAGE|检查直链、续传、原始镜像长度以及介质容量。|
|ERR_SHA256|停用可疑文件，独立复核官方摘要、缓存及源文件完整性。|
|ERR_MOUNTED|检查可移动介质上活动分区及挂载，先确认没有使用者，再由用户安全处理。|
|ERR_WRITE|短写或源内容改变，介质可能不完整，停止并检查源与设备。|
|ERR_OPERATION|其他操作异常，核实权限、可用命令、路径与设备状态，勿自动重复有副作用的步骤。|

服务日志 `~/.rdk-mcp/logs/rdk-hardware-mcp.log` 只保留时间、事件和状态。另行保护 `~/.rdk-mcp/profiles.json`、镜像缓存、命令输出和相机结果。故障反馈仅给出脱敏步骤、版本、错误码与期望行为。参阅[安全规则](../SECURITY.md)和[开发与发布](DEV_MANAGEMENT.md)。
