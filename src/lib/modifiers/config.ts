// 配置管理模块

import { defaultModifierConfigs } from './catalog'
import type { ModifierConfig, StorageData } from './types'

export const MODIFIER_STORAGE_KEY = 'modifiers'

// 默认 modifier 配置
const defaultModifiers: ModifierConfig[] = defaultModifierConfigs

function notifyActiveTab(modifiers: ModifierConfig[]) {
  browser.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (tabs[0]?.id) {
      browser.tabs.sendMessage(tabs[0].id, {
        type: 'MODIFIERS_UPDATED',
        modifiers,
      })
    }
  })
}

export const config = {
  async getModifiers(): Promise<ModifierConfig[]> {
    const result = await browser.storage.local.get(MODIFIER_STORAGE_KEY)
    const stored = result[MODIFIER_STORAGE_KEY]

    if (!stored || !Array.isArray(stored)) {
      // 初始化默认配置
      await this.setModifiers(defaultModifiers)
      return defaultModifiers
    }

    // 合并默认配置和新配置（支持动态添加新 modifier）
    const merged = defaultModifiers.map(defaultMod => {
      const storedMod = stored.find(
        (s: ModifierConfig) => s.id === defaultMod.id,
      )
      return storedMod ? { ...defaultMod, ...storedMod } : defaultMod
    })

    // 如果有新增的 modifier，更新存储
    if (merged.length !== stored.length) {
      await this.setModifiers(merged)
    }

    return merged
  },

  async setModifiers(modifiers: ModifierConfig[]): Promise<void> {
    await browser.storage.local.set({ [MODIFIER_STORAGE_KEY]: modifiers })
  },

  async applyModifiers(modifiers: ModifierConfig[]): Promise<void> {
    await this.setModifiers(modifiers)
    notifyActiveTab(modifiers)
  },

  async setModifier(id: string, enabled: boolean): Promise<void> {
    const modifiers = await this.getModifiers()
    const index = modifiers.findIndex(m => m.id === id)

    if (index >= 0) {
      modifiers[index] = { ...modifiers[index], enabled }
    } else {
      modifiers.push({ id, enabled })
    }

    await this.applyModifiers(modifiers)
  },

  async getModifier(id: string): Promise<ModifierConfig | undefined> {
    const modifiers = await this.getModifiers()
    return modifiers.find(m => m.id === id)
  },
}
