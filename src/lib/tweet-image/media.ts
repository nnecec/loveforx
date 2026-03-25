import type { TweetImageMediaBadge, TweetImageMediaItem } from './types'

function belongsToTweet(element: Element, tweet: HTMLElement) {
  return element.closest('[data-testid="tweet"]') === tweet
}

function isVisible(element: HTMLElement) {
  const style = window.getComputedStyle(element)
  if (style.display === 'none' || style.visibility === 'hidden') {
    return false
  }

  return Array.from(element.getClientRects()).some(rect => rect.width > 0 && rect.height > 0)
}

function getAspectRatio(element: HTMLElement | HTMLImageElement | HTMLVideoElement) {
  if ('naturalWidth' in element && element.naturalWidth > 0 && element.naturalHeight > 0) {
    return element.naturalWidth / element.naturalHeight
  }

  if ('videoWidth' in element && element.videoWidth > 0 && element.videoHeight > 0) {
    return element.videoWidth / element.videoHeight
  }

  const rect = element.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    return rect.width / rect.height
  }

  return null
}

function isLikelyMediaImage(image: HTMLImageElement) {
  if (
    image.closest('[data-testid="tweetText"]') ||
    image.closest('[data-testid="User-Name"]') ||
    image.closest('[data-testid="Tweet-User-Avatar"]')
  ) {
    return false
  }

  const src = image.currentSrc || image.src
  if (!src || /profile_images|emoji|abs-0\.svg/i.test(src)) {
    return false
  }

  if (image.naturalWidth >= 120 && image.naturalHeight >= 120) {
    return true
  }

  const rect = image.getBoundingClientRect()
  return rect.width >= 80 && rect.height >= 80
}

function pushUniqueMedia(
  items: TweetImageMediaItem[],
  seen: Set<string>,
  key: string,
  item: TweetImageMediaItem,
) {
  if (seen.has(key)) return
  seen.add(key)
  items.push(item)
}

function detectVideoBadge(element: HTMLElement): TweetImageMediaBadge {
  const text = `${element.getAttribute('aria-label') ?? ''} ${element.textContent ?? ''}`
  return /\bgif\b/i.test(text) ? 'GIF' : 'VIDEO'
}

export function extractTweetMedia(tweet: HTMLElement): TweetImageMediaItem[] {
  const items: TweetImageMediaItem[] = []
  const seen = new Set<string>()

  Array.from(tweet.querySelectorAll<HTMLAnchorElement>('a[href*="/photo/"]'))
    .filter(anchor => belongsToTweet(anchor, tweet) && isVisible(anchor))
    .forEach(anchor => {
      const image = anchor.querySelector<HTMLImageElement>('img[src]')
      if (!image || !isLikelyMediaImage(image)) return

      const src = image.currentSrc || image.src
      pushUniqueMedia(items, seen, `image:${src}`, {
        type: 'image',
        src,
        alt: image.alt ?? '',
        aspectRatio: getAspectRatio(image),
      })
    })

  Array.from(tweet.querySelectorAll<HTMLElement>('[data-testid="videoPlayer"]'))
    .filter(player => belongsToTweet(player, tweet) && isVisible(player))
    .forEach(player => {
      const video = player.querySelector<HTMLVideoElement>('video[poster]')
      const posterImage = player.querySelector<HTMLImageElement>('img[src]')
      const poster = video?.poster || posterImage?.currentSrc || posterImage?.src || ''
      if (!poster) return

      pushUniqueMedia(items, seen, `video:${poster}`, {
        type: 'video',
        poster,
        badge: detectVideoBadge(player),
        aspectRatio:
          (video ? getAspectRatio(video) : null) ??
          (posterImage ? getAspectRatio(posterImage) : null) ??
          getAspectRatio(player),
      })
    })

  if (items.length > 0) {
    return items
  }

  Array.from(tweet.querySelectorAll<HTMLImageElement>('img[src]'))
    .filter(image => belongsToTweet(image, tweet) && isVisible(image) && isLikelyMediaImage(image))
    .forEach(image => {
      const src = image.currentSrc || image.src
      pushUniqueMedia(items, seen, `image:${src}`, {
        type: 'image',
        src,
        alt: image.alt ?? '',
        aspectRatio: getAspectRatio(image),
      })
    })

  return items
}

export const tweetMediaInternal = {
  belongsToTweet,
  detectVideoBadge,
  getAspectRatio,
  isLikelyMediaImage,
  isVisible,
}
