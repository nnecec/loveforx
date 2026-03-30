import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TweetImageCard } from '@/components/tweet-image-card'
import { defaultTweetImageExportOptions } from '@/lib/tweet-image/options'
import type { TweetImageRenderModel } from '@/lib/tweet-image/types'

const baseModel: TweetImageRenderModel = {
  tweetId: '2036009018884587867',
  tweetUrl: 'https://x.com/Jackywine/status/2036009018884587867',
  displayName: 'Jacky Wine',
  authorHandle: '@Jackywine',
  avatarUrl: '',
  qrCodeDataUrl: '',
  original: {
    lines: [[{ type: 'text', text: 'Hello world from LoveForX' }]],
  },
  translation: null,
  media: [],
  stats: {
    replies: '42',
    likes: '468',
    quotes: '17',
    views: '12.8K',
  },
  options: defaultTweetImageExportOptions,
}

afterEach(() => {
  cleanup()
})

describe('TweetImageCard', () => {
  it('renders the native theme with icon footer and no QR or explanatory labels', () => {
    render(<TweetImageCard model={baseModel} />)

    expect(screen.getByTestId('tweet-image-native-card')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-footer-replies')).toHaveTextContent('42')
    expect(screen.getByTestId('tweet-image-footer-likes')).toHaveTextContent('468')
    expect(screen.getByTestId('tweet-image-footer-views')).toHaveTextContent('12.8K')
    expect(screen.getByTestId('tweet-image-footer-link')).toHaveTextContent(
      'x.com/Jackywine/status/2036009018884587867',
    )
    expect(screen.queryByAltText(/qr code/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/shared from x|source/i)).not.toBeInTheDocument()
  })

  it('hides the permalink row when showLink is disabled', () => {
    render(
      <TweetImageCard
        model={{
          ...baseModel,
          options: {
            ...baseModel.options,
            showLink: false,
          },
        }}
      />,
    )

    expect(screen.queryByTestId('tweet-image-footer-link')).not.toBeInTheDocument()
  })

  it('hides footer metrics when showMetrics is disabled', () => {
    render(
      <TweetImageCard
        model={{
          ...baseModel,
          options: {
            ...baseModel.options,
            showMetrics: false,
          },
        }}
      />,
    )

    expect(screen.queryByTestId('tweet-image-footer-replies')).not.toBeInTheDocument()
    expect(screen.queryByTestId('tweet-image-footer-likes')).not.toBeInTheDocument()
    expect(screen.queryByTestId('tweet-image-footer-views')).not.toBeInTheDocument()
  })

  it('routes poster themes through the poster renderer', () => {
    render(
      <TweetImageCard
        model={{
          ...baseModel,
          options: {
            ...baseModel.options,
            themeFamily: 'poster',
            themePresetId: 'poster-editorial',
            cardStyle: 'skeuomorphic',
            backgroundEnabled: true,
            backgroundMode: 'preset',
          },
        }}
      />,
    )

    expect(screen.getByTestId('tweet-image-poster-card')).toBeInTheDocument()
  })
})
