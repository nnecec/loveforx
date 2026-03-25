// Auto Expand Modifier - 自动展开推文中的"显示更多"

import type { PageModifier } from '../types'

const SHOW_MORE_SELECTOR = '[data-testid="tweet-text-show-more-link"]'

const processedButtons = new WeakSet<HTMLButtonElement>()

function clickShowMoreButtons(container: Element) {
  const buttons =
    container.querySelectorAll<HTMLButtonElement>(SHOW_MORE_SELECTOR)
  buttons.forEach(button => {
    if (button && !processedButtons.has(button)) {
      processedButtons.add(button)
      button.click()
    }
  })
}

export const autoExpand: PageModifier = {
  id: 'auto-expand',
  name: '自动展开',
  description: '自动点击推文中的"显示更多"按钮，展开完整内容',
  selector: {
    target: '[data-testid="tweet"]',
    container: 'main',
  },
  mount: element => {
    // 等待一小段时间让按钮渲染完成
    requestAnimationFrame(() => {
      clickShowMoreButtons(element)
    })
  },
}
