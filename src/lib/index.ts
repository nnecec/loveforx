/**
 * 时间格式化函数
 * @param dateString 日期字符串
 * @param isZh 是否为中文环境
 * @returns 格式化后的时间字符串
 */
export function formatTime(dateString: string, isZh: boolean): string {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (isZh) {
      if (seconds < 60) return '刚刚'
      if (minutes < 60) return `${minutes}分钟前`
      if (hours < 24) return `${hours}小时前`
      if (days < 7) return `${days}天前`
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
      })
    } else {
      if (seconds < 60) return 'just now'
      if (minutes < 60) return `${minutes}m ago`
      if (hours < 24) return `${hours}h ago`
      if (days < 7) return `${days}d ago`
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    }
  } catch {
    return dateString
  }
}

/**
 * 提取 HTML 标签内的文本内容
 * @param html HTML 字符串
 * @returns 纯文本内容
 */
export function extractTextFromHtml(html: string): string {
  if (!html) return ''

  // 如果没有标签，直接返回原文本
  if (!html.includes('<')) return html

  try {
    // 使用 DOMParser 来解析 HTML 并提取文本内容
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const textContent = doc.body.textContent || doc.body.innerText || ''
    return textContent.trim()
  } catch {
    // 如果解析失败，回退到移除所有 HTML 标签的方式
    return html.replace(/<[^>]*>/g, '').trim()
  }
}
