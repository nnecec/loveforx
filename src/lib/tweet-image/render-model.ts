import type {
  TweetImageExportOptions,
  TweetImageSnapshot,
  TweetImageSnapshotMetrics,
} from './types'
import { normalizeTweetImageExportOptions } from './options'
import { resolveTweetImageTheme, type ResolvedTweetImageTheme } from './theme-resolver'

export interface TweetImageFooterModel {
  permalink: string | null
  metrics: TweetImageSnapshotMetrics
}

export interface SharedTweetImageRenderModel {
  tweetId: string
  tweetUrl: string
  displayName: string
  authorHandle: string
  avatarUrl: string
  isRetweet: boolean
  body: TweetImageSnapshot['body']
  translation: TweetImageSnapshot['translation']
  media: TweetImageSnapshot['media']
  footer: TweetImageFooterModel
  options: TweetImageExportOptions
  theme: ResolvedTweetImageTheme
}

function formatCompactTweetUrl(tweetUrl: string) {
  try {
    const url = new URL(tweetUrl)
    const host = url.hostname.replace(/^www\./, '')
    return `${host}${url.pathname}`
  } catch {
    return tweetUrl.replace(/^https?:\/\//, '')
  }
}

export function buildTweetImageRenderModel(
  snapshot: TweetImageSnapshot,
  options: TweetImageExportOptions | Partial<TweetImageExportOptions> | Record<string, unknown>,
): SharedTweetImageRenderModel {
  const normalizedOptions = normalizeTweetImageExportOptions(options)
  const theme = resolveTweetImageTheme(normalizedOptions)

  return {
    tweetId: snapshot.tweetId,
    tweetUrl: snapshot.tweetUrl,
    displayName: snapshot.displayName,
    authorHandle: snapshot.authorHandle,
    avatarUrl: snapshot.avatarUrl,
    isRetweet: snapshot.isRetweet,
    body: snapshot.body,
    translation: snapshot.translation,
    media: snapshot.media,
    footer: {
      permalink: theme.showLink ? formatCompactTweetUrl(snapshot.tweetUrl) : null,
      metrics: theme.showMetrics
        ? snapshot.metrics
        : {
            replies: null,
            likes: null,
            quotes: null,
            views: null,
          },
    },
    options: normalizedOptions,
    theme,
  }
}
