# Agent Note: Host 能力决定能否放置 Agent

## 问题

官方 RC1 可以运行工作区注册表和 MCP，但缺少跨工作区挂载预设所需的两个 Host 方法。用旧版 fork 的类型编译会隐藏 RC1 的接口变化。

## 决策

源码依赖官方 RC1。Agent 集成在注册回调前核实 `agents.registerSetup` 与 `agentPresets.place` 均可调用。初始化按会话头 cwd 取得租约，转交失败时由集成释放，成功后由预设注册表在拆除 Agent 时释放。MCP 名称保留按 Cordis 应用根上下文隔离。

## 取舍与验证

不在 `agent/created` 补挂工作区：此时调用方已经选好预设。只有实际提供放置能力的 Host 才能验证创建、恢复和调用方失败时的租约寿命；官方包验证缺失接口会在激活时报错，不能替代完整联调。
