import type {
  RichTextSection,
  TweetImageMediaItem,
  TweetImageExportOptions,
  TweetImagePayload,
  TweetImageRenderModel,
  TweetImageSnapshot,
} from './types'
import { collectTweetImagePayload } from './snapshot'
import { buildTweetImageRenderModel as buildSharedTweetImageRenderModel } from './render-model'

async function toDataUrl(url: string) {
  if (!url) return ''

  try {
    const response = await fetch(url)
    if (!response.ok) return url
    const blob = await response.blob()

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(reader.error)
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : url)
      reader.readAsDataURL(blob)
    })
  } catch {
    return url
  }
}

async function createQrCodeDataUrl(tweetUrl: string) {
  const { toDataURL } = await import('qrcode')

  return await toDataURL(tweetUrl, {
    margin: 1,
    width: 156,
    color: {
      dark: '#111827',
      light: '#0000',
    },
  })
}

async function inlineRichTextSection(section: RichTextSection): Promise<RichTextSection> {
  return {
    lines: await Promise.all(
      section.lines.map(async line =>
        await Promise.all(
          line.map(async node => {
            if (node.type !== 'emoji') {
              return node
            }

            return {
              ...node,
              src: await toDataUrl(node.src),
            }
          }),
        ),
      ),
    ),
  }
}

async function inlineMediaItem(item: TweetImageMediaItem): Promise<TweetImageMediaItem> {
  if (item.type === 'image') {
    return {
      ...item,
      src: await toDataUrl(item.src),
    }
  }

  return {
    ...item,
    poster: await toDataUrl(item.poster),
  }
}

function payloadToSnapshot(payload: TweetImagePayload): TweetImageSnapshot {
  return {
    tweetId: payload.tweetId,
    tweetUrl: payload.tweetUrl,
    displayName: payload.displayName,
    authorHandle: payload.authorHandle,
    avatarUrl: payload.avatarUrl,
    isRetweet: false,
    body: payload.original,
    translation: payload.translation,
    media: payload.media,
    metrics: {
      replies: payload.stats.replies,
      likes: payload.stats.likes,
      quotes: payload.stats.quotes,
      views: payload.stats.views,
    },
    contentSignature: payload.contentSignature,
  }
}

export async function buildTweetImageRenderModel(
  payload: TweetImagePayload,
  options: TweetImageExportOptions,
): Promise<TweetImageRenderModel> {
  const sharedModel = buildSharedTweetImageRenderModel(payloadToSnapshot(payload), options)
  const [
    avatarUrl,
    qrCodeDataUrl,
    original,
    translation,
    media,
    backgroundImageUrl,
  ] = await Promise.all([
    toDataUrl(sharedModel.avatarUrl),
    createQrCodeDataUrl(sharedModel.tweetUrl),
    inlineRichTextSection(sharedModel.body),
    sharedModel.translation ? inlineRichTextSection(sharedModel.translation) : Promise.resolve(null),
    Promise.all(sharedModel.media.map(item => inlineMediaItem(item))),
    sharedModel.options.backgroundMode === 'custom-url'
      ? toDataUrl(sharedModel.options.backgroundImageUrl)
      : Promise.resolve(sharedModel.options.backgroundImageUrl),
  ])

  return {
    tweetId: sharedModel.tweetId,
    tweetUrl: sharedModel.tweetUrl,
    displayName: sharedModel.displayName,
    authorHandle: sharedModel.authorHandle,
    avatarUrl,
    qrCodeDataUrl,
    original,
    translation,
    media,
    stats: {
      replies: sharedModel.footer.metrics.replies ?? '0',
      likes: sharedModel.footer.metrics.likes ?? '0',
      quotes: sharedModel.footer.metrics.quotes ?? '0',
      views: sharedModel.footer.metrics.views ?? '0',
    },
    options: {
      ...sharedModel.options,
      backgroundImageUrl,
    },
  }
}

export { collectTweetImagePayload }
