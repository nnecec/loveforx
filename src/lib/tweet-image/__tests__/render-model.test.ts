import { describe, expect, it } from 'vitest'
import type { ModifierConfig } from '@/lib/modifiers'
import {
  buildTweetImageCacheKey,
  getTweetImageExportOptions,
  normalizeTweetImageExportOptions,
} from '@/lib/tweet-image/options'
import { buildTweetImageRenderModel } from '@/lib/tweet-image/render-model'
import type { TweetImageSnapshot } from '@/lib/tweet-image/types'

const snapshotFixture: TweetImageSnapshot = {
  tweetId: '2036009018884587867',
  tweetUrl: 'https://x.com/Jackywine/status/2036009018884587867',
  displayName: 'Jacky Wine',
  authorHandle: '@Jackywine',
  avatarUrl: 'https://pbs.twimg.com/profile_images/test.jpg',
  isRetweet: false,
  body: {
    lines: [[{ type: 'text', text: 'Hello world' }]],
  },
  translation: null,
  media: [],
  metrics: {
    replies: '42',
    likes: '468',
    quotes: '17',
    views: '12.8K',
  },
  contentSignature: 'sig',
}

describe('normalizeTweetImageExportOptions', () => {
  it('defaults link and metrics visibility to enabled', () => {
    const result = normalizeTweetImageExportOptions({})

    expect(result.showLink).toBe(true)
    expect(result.showMetrics).toBe(true)
    expect(result.themePresetId).toBe('x-native')
    expect(result.themeFamily).toBe('native')
  })

  it('derives the new preset model from legacy card styles when needed', () => {
    const result = normalizeTweetImageExportOptions({
      cardStyle: 'liquid-glass',
    })

    expect(result.themePresetId).toBe('light-glass')
    expect(result.themeFamily).toBe('poster')
    expect(result.showLink).toBe(true)
    expect(result.showMetrics).toBe(true)
  })

  it('keeps explicit preset fields while preserving legacy compatibility fields', () => {
    const result = normalizeTweetImageExportOptions({
      themeFamily: 'poster',
      themePresetId: 'poster-editorial',
      backgroundEnabled: false,
      showLink: false,
      showMetrics: false,
      canvasMode: 'portrait',
      textSize: 'large',
      cornerStyle: 'compact',
    })

    expect(result.themePresetId).toBe('poster-editorial')
    expect(result.themeFamily).toBe('poster')
    expect(result.cardStyle).toBe('skeuomorphic')
    expect(result.markdownTheme).toBe('sunset')
    expect(result.backgroundMode).toBe('preset')
    expect(result.backgroundEnabled).toBe(true)
    expect(result.showLink).toBe(false)
    expect(result.showMetrics).toBe(false)
    expect(result.canvasMode).toBe('portrait')
    expect(result.textSize).toBe('large')
    expect(result.cornerStyle).toBe('compact')
  })

  it('forces theme family to stay consistent with the normalized preset', () => {
    const result = normalizeTweetImageExportOptions({
      themeFamily: 'poster',
      themePresetId: 'x-native',
    })

    expect(result.themePresetId).toBe('x-native')
    expect(result.themeFamily).toBe('native')
  })
})

describe('getTweetImageExportOptions', () => {
  it('normalizes modifier options from storage into the new model', () => {
    const modifier = {
      id: 'tweet-image-export',
      enabled: true,
      options: {
        cardStyle: 'skeuomorphic',
        showLink: false,
      },
    } satisfies ModifierConfig

    const result = getTweetImageExportOptions(modifier)

    expect(result.themePresetId).toBe('poster-editorial')
    expect(result.showLink).toBe(false)
    expect(result.showMetrics).toBe(true)
  })
})

describe('buildTweetImageCacheKey', () => {
  it('changes cache key when link visibility changes', () => {
    const base = normalizeTweetImageExportOptions({})

    const withLink = buildTweetImageCacheKey('https://x.com/a/status/1', 'sig', {
      ...base,
      showLink: true,
    })
    const withoutLink = buildTweetImageCacheKey('https://x.com/a/status/1', 'sig', {
      ...base,
      showLink: false,
    })

    expect(withLink).not.toBe(withoutLink)
  })

  it('changes cache key when content signature changes', () => {
    const base = normalizeTweetImageExportOptions({})

    const first = buildTweetImageCacheKey('https://x.com/a/status/1', 'sig-a', base)
    const second = buildTweetImageCacheKey('https://x.com/a/status/1', 'sig-b', base)

    expect(first).not.toBe(second)
  })

  it('normalizes legacy-compatible options before serializing the cache key', () => {
    const normalized = normalizeTweetImageExportOptions({
      themePresetId: 'poster-editorial',
    })

    const legacyCompatible = {
      ...normalized,
      themeFamily: 'native',
    } satisfies typeof normalized

    expect(
      buildTweetImageCacheKey('https://x.com/a/status/1', 'sig', normalized),
    ).toBe(
      buildTweetImageCacheKey('https://x.com/a/status/1', 'sig', legacyCompatible),
    )
  })
})

describe('buildTweetImageRenderModel', () => {
  it('formats the permalink for footer display when showLink is enabled', () => {
    const model = buildTweetImageRenderModel(snapshotFixture, {
      themePresetId: 'x-native',
      showLink: true,
    })

    expect(model.footer.permalink).toBe('x.com/Jackywine/status/2036009018884587867')
    expect(model.theme.family).toBe('native')
  })

  it('removes the footer permalink when showLink is disabled', () => {
    const model = buildTweetImageRenderModel(snapshotFixture, {
      themePresetId: 'poster-editorial',
      showLink: false,
    })

    expect(model.footer.permalink).toBeNull()
    expect(model.theme.family).toBe('poster')
  })

  it('hides metric values in the shared footer model when metrics are disabled', () => {
    const model = buildTweetImageRenderModel(snapshotFixture, {
      showMetrics: false,
    })

    expect(model.footer.metrics).toEqual({
      replies: null,
      likes: null,
      quotes: null,
      views: null,
    })
  })
})
