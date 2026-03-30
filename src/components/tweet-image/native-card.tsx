import type { ReactNode } from 'react'

interface NativeCardProps {
  pageBackground: string
  cardBackground: string
  borderColor: string
  shadow: string
  header: ReactNode
  content: ReactNode
  footer: ReactNode
}

export function NativeCard({
  pageBackground,
  cardBackground,
  borderColor,
  shadow,
  header,
  content,
  footer,
}: NativeCardProps) {
  return (
    <article
      data-loveforx-tweet-image-card='true'
      data-testid='tweet-image-native-card'
      data-loveforx-theme-family='native'
      style={{
        width: 920,
        borderRadius: 34,
        overflow: 'hidden',
        background: pageBackground,
        padding: 36,
        fontFamily:
          '"SF Pro Display", "Segoe UI", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <div
        style={{
          borderRadius: 28,
          border: `1px solid ${borderColor}`,
          background: cardBackground,
          boxShadow: shadow,
          padding: 32,
        }}
      >
        {header}
        <section style={{ marginTop: 20 }}>{content}</section>
        {footer}
      </div>
    </article>
  )
}
