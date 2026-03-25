// 优化的 MutationObserver

type MatchCallback = (elements: Element[]) => void

export class OptimizedObserver {
  private observer: MutationObserver | null = null
  private debounceTimer: number | null = null
  private readonly DEBOUNCE_MS = 100
  private processedElements = new Set<Element>()
  private selector: string

  constructor(selector: string, private onMatch: MatchCallback) {
    this.selector = selector
  }

  private handleMutations = (mutations: MutationRecord[]) => {
    // 防抖处理
    if (this.debounceTimer) return

    this.debounceTimer = window.setTimeout(() => {
      this.debounceTimer = null
      this.findAndNotify()
    }, this.DEBOUNCE_MS)
  }

  private findAndNotify() {
    const elements = document.querySelectorAll(this.selector)
    const newElements: Element[] = []

    elements.forEach(el => {
      if (!this.processedElements.has(el)) {
        this.processedElements.add(el)
        newElements.push(el)
      }
    })

    if (newElements.length > 0) {
      this.onMatch(newElements)
    }
  }

  start() {
    if (this.observer) return

    this.observer = new MutationObserver(this.handleMutations)
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    // 初始检查
    this.findAndNotify()
  }

  stop() {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }

    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }

    this.processedElements.clear()
  }

  // 重新设置选择器
  setSelector(selector: string) {
    this.selector = selector
    this.processedElements.clear()
    this.findAndNotify()
  }
}

// 组合多个 modifier 的选择器
export function combineSelectors(selectors: string[]): string {
  const unique = [...new Set(selectors.filter(Boolean))]
  return unique.join(', ')
}
