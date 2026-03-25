// Modifier 类型定义

export interface ModifierConfig {
  id: string
  enabled: boolean
  options?: Record<string, unknown>
}

export interface PageModifier {
  id: string
  name: string
  description?: string

  // 选择器配置
  selector?: {
    target: string // 要修改的目标元素
    container?: string // 容器选择器（优化观察范围）
  }

  // 生命周期
  init?: (options?: Record<string, unknown>) => void | Promise<void>
  destroy?: () => void

  // DOM 操作
  mount?: (element: Element) => void
  update?: (element: Element) => void
  unmount?: (element: Element) => void
}

export interface ModifierContext {
  storage: typeof browser.storage
  sendMessage: (message: unknown) => void
}

// 消息类型
export type MessageType =
  | { type: 'GET_MODIFIERS' }
  | { type: 'SET_MODIFIER'; id: string; enabled: boolean }
  | { type: 'MODIFIERS_UPDATED'; modifiers: ModifierConfig[] }

export interface StorageData {
  modifiers: ModifierConfig[]
}
