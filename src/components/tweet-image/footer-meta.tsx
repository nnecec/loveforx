import { Eye, Heart, MessageCircle } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { TweetImageStats } from '@/lib/tweet-image/types'

interface FooterMetaProps {
  stats: TweetImageStats
  showMetrics: boolean
  showLink: boolean
  tweetUrl: string
  mutedColor: string
  linkColor: string
  dividerColor: string
  linkBackground?: string
  linkVariant?: 'plain' | 'pill'
}

interface MetricSpec {
  id: 'replies' | 'likes' | 'views'
  icon: typeof MessageCircle
}

const metricSpecs: MetricSpec[] = [
  { id: 'replies', icon: MessageCircle },
  { id: 'likes', icon: Heart },
  { id: 'views', icon: Eye },
]

function formatCompactTweetUrl(tweetUrl: string) {
  try {
    const url = new URL(tweetUrl)
    const host = url.hostname.replace(/^www\./, '').replace(/^twitter\.com$/i, 'x.com')
    return `${host}${url.pathname}`
  } catch {
    return tweetUrl.replace(/^https?:\/\//, '')
  }
}

function iconStyle(color: string): CSSProperties {
  return {
    width: 16,
    height: 16,
    color,
    flex: '0 0 auto',
  }
}

export function FooterMeta({
  stats,
  showMetrics,
  showLink,
  tweetUrl,
  mutedColor,
  linkColor,
  dividerColor,
  linkBackground = 'transparent',
  linkVariant = 'plain',
}: FooterMetaProps) {
  const compactUrl = showLink ? formatCompactTweetUrl(tweetUrl) : null

  if (!showMetrics && !compactUrl) {
    return null
  }

  return (
    <div
      data-testid='tweet-image-footer'
      style={{
        display: 'grid',
        gap: 12,
        paddingTop: 18,
        borderTop: `1px solid ${dividerColor}`,
      }}
    >
      {showMetrics ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}
        >
          {metricSpecs.map(spec => {
            const Icon = spec.icon
            return (
              <div
                key={spec.id}
                data-testid={`tweet-image-footer-${spec.id}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  color: mutedColor,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <Icon style={iconStyle(mutedColor)} />
                <span>{stats[spec.id]}</span>
              </div>
            )
          })}
        </div>
      ) : null}

      {compactUrl ? (
        <div
          data-testid='tweet-image-footer-link'
          style={{
            color: linkColor,
            fontSize: 13,
            fontWeight: linkVariant === 'pill' ? 600 : 500,
            lineHeight: 1.4,
            width: 'fit-content',
            maxWidth: '100%',
            padding: linkVariant === 'pill' ? '9px 14px' : undefined,
            borderRadius: linkVariant === 'pill' ? 999 : undefined,
            background: linkVariant === 'pill' ? linkBackground : undefined,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {compactUrl}
        </div>
      ) : null}
    </div>
  )
}
