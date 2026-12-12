/** Register awaited workspace placement for newly created and resumed Agents. */
import type { Context } from '@deepseek-ai/cordis'
import type { AgentSetup } from '@deepseek-ai/dsh-agent'
import { isAbsolute } from 'node:path'
import type { WorkspaceLease } from './registry.js'

interface SetupRegistry {
  registerSetup(setup: AgentSetup): () => Promise<void>
}

interface PlacementRegistry {
  place(ctx: Context, lease: WorkspaceLease): void
}

/** Registration is owned by the caller's Cordis effect. */
export function installAgentIntegration(ctx: Context): () => Promise<void> {
  const agents: Context['agents'] & Partial<SetupRegistry> = ctx.agents
  const presets: Context['agentPresets'] & Partial<PlacementRegistry> = ctx.agentPresets
  if (typeof agents.registerSetup !== 'function' || typeof presets.place !== 'function') {
    throw new Error('workspace-agent-integration requires a Host with agents.registerSetup and agentPresets.place')
  }
  const place = presets.place.bind(presets)
  const setup: AgentSetup = async (agentCtx, agent) => {
    const cwd = agent.session.header.cwd
    if (typeof cwd !== 'string' || !isAbsolute(cwd)) {
      throw new Error('workspace-agent-integration: Agent session requires an absolute cwd')
    }
    const lease = await ctx.workspaceCordis.acquire(cwd)
    try {
      place(agentCtx, lease)
    } catch (error) {
      await lease.release()
      throw error
    }
  }
  return agents.registerSetup(setup)
}
