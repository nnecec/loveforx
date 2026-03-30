import type { PageModifier } from '../types'

const LAYERS_SELECTOR = '#layers > div > div'
const GROK_DRAWER_SELECTOR = '[data-testid="GrokDrawer"]'
const INTERACTIVE_SELECTOR = 'button, a, [role="button"]'
const WRAPPER_ATTR = 'data-loveforx-scroll-to-top-wrapper'
const CLONE_ATTR = 'data-loveforx-scroll-to-top-clone'
const LABEL = '返回顶部'
const SYNC_DEBOUNCE_MS = 80
const WRAPPER_STYLE = [
  'position: absolute',
  'bottom: 0px',
  'width: 100%',
  'transition: transform 200ms ease-out',
  'transform: translateY(-67px)',
  'display: flex',
  'justify-content: end',
].join('; ')

interface MountedHostEntry {
  observer: MutationObserver
  wrapper: HTMLDivElement
  syncTimer: number | null
  templateSignature: string
}

const mountedHosts = new Map<HTMLElement, MountedHostEntry>()

function createArrowIcon(source: SVGElement | null) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')

  if (source) {
    const className = source.getAttribute('class')
    const style = source.getAttribute('style')
    const width = source.getAttribute('width')
    const height = source.getAttribute('height')

    if (className) svg.setAttribute('class', className)
    if (style) svg.setAttribute('style', style)
    if (width) svg.setAttribute('width', width)
    if (height) svg.setAttribute('height', height)
  }

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  line.setAttribute('d', 'M12 19V7')

  const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  arrow.setAttribute('d', 'm6 11 6-6 6 6')

  svg.append(line, arrow)

  return svg
}

function performScrollToTop() {
  const scroller =
    document.scrollingElement ?? document.documentElement ?? document.body

  scroller.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function replaceButtonIcon(root: HTMLElement) {
  const icon = root.querySelector<SVGElement>('svg')
  if (icon) {
    icon.replaceWith(createArrowIcon(icon))
    return
  }

  const fallbackLabel = root.querySelector<HTMLElement>('span, div')
  if (fallbackLabel) {
    fallbackLabel.textContent = '顶部'
  }
}

function cleanupClonedAttributes(root: HTMLElement) {
  root.removeAttribute('id')
  root.removeAttribute('data-testid')
  root.removeAttribute('aria-controls')
  root.removeAttribute('aria-expanded')
  root.removeAttribute('aria-haspopup')
  root.setAttribute(CLONE_ATTR, 'true')

  root.querySelectorAll<HTMLElement>('[id]').forEach(node => {
    node.removeAttribute('id')
  })

  root.querySelectorAll<HTMLElement>('[data-testid]').forEach(node => {
    node.removeAttribute('data-testid')
  })
}

function getInteractiveElement(root: HTMLElement) {
  if (root.matches(INTERACTIVE_SELECTOR)) {
    return root
  }

  return root.querySelector<HTMLElement>(INTERACTIVE_SELECTOR) ?? root
}

function bindScrollInteraction(target: HTMLElement) {
  target.setAttribute('aria-label', LABEL)
  target.setAttribute('title', LABEL)
  target.style.cursor = 'pointer'

  if (!target.matches('button')) {
    target.setAttribute('role', 'button')
    target.tabIndex = 0
  }

  if (target instanceof HTMLButtonElement) {
    target.type = 'button'
  }

  if (target instanceof HTMLAnchorElement) {
    target.removeAttribute('href')
    target.tabIndex = 0
  }

  target.addEventListener('click', event => {
    event.preventDefault()
    event.stopPropagation()
    performScrollToTop()
  })

  target.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return

    event.preventDefault()
    event.stopPropagation()
    performScrollToTop()
  })
}

function cloneGrokDrawer(template: HTMLElement) {
  const clone = template.cloneNode(true) as HTMLElement
  cleanupClonedAttributes(clone)
  bindScrollInteraction(getInteractiveElement(clone))
  replaceButtonIcon(clone)
  return clone
}

function getTemplateButton(host: HTMLElement) {
  return host.querySelector<HTMLElement>(
    `${GROK_DRAWER_SELECTOR}:not([${CLONE_ATTR}])`,
  )
}

function getTemplateSignature(template: HTMLElement) {
  return template.outerHTML
}

function syncClone(host: HTMLElement, entry: MountedHostEntry) {
  if (!host.isConnected) return

  const template = getTemplateButton(host)
  if (!template) {
    entry.wrapper.hidden = true
    entry.templateSignature = ''
    return
  }

  const signature = getTemplateSignature(template)
  if (
    entry.templateSignature === signature &&
    entry.wrapper.firstElementChild
  ) {
    entry.wrapper.hidden = false
    return
  }

  entry.wrapper.replaceChildren(cloneGrokDrawer(template))
  entry.wrapper.hidden = false
  entry.templateSignature = signature
}

function scheduleSync(host: HTMLElement, entry: MountedHostEntry) {
  if (entry.syncTimer !== null) return

  entry.syncTimer = window.setTimeout(() => {
    entry.syncTimer = null
    syncClone(host, entry)
  }, SYNC_DEBOUNCE_MS)
}

function createWrapper() {
  const wrapper = document.createElement('div')
  wrapper.setAttribute(WRAPPER_ATTR, 'true')
  wrapper.style.cssText = WRAPPER_STYLE
  wrapper.hidden = true
  return wrapper
}

export const scrollToTop: PageModifier = {
  id: 'scroll-to-top',
  name: '返回顶部',
  description: '在页面悬浮层新增一个与 Grok 按钮风格一致的返回顶部入口。',
  selector: {
    target: LAYERS_SELECTOR,
    container: '#layers',
  },
  mount: element => {
    const host = element as HTMLElement
    const existingEntry = mountedHosts.get(host)
    if (existingEntry?.wrapper.isConnected) {
      scheduleSync(host, existingEntry)
      return
    }

    const wrapper =
      host.querySelector<HTMLDivElement>(`[${WRAPPER_ATTR}]`) ?? createWrapper()

    if (!wrapper.isConnected) {
      host.appendChild(wrapper)
    }

    const entry: MountedHostEntry = {
      observer: new MutationObserver(() => {
        scheduleSync(host, entry)
      }),
      wrapper,
      syncTimer: null,
      templateSignature: '',
    }

    entry.observer.observe(host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-hidden'],
    })

    mountedHosts.set(host, entry)
    syncClone(host, entry)
  },
  destroy: () => {
    mountedHosts.forEach(entry => {
      entry.observer.disconnect()

      if (entry.syncTimer !== null) {
        clearTimeout(entry.syncTimer)
      }

      entry.wrapper.remove()
    })

    mountedHosts.clear()
  },
}
