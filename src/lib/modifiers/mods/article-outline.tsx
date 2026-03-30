import { createRoot, type Root } from 'react-dom/client'
import globalCss from '@/assets/global.css?inline'
import {
  ArticleOutlineCard,
  type ArticleOutlineItem,
} from '@/components/article-outline-card'
import type { PageModifier } from '../types'

const STATUS_PATH_REGEX = /\/status\/(\d+)/
const ARTICLE_PATH_REGEX = /\/(?:i\/articles|article)\/([^/?#]+)/
const OUTLINE_HOST_CLASS = 'loveforx-article-outline-host'
const OUTLINE_ID_PREFIX = 'loveforx-article-outline-'
const NAVIGATION_EVENT = 'loveforx:navigation'
const THEME_SYNC_EVENT = 'loveforx:theme-sync'
const ARTICLE_TITLE_SELECTOR = '[data-testid="twitter-article-title"]'
const LONGFORM_HEADER_ONE_SELECTOR = '[class*="longform-header-one"]'
const LONGFORM_HEADER_TWO_SELECTOR = '[class*="longform-header-two"]'
const LEGACY_HEADING_SELECTOR = 'h1, h2'
const OUTLINE_HEADING_SELECTOR = [
  ARTICLE_TITLE_SELECTOR,
  LONGFORM_HEADER_ONE_SELECTOR,
  LONGFORM_HEADER_TWO_SELECTOR,
  LEGACY_HEADING_SELECTOR,
].join(', ')
const HOST_MARGIN_BOTTOM = '16px'
const SYNC_DEBOUNCE_MS = 120
const HEADING_SCROLL_OFFSET = 80

const LIGHT_THEME_VARS: Record<string, string> = {
  '--background': 'oklch(1 0 0)',
  '--foreground': 'oklch(0.145 0 0)',
  '--card': 'oklch(1 0 0)',
  '--card-foreground': 'oklch(0.145 0 0)',
  '--muted': 'oklch(0.97 0 0)',
  '--muted-foreground': 'oklch(0.556 0 0)',
  '--accent': 'oklch(0.97 0 0)',
  '--accent-foreground': 'oklch(0.205 0 0)',
  '--border': 'oklch(0.922 0 0)',
  '--ring': 'oklch(0.708 0 0)',
  '--radius': '0.625rem',
  '--color-background': 'var(--background)',
  '--color-foreground': 'var(--foreground)',
  '--color-card': 'var(--card)',
  '--color-card-foreground': 'var(--card-foreground)',
  '--color-muted': 'var(--muted)',
  '--color-muted-foreground': 'var(--muted-foreground)',
  '--color-accent': 'var(--accent)',
  '--color-accent-foreground': 'var(--accent-foreground)',
  '--color-border': 'var(--border)',
  '--color-ring': 'var(--ring)',
  '--radius-sm': 'calc(var(--radius) - 4px)',
  '--radius-md': 'calc(var(--radius) - 2px)',
  '--radius-lg': 'var(--radius)',
  '--radius-xl': 'calc(var(--radius) + 4px)',
}

const DARK_THEME_VARS: Record<string, string> = {
  '--background': 'oklch(0.145 0 0)',
  '--foreground': 'oklch(0.985 0 0)',
  '--card': 'oklch(0.145 0 0)',
  '--card-foreground': 'oklch(0.985 0 0)',
  '--muted': 'oklch(0.269 0 0)',
  '--muted-foreground': 'oklch(0.708 0 0)',
  '--accent': 'oklch(0.269 0 0)',
  '--accent-foreground': 'oklch(0.985 0 0)',
  '--border': 'oklch(0.269 0 0)',
  '--ring': 'oklch(0.439 0 0)',
  '--radius': '0.625rem',
  '--color-background': 'var(--background)',
  '--color-foreground': 'var(--foreground)',
  '--color-card': 'var(--card)',
  '--color-card-foreground': 'var(--card-foreground)',
  '--color-muted': 'var(--muted)',
  '--color-muted-foreground': 'var(--muted-foreground)',
  '--color-accent': 'var(--accent)',
  '--color-accent-foreground': 'var(--accent-foreground)',
  '--color-border': 'var(--border)',
  '--color-ring': 'var(--ring)',
  '--radius-sm': 'calc(var(--radius) - 4px)',
  '--radius-md': 'calc(var(--radius) - 2px)',
  '--radius-lg': 'var(--radius)',
  '--radius-xl': 'calc(var(--radius) + 4px)',
}

let currentSidebar: HTMLElement | null = null
let outlineHost: HTMLDivElement | null = null
let outlineRoot: Root | null = null
let outlineObserver: MutationObserver | null = null
let themeObserver: MutationObserver | null = null
let restoreHistoryPatchedFns: (() => void) | null = null
let syncTimer: number | null = null
let lastSignature = ''

function extractTweetId(pathname = window.location.pathname): string | null {
  const statusMatch = pathname.match(STATUS_PATH_REGEX)
  if (statusMatch?.[1]) {
    return statusMatch[1]
  }

  const articleMatch = pathname.match(ARTICLE_PATH_REGEX)
  return articleMatch?.[1] ?? null
}

function parseRgbValue(color: string): [number, number, number] | null {
  const match = color.match(/\d+/g)
  if (!match || match.length < 3) return null

  return [
    Number.parseInt(match[0], 10),
    Number.parseInt(match[1], 10),
    Number.parseInt(match[2], 10),
  ]
}

function isDarkSidebar(sidebar: HTMLElement): boolean {
  const sidebarColor = getComputedStyle(sidebar).backgroundColor
  const rgb = parseRgbValue(sidebarColor)

  if (!rgb) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  const [r, g, b] = rgb
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return luminance < 0.5
}

function applyThemeVariables(host: HTMLDivElement, isDark: boolean) {
  const variables = isDark ? DARK_THEME_VARS : LIGHT_THEME_VARS
  Object.entries(variables).forEach(([name, value]) => {
    host.style.setProperty(name, value)
  })
}

function cleanupManagedHeadingTargets() {
  const managedTargets = document.querySelectorAll<HTMLElement>(
    '[data-loveforx-outline-managed="true"]',
  )

  managedTargets.forEach(target => {
    target.removeAttribute('id')
    target.style.scrollMarginTop = ''
    delete target.dataset.loveforxOutlineManaged
  })
}

function hasOutlineCandidate(tweet: HTMLElement): boolean {
  return Boolean(
    tweet.querySelector(OUTLINE_HEADING_SELECTOR) ||
      document.querySelector(ARTICLE_TITLE_SELECTOR),
  )
}

function getPrimaryTweet(tweetId: string): HTMLElement | null {
  const primaryColumn = document.querySelector<HTMLElement>(
    '[data-testid="primaryColumn"]',
  )

  if (!primaryColumn) return null

  const tweets = Array.from(
    primaryColumn.querySelectorAll<HTMLElement>('[data-testid="tweet"]'),
  )

  if (STATUS_PATH_REGEX.test(window.location.pathname)) {
    const linkedTweet = tweets.find(tweet => {
      const permalink = tweet.querySelector<HTMLAnchorElement>(
        `a[href*="/status/${tweetId}"]`,
      )

      return Boolean(permalink && hasOutlineCandidate(tweet))
    })

    if (linkedTweet) return linkedTweet
  }

  const headingTweet = tweets.find(tweet => hasOutlineCandidate(tweet))
  if (headingTweet) return headingTweet

  return tweets[0] ?? null
}

function getHeadingLevel(heading: HTMLElement): 1 | 2 | null {
  if (
    heading.matches(ARTICLE_TITLE_SELECTOR) ||
    heading.matches(LONGFORM_HEADER_ONE_SELECTOR) ||
    heading.tagName === 'H1'
  ) {
    return 1
  }

  if (
    heading.matches(LONGFORM_HEADER_TWO_SELECTOR) ||
    heading.tagName === 'H2'
  ) {
    return 2
  }

  return null
}

function getHeadingText(heading: HTMLElement): string {
  if (heading.matches(ARTICLE_TITLE_SELECTOR)) {
    return heading.textContent?.trim() ?? ''
  }

  const spanTexts = Array.from(
    heading.querySelectorAll<HTMLSpanElement>('span[data-text="true"]'),
  )
    .map(span => span.textContent ?? '')
    .join('')
    .trim()

  return spanTexts || heading.textContent?.trim() || ''
}

function getManagedHeadingId(
  heading: HTMLElement,
  tweetId: string,
  index: number,
): string {
  const existingId = heading.id.trim()
  const offsetKey =
    heading
      .getAttribute('data-offset-key')
      ?.trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-') ?? `${index}`
  const managedId = `${OUTLINE_ID_PREFIX}${tweetId}-${offsetKey}`

  if (!existingId || existingId.startsWith(OUTLINE_ID_PREFIX)) {
    heading.id = managedId
    heading.dataset.loveforxOutlineManaged = 'true'
    heading.style.scrollMarginTop = '96px'
    return managedId
  }

  heading.style.scrollMarginTop = '96px'
  return existingId
}

function getOutlineHeadings(tweet: HTMLElement): HTMLElement[] {
  const title =
    tweet.querySelector<HTMLElement>(ARTICLE_TITLE_SELECTOR) ??
    document.querySelector<HTMLElement>(ARTICLE_TITLE_SELECTOR)
  const headings = Array.from(
    tweet.querySelectorAll<HTMLElement>(
      [
        LONGFORM_HEADER_ONE_SELECTOR,
        LONGFORM_HEADER_TWO_SELECTOR,
        LEGACY_HEADING_SELECTOR,
      ].join(', '),
    ),
  )
  const result: HTMLElement[] = []
  const seenElements = new Set<HTMLElement>()
  const seenOffsets = new Set<string>()

  const pushHeading = (heading: HTMLElement | null) => {
    if (!heading || seenElements.has(heading)) return

    const offsetKey = heading.getAttribute('data-offset-key')?.trim()
    if (offsetKey && seenOffsets.has(offsetKey)) return

    seenElements.add(heading)
    if (offsetKey) {
      seenOffsets.add(offsetKey)
    }
    result.push(heading)
  }

  pushHeading(title)
  headings.forEach(pushHeading)

  return result
}

function collectOutlineItems(tweet: HTMLElement, tweetId: string): ArticleOutlineItem[] {
  return getOutlineHeadings(tweet)
    .map((heading, index) => {
      const level = getHeadingLevel(heading)
      const text = getHeadingText(heading)

      if (!level || !text) return null

      return {
        id: getManagedHeadingId(heading, tweetId, index),
        level,
        text,
      }
    })
    .filter((item): item is ArticleOutlineItem => Boolean(item))
}

function getOutlineSignature(tweetId: string, items: ArticleOutlineItem[]): string {
  return `${tweetId}:${items
    .map(item => `${item.level}:${item.id}:${item.text}`)
    .join('|')}`
}

function getComplementaryNode(sidebar: HTMLElement): HTMLElement | null {
  return sidebar.querySelector<HTMLElement>('[data-loveforx-id="complementary"]')
}

function ensureOutlineHost(sidebar: HTMLElement): HTMLDivElement {
  const complementaryNode = getComplementaryNode(sidebar)

  if (!complementaryNode) {
    throw new Error('Complementary sidebar node is missing')
  }
  const parent = complementaryNode.parentElement

  if (!parent) {
    throw new Error('Complementary sidebar parent node is missing')
  }


  if (!outlineHost || !outlineHost.isConnected) {
    outlineHost = document.createElement('div')
    outlineHost.className = OUTLINE_HOST_CLASS
    outlineHost.style.display = 'block'
    outlineHost.style.marginBottom = HOST_MARGIN_BOTTOM
  }

  if (
    outlineHost.parentElement !== parent ||
    outlineHost.previousElementSibling !== complementaryNode
  ) {
    complementaryNode.insertAdjacentElement('afterend', outlineHost)
  }

  return outlineHost
}

function ensureOutlineRoot(sidebar: HTMLElement): Root {
  const host = ensureOutlineHost(sidebar)
  applyThemeVariables(host, isDarkSidebar(sidebar))

  if (!host.shadowRoot) {
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = globalCss
    shadowRoot.appendChild(style)

    const mountNode = document.createElement('div')
    shadowRoot.appendChild(mountNode)

    outlineRoot = createRoot(mountNode)
    return outlineRoot
  }

  if (!outlineRoot) {
    const mountNode = host.shadowRoot.querySelector('div')
    if (!mountNode) {
      throw new Error('Article outline mount node is missing')
    }
    outlineRoot = createRoot(mountNode)
  }

  return outlineRoot
}

function clearOutline() {
  lastSignature = ''
  outlineRoot?.unmount()
  outlineRoot = null
  outlineHost?.remove()
  outlineHost = null
  cleanupManagedHeadingTargets()
}

function navigateToHeading(id: string) {
  const target = document.getElementById(id)
  if (!target) return

  const targetTop = target.getBoundingClientRect().top + window.scrollY
  const nextScrollTop = Math.max(targetTop - HEADING_SCROLL_OFFSET, 0)

  window.scrollTo({
    top: nextScrollTop,
    behavior: 'smooth',
  })

  window.history.replaceState(window.history.state, '', `#${id}`)
}

function syncOutline() {
  syncTimer = null

  const sidebar =
    currentSidebar?.isConnected
      ? currentSidebar
      : document.querySelector<HTMLElement>('[data-testid="sidebarColumn"]')

  if (!sidebar) {
    clearOutline()
    return
  }

  currentSidebar = sidebar

  const tweetId = extractTweetId()
  if (!tweetId) {
    clearOutline()
    return
  }

  const tweet = getPrimaryTweet(tweetId)
  if (!tweet) {
    clearOutline()
    return
  }

  cleanupManagedHeadingTargets()
  const items = collectOutlineItems(tweet, tweetId)

  if (items.length === 0 || !items.some(item => item.level === 1)) {
    clearOutline()
    return
  }

  const signature = getOutlineSignature(tweetId, items)
  let root: Root

  try {
    root = ensureOutlineRoot(sidebar)
  } catch {
    clearOutline()
    return
  }

  if (signature === lastSignature) {
    return
  }

  lastSignature = signature
  root.render(
    <ArticleOutlineCard items={items} onNavigate={navigateToHeading} />,
  )
}

function scheduleSync() {
  if (syncTimer !== null) return

  syncTimer = window.setTimeout(() => {
    syncOutline()
  }, SYNC_DEBOUNCE_MS)
}

function observePageChanges() {
  if (outlineObserver) return

  outlineObserver = new MutationObserver(() => {
    scheduleSync()
  })

  outlineObserver.observe(document.body ?? document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  })
}

function observeThemeChanges() {
  if (themeObserver) return

  themeObserver = new MutationObserver(() => {
    window.dispatchEvent(new Event(THEME_SYNC_EVENT))
  })

  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style'],
  })

  if (document.body) {
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
  }
}

function patchHistoryEvents() {
  if (restoreHistoryPatchedFns) return

  const originalPushState = window.history.pushState
  const originalReplaceState = window.history.replaceState

  const dispatch = () => {
    window.dispatchEvent(new Event(NAVIGATION_EVENT))
  }

  window.history.pushState = function pushState(...args) {
    const result = originalPushState.apply(this, args)
    dispatch()
    return result
  }

  window.history.replaceState = function replaceState(...args) {
    const result = originalReplaceState.apply(this, args)
    dispatch()
    return result
  }

  const handlePopState = () => dispatch()
  window.addEventListener('popstate', handlePopState)

  restoreHistoryPatchedFns = () => {
    window.history.pushState = originalPushState
    window.history.replaceState = originalReplaceState
    window.removeEventListener('popstate', handlePopState)
  }
}

function handleNavigationOrThemeChange() {
  scheduleSync()
}

export const articleOutline: PageModifier = {
  id: 'article-outline',
  name: '文章大纲',
  description: '在文章型推文的右侧边栏显示章节大纲并支持快速跳转',
  selector: {
    target: '[data-testid="sidebarColumn"]',
    container: 'body',
  },
  init: () => {
    patchHistoryEvents()
    observePageChanges()
    observeThemeChanges()
    window.addEventListener(NAVIGATION_EVENT, handleNavigationOrThemeChange)
    window.addEventListener(THEME_SYNC_EVENT, handleNavigationOrThemeChange)
    scheduleSync()
  },
  mount: element => {
    currentSidebar = element as HTMLElement
    scheduleSync()
  },
  destroy: () => {
    if (syncTimer !== null) {
      clearTimeout(syncTimer)
      syncTimer = null
    }

    outlineObserver?.disconnect()
    outlineObserver = null

    themeObserver?.disconnect()
    themeObserver = null

    window.removeEventListener(NAVIGATION_EVENT, handleNavigationOrThemeChange)
    window.removeEventListener(THEME_SYNC_EVENT, handleNavigationOrThemeChange)

    restoreHistoryPatchedFns?.()
    restoreHistoryPatchedFns = null

    currentSidebar = null
    clearOutline()
  },
}
