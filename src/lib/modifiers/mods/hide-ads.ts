// Hide Ads Modifier

import type { PageModifier } from '../types'

let styleElement: HTMLStyleElement | null = null
let observer: MutationObserver | null = null
let scanTimer: number | null = null

const HIDDEN_AD_ATTR = 'data-loveforx-hidden-ad'
const FEED_CELL_SELECTOR = '[data-testid="primaryColumn"] [data-testid="cellInnerDiv"]'
const PROMOTED_MARKER_SELECTOR = [
  '[data-testid="tweetPromotedIndicator"]',
  'article[data-promoted]',
  '[data-testid="top-impression-pixel"]',
  '[data-testid="right-impression-pixel"]',
  '[data-testid="bottom-impression-pixel"]',
  '[data-testid="left-impression-pixel"]',
].join(', ')
const PROMOTED_LABELS = new Set(['promoted', 'sponsored', '广告', '推广', '赞助'])

function normalizeText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

function hasPromotedLabel(element: Element): boolean {
  const textNodes = element.querySelectorAll('span, div[dir="ltr"], div[dir="auto"]')
  let found = false

  textNodes.forEach(node => {
    if (!found && PROMOTED_LABELS.has(normalizeText(node.textContent))) {
      found = true
    }
  })

  return found
}

function isPromotedFeedCell(cell: HTMLElement): boolean {
  const tweet = cell.querySelector('[data-testid="tweet"]')
  if (!tweet) return false

  if (cell.querySelector(PROMOTED_MARKER_SELECTOR)) {
    return true
  }

  return hasPromotedLabel(tweet)
}

function hidePromotedFeedCell(cell: HTMLElement) {
  cell.setAttribute(HIDDEN_AD_ATTR, 'true')
}

function scanPromotedFeedCells() {
  const cells = document.querySelectorAll<HTMLElement>(FEED_CELL_SELECTOR)

  cells.forEach(cell => {
    if (isPromotedFeedCell(cell)) {
      hidePromotedFeedCell(cell)
    }
  })
}

function scheduleFeedScan() {
  if (scanTimer !== null) return

  scanTimer = window.setTimeout(() => {
    scanTimer = null
    scanPromotedFeedCells()
  }, 80)
}

function startObserver() {
  if (observer) return

  observer = new MutationObserver(() => {
    scheduleFeedScan()
  })

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  })
}

function stopObserver() {
  if (observer) {
    observer.disconnect()
    observer = null
  }

  if (scanTimer !== null) {
    clearTimeout(scanTimer)
    scanTimer = null
  }
}

export const hideAds: PageModifier = {
  id: 'hide-ads',
  name: '隐藏推广内容',
  description: '隐藏推文和Trending中的推广/赞助内容',
  init: () => {
    if (styleElement) return

    styleElement = document.createElement('style')
    styleElement.textContent = `
      [${HIDDEN_AD_ATTR}] {
        display: none !important;
      }

      /* 隐藏可直接识别的推广推文 */
      [data-testid="tweet"] [data-testid="tweetDetail"] [data-testid="placementTracking"],
      [data-testid="tweet"] [aria-label*="Promoted"],
      [data-testid="tweet"] [data-testid="tweetPromotedIndicator"],
      [data-testid="tweet"] article[data-promoted],
      [data-testid="tweet"] article:has([data-testid="tweetPromotedIndicator"]),
      [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:has([data-testid="tweet"]):has([data-testid="top-impression-pixel"]),
      [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:has([data-testid="tweet"]):has([data-testid="right-impression-pixel"]),
      [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:has([data-testid="tweet"]):has([data-testid="bottom-impression-pixel"]),
      [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:has([data-testid="tweet"]):has([data-testid="left-impression-pixel"]),
      [data-testid="primaryColumn"] [data-testid="trend"],
      [data-testid="sidebarColumn"] [aria-label*="Promoted"],
      [data-testid="sidebarColumn"] [data-testid="UserCell"]:has([aria-label*="Promoted"]),
      [data-testid="primaryColumn"] [data-testid="toast"]:has([data-testid="tweetPromotedIndicator"]) {
        display: none !important;
      }
    `
    ;(document.head ?? document.documentElement).appendChild(styleElement)

    scanPromotedFeedCells()
    startObserver()
  },
  destroy: () => {
    stopObserver()

    if (styleElement) {
      styleElement.remove()
      styleElement = null
    }

    document.querySelectorAll(`[${HIDDEN_AD_ATTR}]`).forEach(element => {
      element.removeAttribute(HIDDEN_AD_ATTR)
    })
  },
}
