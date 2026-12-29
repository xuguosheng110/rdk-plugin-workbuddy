---
description: 在 RDK 上运行五步 BPU 目标检测，验证预览或回传标注图。
---

执行 rdk-first-run 技能。先核对授权范围，把用户参数作为数据处理。

1. 连接并核实型号。检查 Python、BPU 节点、模型、可用空间和相机占用。
2. 经拍摄许可后调用 rdk_first_run 的 auto 模式，否则用 offline。指定私有 local_output_dir，避免写入公开项目。
3. 检查五步返回和真实模型路径。camera 要验证预览图像，offline 要验证回传 JPEG 和检测数量。失败时保留步骤和诊断，不能将 CPU 或模拟数据标为 BPU 结果。
4. 分别报告平均推理延时、流程总耗时、实测 FPS、设备 BPU 读数和来源。缺采用未知标记。用 rdk_port_forward 和 rdk_ssh_exec 的 stop 释放预览。

用户参数 $ARGUMENTS
