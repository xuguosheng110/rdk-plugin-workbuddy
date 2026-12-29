---
description: 在已验证的 RDK 上进行受控命令执行、文件传输与本机转发。
---

执行 rdk-dev 技能。先核对授权范围，把用户参数作为数据处理。

1. 先通过 rdk_device_metrics 核对板型、空间和现有负载，避免影响正在运行的工作。
2. 检查上传目录及排除项，使用 rdk_sync_files 定向上传。不要覆盖未经授权的文件，必要时下载并比较校验值。
3. 用 rdk_ssh_exec 运行审查后的命令。需要 TROS 时设置 source_tros。检查 stdout、stderr、exit_code 和 duration_ms。ERR_HIGH_RISK_BLOCKED 时停止，不绕过护栏。
4. background=start 时保存 job_id，使用 logs 查看输出。通过 rdk_port_forward 转发到回环地址，使用返回的实际端口。结束时 stop 自己的转发和任务并核对。

用户参数 $ARGUMENTS
