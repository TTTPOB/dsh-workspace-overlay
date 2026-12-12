# 构建与交付

使用 Node 24.22.3、pnpm 11 和官方 DSH 0.3.0-rc.1。运行 `pnpm prepare:release`、`pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm release:pack` 和 `pnpm verify:consumer`。隔离安装通过正式解析器检查共享 peer、入口和工作区注册表，不启动日用 Host。

Agent 集成另外要求 Host 提供 `agents.registerSetup` 和 `agentPresets.place`。官方 npm 包足以验证缺失接口时的诊断，不能证明实际放置成功。使用带这两个方法的核心运行 `tests/agent-integration.spec.ts`，验证创建、恢复、调用方失败回滚和最终租约释放。工作区配置仅作输入，运行时条目变更不进入 Include 持久化日志。

通过长期分支的 Actions 发布不可变资产。profile 关闭自动 peer 安装，按 overlay、envrc 的顺序声明两个 bundle。
