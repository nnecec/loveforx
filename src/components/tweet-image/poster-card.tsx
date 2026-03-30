import type { ReactNode } from 'react'

interface PosterCardProps {
  pageBackground: string
  cardBackground: string
  borderColor: string
  shadow: string
  header: ReactNode
  content: ReactNode
  footer: ReactNode
}

export function PosterCard({
  pageBackground,
  cardBackground,
  borderColor,
  shadow,
  header,
  content,
  footer,
}: PosterCardProps) {
  return (
    <article
      data-loveforx-tweet-image-card='true'
      data-testid='tweet-image-poster-card'
      data-loveforx-theme-family='poster'
      style={{
        width: 920,
        borderRadius: 40,
        overflow: 'hidden',
        background: pageBackground,
        padding: 40,
        fontFamily:
          '"SF Pro Display", "Segoe UI", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <div
        style={{
          position: 'relative',
          borderRadius: 34,
          border: `1px solid ${borderColor}`,
          background: cardBackground,
          boxShadow: shadow,
          padding: 34,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 34,
            background:
              'radial-gradient(circle at top right, rgba(255,255,255,0.22), transparent 34%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative' }}>
          {header}
          <section style={{ marginTop: 22 }}>{content}</section>
          {footer}
        </div>
      </div>
    </article>
  )
}
