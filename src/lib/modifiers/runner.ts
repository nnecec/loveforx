// ModRunner - 修改运行器

import type { PageModifier, ModifierConfig } from './types'
import { OptimizedObserver, combineSelectors } from './observer'

export class ModRunner {
  private modifiers = new Map<string, PageModifier>()
  private enabledModifiers = new Set<string>()
  private modifiersOptions = new Map<string, Record<string, unknown>>()
  private observers: OptimizedObserver[] = []

  // 注册 modifier
  register(mod: PageModifier) {
    this.modifiers.set(mod.id, mod)
  }

  // 批量注册
  registerAll(mods: PageModifier[]) {
    mods.forEach(mod => this.register(mod))
  }

  // 加载配置并启动
  async start(enabledConfigs: ModifierConfig[]) {
    // 设置启用的 modifiers
    enabledConfigs.forEach(config => {
      if (config.enabled) {
        this.enabledModifiers.add(config.id)
        this.modifiersOptions.set(config.id, config.options || {})
      } else {
        this.enabledModifiers.delete(config.id)
        this.modifiersOptions.delete(config.id)
      }
    })

    // 初始化所有启用的 modifiers
    for (const [id, mod] of this.modifiers) {
      if (this.enabledModifiers.has(id) && mod.init) {
        try {
          const options = this.modifiersOptions.get(id)
          await mod.init(options)
        } catch (e) {
          console.error(`[ModRunner] Error initializing ${id}:`, e)
        }
      }
    }

    // 创建 Observer
    this.createObservers()
  }

  // 创建观察器
  private createObservers() {
    // 按容器分组选择器
    const containerSelectors = new Map<string, string[]>()

    for (const [id, mod] of this.modifiers) {
      if (!this.enabledModifiers.has(id)) continue
      if (!mod.selector?.target) continue

      const container = mod.selector.container || 'body'
      if (!containerSelectors.has(container)) {
        containerSelectors.set(container, [])
      }
      containerSelectors.get(container)!.push(mod.selector.target)
    }

    // 为每个容器创建 Observer
    for (const [container, selectors] of containerSelectors) {
      const combinedSelector = combineSelectors(selectors)

      const observer = new OptimizedObserver(combinedSelector, elements => {
        elements.forEach(element => {
          // 查找匹配的元素和它的 modifier
          for (const [id, mod] of this.modifiers) {
            if (!this.enabledModifiers.has(id)) continue
            if (!mod.selector?.target) continue

            if (element.matches(mod.selector.target)) {
              try {
                mod.mount?.(element)
              } catch (e) {
                console.error(`[ModRunner] Error mounting ${id}:`, e)
              }
            }
          }
        })
      })

      observer.start()
      this.observers.push(observer)
    }
  }

  // 更新 modifier 状态
  updateModifier(id: string, enabled: boolean, options?: Record<string, unknown>) {
    const mod = this.modifiers.get(id)
    if (!mod) return

    if (enabled) {
      this.enabledModifiers.add(id)
      this.modifiersOptions.set(id, options || {})
      mod.init?.(options)
    } else {
      this.enabledModifiers.delete(id)
      this.modifiersOptions.delete(id)
      mod.destroy?.()
    }

    // 重建 observers
    this.stopAllObservers()
    this.createObservers()
  }

  // 获取 modifier 的选项
  getOptions(id: string): Record<string, unknown> {
    return this.modifiersOptions.get(id) || {}
  }

  // 停止所有观察器
  private stopAllObservers() {
    this.observers.forEach(obs => obs.stop())
    this.observers = []
  }

  // 停止所有 modifiers
  stop() {
    this.stopAllObservers()

    for (const [id, mod] of this.modifiers) {
      if (this.enabledModifiers.has(id) && mod.destroy) {
        try {
          mod.destroy()
        } catch (e) {
          console.error(`[ModRunner] Error destroying ${id}:`, e)
        }
      }
    }

    this.enabledModifiers.clear()
  }

  // 获取所有 modifier 列表
  getAllModifiers(): PageModifier[] {
    return Array.from(this.modifiers.values())
  }

  // 获取启用的 modifier IDs
  getEnabledIds(): string[] {
    return Array.from(this.enabledModifiers)
  }
}
