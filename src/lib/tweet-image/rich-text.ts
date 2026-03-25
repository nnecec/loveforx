import type { RichInlineNode, RichTextSection } from './types'

function normalizeInlineWhitespace(value: string) {
  return value.replace(/\u00A0/g, ' ').replace(/[\t\r\n]+/g, ' ')
}

function normalizeInlineText(value: string) {
  return normalizeInlineWhitespace(value).replace(/ {2,}/g, ' ')
}

function appendText(line: RichInlineNode[], text: string) {
  if (!text) return

  const previous = line[line.length - 1]
  if (previous?.type === 'text') {
    previous.text += text
    return
  }

  line.push({ type: 'text', text })
}

function pushLine(lines: RichInlineNode[][]) {
  lines.push([])
}

function extractLinkText(element: HTMLElement) {
  return normalizeInlineText(element.textContent ?? '').trim()
}

function extractEmojiNode(element: HTMLImageElement): RichInlineNode | null {
  const src = element.currentSrc || element.src
  const alt = normalizeInlineText(
    element.getAttribute('alt') ?? element.getAttribute('aria-label') ?? '',
  ).trim()

  if (!src || !alt) return null
  if (alt.length > 8) return null

  return {
    type: 'emoji',
    alt,
    src,
  }
}

function walkNode(node: Node, lines: RichInlineNode[][]) {
  const currentLine = () => lines[lines.length - 1] ?? []

  if (node.nodeType === Node.TEXT_NODE) {
    const raw = normalizeInlineWhitespace(node.textContent ?? '')
    if (!raw) return

    if (!raw.trim()) {
      const line = currentLine()
      if (!line.length) return

      const last = line[line.length - 1]
      if (last?.type === 'text' && last.text.endsWith(' ')) return
      appendText(line, ' ')
      return
    }

    appendText(currentLine(), normalizeInlineText(raw))
    return
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return
  }

  const element = node as HTMLElement
  if (element.getAttribute('aria-hidden') === 'true') {
    return
  }

  const tagName = element.tagName.toUpperCase()

  if (tagName === 'BR') {
    pushLine(lines)
    return
  }

  if (tagName === 'A') {
    const href = element.getAttribute('href') ?? ''
    const text = extractLinkText(element)

    if (text) {
      currentLine().push({
        type: 'link',
        text,
        href,
      })
      return
    }
  }

  if (tagName === 'IMG') {
    const emojiNode = extractEmojiNode(element as HTMLImageElement)
    if (emojiNode) {
      currentLine().push(emojiNode)
    }
    return
  }

  Array.from(element.childNodes).forEach(child => {
    walkNode(child, lines)
  })
}

function normalizeLine(line: RichInlineNode[]) {
  const merged: RichInlineNode[] = []

  line.forEach(node => {
    if (node.type === 'text') {
      const previous = merged[merged.length - 1]
      if (previous?.type === 'text') {
        previous.text += node.text
        return
      }
    }

    merged.push(node)
  })

  const first = merged[0]
  if (first?.type === 'text') {
    first.text = first.text.replace(/^\s+/, '')
  }

  const last = merged[merged.length - 1]
  if (last?.type === 'text') {
    last.text = last.text.replace(/\s+$/, '')
  }

  return merged.filter(node => node.type !== 'text' || node.text.length > 0)
}

function normalizeLines(lines: RichInlineNode[][]) {
  const normalized = lines.map(normalizeLine)

  while (normalized.length > 0 && normalized[0].length === 0) {
    normalized.shift()
  }

  while (normalized.length > 0 && normalized[normalized.length - 1].length === 0) {
    normalized.pop()
  }

  return normalized.length > 0 ? normalized : [[]]
}

export function createPlainTextSection(text: string): RichTextSection {
  const normalized = text.replace(/\u00A0/g, ' ').trim()
  if (!normalized) {
    return { lines: [[]] }
  }

  return {
    lines: normalized.split(/\r?\n/).map(line => {
      const content = line.trim()
      return content ? [{ type: 'text', text: content }] : []
    }),
  }
}

export function extractRichTextSection(container: HTMLElement): RichTextSection {
  const lines: RichInlineNode[][] = [[]]

  Array.from(container.childNodes).forEach(node => {
    walkNode(node, lines)
  })

  return {
    lines: normalizeLines(lines),
  }
}

export function isRichTextSectionEmpty(section: RichTextSection | null | undefined) {
  if (!section) return true

  return section.lines.every(line =>
    line.every(node => node.type !== 'text' || node.text.trim().length === 0),
  )
}
