import { beforeAll, describe, expect, it } from 'vitest'
import {
  collectTweetImagePayload,
  collectTweetImageSnapshot,
  snapshotToLegacyPayload,
} from '@/lib/tweet-image/snapshot'

function mockVisibleLayout() {
  const rectList = [
    {
      width: 100,
      height: 20,
      top: 0,
      left: 0,
      right: 100,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    },
  ] as unknown as DOMRectList

  Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
    configurable: true,
    value() {
      const element = this as HTMLElement
      if (element.dataset.hidden === 'true') {
        return [] as unknown as DOMRectList
      }

      return rectList
    },
  })

  Object.defineProperty(HTMLElement.prototype, 'getBoundingClientRect', {
    configurable: true,
    value() {
      const element = this as HTMLElement
      const width = Number(element.dataset.rectWidth ?? 320)
      const height = Number(element.dataset.rectHeight ?? 180)

      return {
        width,
        height,
        top: 0,
        left: 0,
        right: width,
        bottom: height,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect
    },
  })
}

function mockImageDimensions(image: HTMLImageElement, width: number, height: number) {
  Object.defineProperty(image, 'naturalWidth', {
    configurable: true,
    value: width,
  })
  Object.defineProperty(image, 'naturalHeight', {
    configurable: true,
    value: height,
  })
}

beforeAll(() => {
  mockVisibleLayout()
})

describe('collectTweetImageSnapshot', () => {
  it('captures permalink, metrics, media, and retweet state from a visible tweet', () => {
    document.body.innerHTML = `
      <article data-testid="tweet">
        <div data-testid="socialContext">Alice reposted</div>
        <a href="/Jackywine/status/2036009018884587867">time</a>
        <div data-testid="User-Name">
          <span>Jacky Wine</span>
          <span>@Jackywine</span>
        </div>
        <div data-testid="tweetText">Hello<br />world</div>
        <button data-testid="reply"><span>42</span></button>
        <button data-testid="like"><span>468</span></button>
        <a href="/Jackywine/status/2036009018884587867/analytics">12.8K</a>
        <a href="/Jackywine/status/2036009018884587867/photo/1">
          <img id="photo" src="https://pbs.twimg.com/media/test.jpg" alt="photo" />
        </a>
      </article>
    `

    const image = document.querySelector('#photo') as HTMLImageElement
    mockImageDimensions(image, 1200, 675)

    const snapshot = collectTweetImageSnapshot(
      document.querySelector('[data-testid="tweet"]') as HTMLElement,
    )

    expect(snapshot?.tweetUrl).toBe(
      new URL('/Jackywine/status/2036009018884587867', window.location.origin).toString(),
    )
    expect(snapshot?.metrics.likes).toBe('468')
    expect(snapshot?.metrics.views).toBe('12.8K')
    expect(snapshot?.media).toHaveLength(1)
    expect(snapshot?.media[0]).toMatchObject({
      type: 'image',
      src: 'https://pbs.twimg.com/media/test.jpg',
    })
    expect(snapshot?.isRetweet).toBe(true)
    expect(snapshot?.body.lines).toEqual([
      [{ type: 'text', text: 'Hello' }],
      [{ type: 'text', text: 'world' }],
    ])
  })

  it('returns null when the permalink is missing', () => {
    document.body.innerHTML = `
      <article data-testid="tweet">
        <div data-testid="User-Name">
          <span>Jacky Wine</span>
          <span>@Jackywine</span>
        </div>
        <div data-testid="tweetText">No link yet</div>
      </article>
    `

    const snapshot = collectTweetImageSnapshot(
      document.querySelector('[data-testid="tweet"]') as HTMLElement,
    )

    expect(snapshot).toBeNull()
  })

  it('does not treat tweet body wording as retweet context', () => {
    document.body.innerHTML = `
      <article data-testid="tweet">
        <a href="/Jackywine/status/2036009018884587867">time</a>
        <div data-testid="User-Name">
          <span>Jacky Wine</span>
          <span>@Jackywine</span>
        </div>
        <div data-testid="tweetText">I reposted this idea yesterday and 写了“转发”这个词。</div>
      </article>
    `

    const snapshot = collectTweetImageSnapshot(
      document.querySelector('[data-testid="tweet"]') as HTMLElement,
    )

    expect(snapshot?.isRetweet).toBe(false)
  })
})

describe('legacy payload compatibility', () => {
  it('keeps missing metrics nullable in the snapshot and falls back to zero in the legacy payload', () => {
    document.body.innerHTML = `
      <article data-testid="tweet">
        <a href="/Jackywine/status/2036009018884587867">time</a>
        <div data-testid="User-Name">
          <span>Jacky Wine</span>
          <span>@Jackywine</span>
        </div>
        <div data-testid="tweetText">Original</div>
        <div data-testid="tweetText">Translated</div>
      </article>
    `

    const tweet = document.querySelector('[data-testid="tweet"]') as HTMLElement
    const snapshot = collectTweetImageSnapshot(tweet)
    const legacyPayload = collectTweetImagePayload(tweet)

    expect(snapshot?.metrics.replies).toBeNull()
    expect(snapshot?.metrics.likes).toBeNull()
    expect(snapshot?.translation?.lines).toEqual([[{ type: 'text', text: 'Translated' }]])
    expect(snapshotToLegacyPayload(snapshot!)).toEqual(legacyPayload)
    expect(legacyPayload?.stats).toEqual({
      replies: '0',
      likes: '0',
      quotes: '0',
      views: '0',
    })
  })
})
