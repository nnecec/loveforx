import { TweetImageCard } from '@/components/tweet-image-card'
import { normalizeTweetImageExportOptions } from '@/lib/tweet-image/options'
import type {
  TweetImageExportOptions,
  TweetImageRenderModel,
} from '@/lib/tweet-image/types'

function createPreviewSvg(label: string, startColor: string, endColor: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${startColor}" />
          <stop offset="100%" stop-color="${endColor}" />
        </linearGradient>
      </defs>
      <rect width="1200" height="675" rx="40" fill="url(#g)" />
      <circle cx="180" cy="150" r="80" fill="rgba(255,255,255,0.14)" />
      <circle cx="1010" cy="520" r="120" fill="rgba(255,255,255,0.1)" />
      <text x="84" y="590" font-family="Georgia, serif" font-size="84" font-weight="700" fill="white">${label}</text>
    </svg>
  `)}`
}

const previewBaseModel: Omit<TweetImageRenderModel, 'options'> = {
  tweetId: '2036009018884587867',
  tweetUrl: 'https://x.com/Jackywine/status/2036009018884587867',
  displayName: 'Jacky Wine',
  authorHandle: '@Jackywine',
  avatarUrl:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="%230f172a"/><circle cx="48" cy="36" r="18" fill="%23f8fafc"/><path d="M20 82c6-16 18-24 28-24s22 8 28 24" fill="%23f8fafc"/></svg>',
  qrCodeDataUrl: '',
  original: {
    lines: [
      [{ type: 'text', text: '很多人问我，推文生图最该优先保留什么？' }],
      [],
      [
        {
          type: 'text',
          text: '答案不是更花的视觉，而是把用户当前已经看到的内容稳定带走：换行、链接、译文、图片、视频封面。',
        },
      ],
      [
        { type: 'text', text: '完整方案见 ' },
        {
          type: 'link',
          text: 'loveforx.design/snapshot',
          href: 'https://loveforx.design/snapshot',
        },
      ],
    ],
  },
  translation: {
    lines: [
      [{ type: 'text', text: '如果页面上已经显示译文，导图里也应该一起带上。' }],
      [{ type: 'text', text: '这比事后再去抓详情页文本更可靠。' }],
    ],
  },
  media: [
    {
      type: 'image',
      src: createPreviewSvg('Visible Translation', '#2b6cb0', '#0f172a'),
      alt: 'Visible Translation',
      aspectRatio: 1200 / 675,
    },
    {
      type: 'video',
      poster: createPreviewSvg('Video Poster', '#f97316', '#7c2d12'),
      badge: 'VIDEO',
      aspectRatio: 1200 / 675,
    },
  ],
  stats: {
    views: '12.8K',
    likes: '468',
    replies: '42',
    quotes: '17',
  },
}

export function TweetImageSettingsPreview({
  options,
}: {
  options: TweetImageExportOptions
}) {
  const normalizedOptions = normalizeTweetImageExportOptions(options)

  return (
    <div
      data-testid='tweet-image-settings-preview'
      className='rounded-xl border bg-card p-3 shadow-sm'
    >
      <div className='overflow-hidden rounded-lg border bg-muted/30 p-2 sm:p-3'>
        <div className='relative flex h-[22rem] w-full justify-center overflow-hidden sm:h-[26rem] xl:h-[31rem]'>
          <div className='w-[920px] origin-top scale-[0.42] sm:scale-[0.5] xl:scale-[0.58]'>
            <TweetImageCard
              model={{
                ...previewBaseModel,
                options: normalizedOptions,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
