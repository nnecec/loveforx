// Content Script - 注入到 x.com

import { ModRunner, config, type ModifierConfig } from '@/lib/modifiers'
import { internalAlwaysOnModifiers, registeredModifiers } from '@/lib/modifiers/catalog'

// 创建 ModRunner 实例
const runner = new ModRunner()
const ALWAYS_ON_MODIFIER_IDS = internalAlwaysOnModifiers.map(mod => mod.id)

function withAlwaysOnModifiers(modifiers: ModifierConfig[]): ModifierConfig[] {
  const next = [...modifiers]

  ALWAYS_ON_MODIFIER_IDS.forEach(id => {
    if (!next.some(modifier => modifier.id === id)) {
      next.push({ id, enabled: true })
    }
  })

  return next
}

// 注册所有 modifiers
runner.registerAll(registeredModifiers)
runner.registerAll(internalAlwaysOnModifiers)

export default defineContentScript({
  matches: ['*://x.com/*', '*://twitter.com/*', '*://*.x.com/*', '*://*.twitter.com/*'],
  runAt: 'document_start',
  allFrames: true,
  async main(ctx) {
    console.log('[LoveForX] Starting...')

    // 加载配置并启动 modifiers
    const modifiers = await config.getModifiers()
    await runner.start(withAlwaysOnModifiers(modifiers))

    // 监听配置更新
    browser.runtime.onMessage.addListener((message: { type: string; modifiers?: ModifierConfig[] }) => {
      if (message.type === 'MODIFIERS_UPDATED' && message.modifiers) {
        // 重新启动所有 modifiers
        runner.stop()
        runner.start(withAlwaysOnModifiers(message.modifiers))
      }
    })

    // cleanup
    ctx.onInvalidated(() => {
      runner.stop()
    })
  },
})
