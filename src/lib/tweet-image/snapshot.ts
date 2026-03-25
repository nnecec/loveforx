import type {
  TweetImagePayload,
  TweetImageSnapshot,
  TweetImageSnapshotMetrics,
  TweetImageStats,
} from './types'
import {
  createPlainTextSection,
  extractRichTextSection,
  isRichTextSectionEmpty,
} from './rich-text'
import { extractTweetMedia, tweetMediaInternal } from './media'

const STATUS_URL_REGEX = /\/status\/(\d+)/

function normalizeText(value: string | null | undefined) {
  return (value ?? '').replace(/\s+/g, ' ').trim()
}

function extractTweetIdFromUrl(tweetUrl: string) {
  return tweetUrl.match(STATUS_URL_REGEX)?.[1] ?? crypto.randomUUID()
}

function belongsToTweet(element: Element, tweet: HTMLElement) {
  return element.closest('[data-testid="tweet"]') === tweet
}

function hasTextContent(element: HTMLElement) {
  return normalizeText(element.innerText || element.textContent).length > 0
}

function findPermalink(tweet: HTMLElement) {
  const links = Array.from(tweet.querySelectorAll<HTMLAnchorElement>('a[href*="/status/"]'))

  return (
    links.find(link =>
      STATUS_URL_REGEX.test(link.getAttribute('href') ?? link.href),
    ) ?? null
  )
}

function isRetweetContext(element: HTMLElement) {
  const text = normalizeText(element.textContent)
  return /retweeted|reposted|reposted by|转推|转发/i.test(text)
}

function detectRetweet(tweet: HTMLElement) {
  const socialContext = tweet.querySelector<HTMLElement>('[data-testid="socialContext"]')
  if (socialContext && isRetweetContext(socialContext)) {
    return true
  }

  const labelledContexts = Array.from(
    tweet.querySelectorAll<HTMLElement>('[aria-label], [data-testid*="social"]'),
  )

  return labelledContexts.some(
    element => belongsToTweet(element, tweet) && isRetweetContext(element),
  )
}

function extractAuthorInfo(tweet: HTMLElement, fallbackUrl: string) {
  const userName = tweet.querySelector<HTMLElement>('[data-testid="User-Name"]')
  const spans = Array.from(userName?.querySelectorAll('span') ?? [])
    .map(span => normalizeText(span.textContent))
    .filter(Boolean)
  const authorHandle =
    spans.find(text => text.startsWith('@')) ??
    `@${new URL(fallbackUrl).pathname.split('/').filter(Boolean)[0] ?? 'unknown'}`
  const displayName =
    spans.find(text => !text.startsWith('@') && text !== '·') ??
    authorHandle.replace(/^@/, '')
  const avatar =
    tweet.querySelector<HTMLImageElement>('img[src*="profile_images"]') ??
    tweet.querySelector<HTMLImageElement>('img')

  return {
    displayName,
    authorHandle,
    avatarUrl: avatar?.currentSrc || avatar?.src || '',
  }
}

function extractMetricFromAction(tweet: HTMLElement, selectors: string[]) {
  for (const selector of selectors) {
    const target = tweet.querySelector<HTMLElement>(selector)
    if (!target) continue

    const visibleText = normalizeText(target.textContent)
    if (visibleText) return visibleText

    const ariaLabel = normalizeText(target.getAttribute('aria-label'))
    if (ariaLabel) {
      const match = ariaLabel.match(/([\d.,KM万亿]+)/i)
      if (match?.[1]) {
        return match[1]
      }
    }
  }

  return null
}

function extractSnapshotMetrics(tweet: HTMLElement): TweetImageSnapshotMetrics {
  return {
    replies: extractMetricFromAction(tweet, [
      '[data-testid="reply"]',
      'button[data-testid="reply"]',
      'a[href$="/with_replies"]',
    ]),
    likes: extractMetricFromAction(tweet, [
      '[data-testid="like"]',
      'button[data-testid="like"]',
      'a[href$="/likes"]',
    ]),
    quotes: extractMetricFromAction(tweet, [
      '[data-testid="retweet"]',
      'button[data-testid="retweet"]',
      'a[href*="/retweets/with_comments"]',
    ]),
    views: extractMetricFromAction(tweet, [
      '[data-testid="analytics"]',
      'a[href$="/analytics"]',
      '[aria-label*="View"]',
      '[aria-label*="view"]',
      '[aria-label*="查看"]',
    ]),
  }
}

function toLegacyStats(metrics: TweetImageSnapshotMetrics): TweetImageStats {
  return {
    replies: metrics.replies ?? '0',
    likes: metrics.likes ?? '0',
    quotes: metrics.quotes ?? '0',
    views: metrics.views ?? '0',
  }
}

function dedupeTopLevelTextBlocks(blocks: HTMLElement[]) {
  return blocks.filter(
    block => !blocks.some(other => other !== block && other.contains(block)),
  )
}

function getTextBlocks(tweet: HTMLElement) {
  const explicitBlocks = Array.from(
    tweet.querySelectorAll<HTMLElement>('[data-testid="tweetText"]'),
  ).filter(
    block =>
      belongsToTweet(block, tweet) &&
      tweetMediaInternal.isVisible(block) &&
      hasTextContent(block),
  )

  if (explicitBlocks.length > 0) {
    return explicitBlocks
  }

  const fallbackBlocks = Array.from(tweet.querySelectorAll<HTMLElement>('[lang]')).filter(
    block =>
      belongsToTweet(block, tweet) &&
      tweetMediaInternal.isVisible(block) &&
      hasTextContent(block) &&
      !block.closest('[data-testid="tweetText"]'),
  )

  return dedupeTopLevelTextBlocks(fallbackBlocks)
}

function buildFallbackSection(tweet: HTMLElement) {
  const text =
    tweet.querySelector<HTMLElement>('[data-testid="tweetText"]')?.innerText ??
    tweet.querySelector<HTMLElement>('[lang]')?.innerText ??
    ''

  return createPlainTextSection(text)
}

function buildSnapshotContentSignature(
  snapshot: Omit<TweetImageSnapshot, 'contentSignature'>,
) {
  return JSON.stringify({
    tweetId: snapshot.tweetId,
    isRetweet: snapshot.isRetweet,
    body: snapshot.body,
    translation: snapshot.translation,
    media: snapshot.media.map(item =>
      item.type === 'image'
        ? {
            type: item.type,
            src: item.src,
          }
        : {
            type: item.type,
            poster: item.poster,
            badge: item.badge,
          },
    ),
    metrics: snapshot.metrics,
  })
}

export function collectTweetImageSnapshot(tweet: HTMLElement): TweetImageSnapshot | null {
  const permalink = findPermalink(tweet)
  if (!permalink?.href) return null

  const tweetUrl = new URL(permalink.href, window.location.origin).toString()
  const tweetId = extractTweetIdFromUrl(tweetUrl)
  const { displayName, authorHandle, avatarUrl } = extractAuthorInfo(tweet, tweetUrl)
  const textBlocks = getTextBlocks(tweet)
  const body = textBlocks[0] ? extractRichTextSection(textBlocks[0]) : buildFallbackSection(tweet)
  const translationCandidate = textBlocks[1] ? extractRichTextSection(textBlocks[1]) : null
  const translation =
    translationCandidate &&
    !isRichTextSectionEmpty(translationCandidate) &&
    JSON.stringify(translationCandidate) !== JSON.stringify(body)
      ? translationCandidate
      : null
  const media = extractTweetMedia(tweet)
  const metrics = extractSnapshotMetrics(tweet)
  const snapshotWithoutSignature = {
    tweetId,
    tweetUrl,
    displayName,
    authorHandle,
    avatarUrl,
    isRetweet: detectRetweet(tweet),
    metrics,
    body: isRichTextSectionEmpty(body) ? buildFallbackSection(tweet) : body,
    translation,
    media,
  }

  return {
    ...snapshotWithoutSignature,
    contentSignature: buildSnapshotContentSignature(snapshotWithoutSignature),
  }
}

export function snapshotToLegacyPayload(
  snapshot: TweetImageSnapshot,
): TweetImagePayload {
  return {
    tweetId: snapshot.tweetId,
    tweetUrl: snapshot.tweetUrl,
    displayName: snapshot.displayName,
    authorHandle: snapshot.authorHandle,
    avatarUrl: snapshot.avatarUrl,
    stats: toLegacyStats(snapshot.metrics),
    original: snapshot.body,
    translation: snapshot.translation,
    media: snapshot.media,
    contentSignature: snapshot.contentSignature,
  }
}

export function collectTweetImagePayload(tweet: HTMLElement): TweetImagePayload | null {
  const snapshot = collectTweetImageSnapshot(tweet)
  if (!snapshot) return null

  return {
    ...snapshotToLegacyPayload(snapshot),
  }
}
