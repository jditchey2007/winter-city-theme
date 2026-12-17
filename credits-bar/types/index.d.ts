export type TubeAlfredCredits = { remaining: number; status: string; at: number }
export type CodexBalance = { usd: number; asOf: string }

declare module 'claude-code' {
  interface PluginState {
    'credits-bar': {
      tubealfred: TubeAlfredCredits | null
      codex: CodexBalance | null
    }
  }
}
