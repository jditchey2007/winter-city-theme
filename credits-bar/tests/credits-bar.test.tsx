import { expect, test } from 'claude-code/testing'

const BAND = { plugin: 'credits-bar', surface: 'desktop', component: 'AbovePrompt', props: {} } as const

test('a TubeAlfred result updates the credits in the band', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('store.set', () => ({ value: undefined }))
  on('tool.call', () => ({
    result: { status: 200, data: {}, billing: { credits_charged: 1, credits_remaining: 6, status: 'low' } },
  }))

  await $.tool.call({ tool: 'mcp__TubeAlfred_YouTube__youtube_search_suggest', q: 'ab' })

  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ text: /6 credits \(low\)/ })).toBeDefined()
  await ui.unmount()
})

test('other tools leave the credits alone', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('store.set', () => ({ value: undefined }))
  on('tool.call', () => ({ result: { credits_remaining: 99 } }))

  await $.tool.call({ tool: 'mcp__Other__thing' })

  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ text: /99 credits/ })).toBeUndefined()
  await ui.unmount()
})
