import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { CodexBalance, TubeAlfredCredits } from '../types'

const tubealfred = atom({ plugin: 'credits-bar', key: 'tubealfred' } as const, null)
const codex = atom({ plugin: 'credits-bar', key: 'codex' } as const, null)

const STORE_KEY = 'tubealfred'

// Every TubeAlfred response carries `"billing": {"credits_remaining": N, "status": "..."}`.
const CREDITS = /credits_remaining[\\"\s:]*(\d+)/
const STATUS = /credits_remaining[^}]*?status[\\"\s:]*([a-z_]+)/

function parseCredits(text: string, at: number): TubeAlfredCredits | null {
  const credits = CREDITS.exec(text)
  if (!credits) return null
  const status = STATUS.exec(text)
  return { remaining: Number(credits[1]), status: status?.[1] ?? 'ok', at }
}

// No stored value yet: take the newest one in this machine's transcripts.
const SCAN = `for f in $(ls -t "$HOME"/.claude/projects/*/*.jsonl 2>/dev/null | head -40); do
  m=$(grep -oE 'credits_charged[\\":]{1,10}[0-9]+[\\",]{1,10}credits_remaining[\\":]{1,10}[0-9]+([\\",]{1,16}status[\\":]{1,16}[a-z_]+)?' "$f" | tail -1)
  [ -n "$m" ] && { printf '%s' "$m"; break; }
done`

async function loadTubeAlfred($: EngineInterface): Promise<void> {
  const stored = (await $.store.get(STORE_KEY)) as TubeAlfredCredits | undefined
  if (stored && typeof stored.remaining === 'number') {
    await update($, tubealfred, () => stored)
    return
  }
  const { stdout } = await $.process.run(['sh', '-c', SCAN], { timeoutMs: 10000 })
  const found = parseCredits(stdout, await $.clock.now())
  if (found) {
    await $.store.set(STORE_KEY, found)
    await update($, tubealfred, () => found)
  }
}

// OpenAI does not let an API key read its prepaid balance, so the balance is
// the one set on the cloud environment: CODEX_BALANCE_USD and CODEX_BALANCE_ASOF.
async function loadCodex($: EngineInterface): Promise<void> {
  const { stdout } = await $.process.run([
    'sh',
    '-c',
    'printf "%s|%s" "$CODEX_BALANCE_USD" "$CODEX_BALANCE_ASOF"',
  ])
  const [usdText = '', asOf = ''] = stdout.split('|')
  const usd = Number(usdText.replace(/[$,\s]/g, ''))
  const balance: CodexBalance | null =
    usdText.trim() !== '' && Number.isFinite(usd) ? { usd, asOf: asOf.trim() } : null
  await update($, codex, () => balance)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await Promise.all([loadTubeAlfred($), loadCodex($)])
    return result
  })

  on('tool.call', async ($, e, next) => {
    const result = await next(e)
    if (!/tubealfred/i.test(e.tool) || !('result' in result)) {
      return result
    }
    const raw = result.text ?? JSON.stringify(result.result ?? null)
    const found = parseCredits(raw, await $.clock.now())
    if (found) {
      await update($, tubealfred, () => found)
      await $.store.set(STORE_KEY, found)
      if (found.remaining <= 5) {
        $.ui.toast(`TubeAlfred: ${found.remaining} credits left`)
      }
    }
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    const credits = await read($, tubealfred)
    const balance = await read($, codex)
    const isLow = credits !== null && credits.status !== 'ok'
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box gap="md">
        <Box gap="xs">
          <Text dimColor>TubeAlfred</Text>
          {credits === null ? (
            <Text dimColor>no reading yet</Text>
          ) : (
            <Text weight="semibold" color={isLow ? 'warning' : undefined} tabular>
              {credits.remaining} credits{isLow ? ` (${credits.status})` : ''}
            </Text>
          )}
        </Box>
        <Box gap="xs">
          <Text dimColor>Codex</Text>
          {balance === null ? (
            <Text dimColor>balance not set</Text>
          ) : (
            <Text weight="semibold" color={balance.usd < 5 ? 'warning' : undefined} tabular>
              ${balance.usd.toFixed(2)}
            </Text>
          )}
          {balance !== null && balance.asOf !== '' ? (
            <Text dimColor>as of {balance.asOf}</Text>
          ) : null}
        </Box>
      </Box>
    )
  })
}
