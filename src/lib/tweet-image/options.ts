import type { ModifierConfig } from '@/lib/modifiers'
import {
  TWEET_IMAGE_EXPORT_MODIFIER_ID,
  type TweetImageCanvasMode,
  type TweetImageCardStyle,
  type TweetImageClickAction,
  type TweetImageCornerStyle,
  type TweetImageExportOptions,
  type TweetImageMarkdownTheme,
  type TweetImageTextSize,
  type TweetImageThemeFamily,
  type TweetImageThemePresetId,
} from './types'

export interface TweetImageBackgroundPreset {
  id: string
  label: string
  backgroundImage: string
}

export const tweetImageBackgroundPresets: TweetImageBackgroundPreset[] = [
  {
    id: 'aurora-grid',
    label: 'Aurora Grid',
    backgroundImage:
      'radial-gradient(circle at top left, rgba(89, 190, 255, 0.36), transparent 34%), radial-gradient(circle at top right, rgba(84, 243, 201, 0.28), transparent 28%), linear-gradient(135deg, rgba(12, 20, 36, 0.94), rgba(26, 48, 74, 0.9))',
  },
  {
    id: 'paper-sunrise',
    label: 'Paper Sunrise',
    backgroundImage:
      'radial-gradient(circle at top left, rgba(255, 197, 106, 0.34), transparent 30%), radial-gradient(circle at 85% 15%, rgba(255, 132, 132, 0.22), transparent 24%), linear-gradient(145deg, rgba(255, 248, 236, 1), rgba(255, 236, 221, 0.96))',
  },
  {
    id: 'mint-forest',
    label: 'Mint Forest',
    backgroundImage:
      'radial-gradient(circle at 20% 20%, rgba(173, 255, 217, 0.24), transparent 24%), radial-gradient(circle at 80% 0%, rgba(99, 194, 174, 0.18), transparent 26%), linear-gradient(160deg, rgba(11, 31, 27, 0.95), rgba(27, 67, 61, 0.92))',
  },
]

export interface TweetImageThemePreset {
  id: TweetImageThemePresetId
  family: TweetImageThemeFamily
  label: string
  description: string
  legacy: Pick<
    TweetImageExportOptions,
    'backgroundMode' | 'backgroundPresetId' | 'darkMode' | 'markdownTheme' | 'cardStyle'
  >
}

export const tweetImageThemePresets: TweetImageThemePreset[] = [
  {
    id: 'x-native',
    family: 'native',
    label: 'X Native',
    description: '最接近 X 的原生阅读感，适合作为默认主题。',
    legacy: {
      backgroundMode: 'none',
      backgroundPresetId: tweetImageBackgroundPresets[0].id,
      darkMode: false,
      markdownTheme: 'github',
      cardStyle: 'default',
    },
  },
  {
    id: 'poster-editorial',
    family: 'poster',
    label: 'Poster Editorial',
    description: '更偏海报与杂志排版的传播风格。',
    legacy: {
      backgroundMode: 'preset',
      backgroundPresetId: tweetImageBackgroundPresets[1].id,
      darkMode: false,
      markdownTheme: 'sunset',
      cardStyle: 'skeuomorphic',
    },
  },
  {
    id: 'light-glass',
    family: 'poster',
    label: 'Light Glass',
    description: '通透、轻盈，适合展示感更强的卡片样式。',
    legacy: {
      backgroundMode: 'preset',
      backgroundPresetId: tweetImageBackgroundPresets[0].id,
      darkMode: false,
      markdownTheme: 'minimal',
      cardStyle: 'liquid-glass',
    },
  },
]

export const tweetImageMarkdownThemes: Array<{
  value: TweetImageMarkdownTheme
  label: string
  description: string
}> = [
  {
    value: 'github',
    label: 'GitHub',
    description: '稳妥、偏技术文档感',
  },
  {
    value: 'minimal',
    label: 'Minimal',
    description: '更克制，突出正文',
  },
  {
    value: 'sunset',
    label: 'Sunset Magazine',
    description: '标题更强，适合长文卡片',
  },
]

export const tweetImageClickActions: Array<{
  value: TweetImageClickAction
  label: string
  description: string
}> = [
  {
    value: 'copy',
    label: '复制图片',
    description: '点击按钮后直接生成并复制图片到剪贴板。',
  },
  {
    value: 'download',
    label: '下载图片',
    description: '点击按钮后直接生成并下载 PNG 到本地。',
  },
]

export const tweetImageCanvasModes: Array<{
  value: TweetImageCanvasMode
  label: string
  description: string
}> = [
  {
    value: 'auto',
    label: '自动',
    description: '根据内容长度和媒体数量自动保持分享图比例。',
  },
  {
    value: 'landscape',
    label: '横图',
    description: '更适合图文并重和图片型推文的分享场景。',
  },
  {
    value: 'portrait',
    label: '竖图',
    description: '更突出正文阅读感，适合长文字内容。',
  },
]

export const tweetImageTextSizes: Array<{
  value: TweetImageTextSize
  label: string
  description: string
}> = [
  {
    value: 'default',
    label: '标准',
    description: '保持舒适阅读密度，适合大多数推文。',
  },
  {
    value: 'large',
    label: '放大',
    description: '提高正文字号和存在感，更适合传播图。',
  },
]

export const tweetImageCornerStyles: Array<{
  value: TweetImageCornerStyle
  label: string
  description: string
}> = [
  {
    value: 'comfortable',
    label: '舒展',
    description: '圆角更大，卡片边界更柔和。',
  },
  {
    value: 'compact',
    label: '利落',
    description: '圆角更收敛，整体更接近原生信息卡片。',
  },
]

export const tweetImageCardStyles: Array<{
  value: TweetImageCardStyle
  label: string
  description: string
}> = [
  {
    value: 'default',
    label: 'Default',
    description: '参考 Tweet 卡片分享图的轻盈白卡样式。',
  },
  {
    value: 'skeuomorphic',
    label: '拟物风格',
    description: '更厚重的阴影、层次和材质感。',
  },
  {
    value: 'liquid-glass',
    label: 'Liquid Glass',
    description: '通透玻璃感，边缘高光更明显。',
  },
]

export const defaultTweetImageExportOptions: TweetImageExportOptions = {
  showButton: true,
  themeFamily: 'native',
  themePresetId: 'x-native',
  canvasMode: 'auto',
  showMetrics: true,
  showLink: true,
  backgroundEnabled: false,
  textSize: 'default',
  cornerStyle: 'comfortable',
  backgroundMode: 'none',
  backgroundPresetId: tweetImageBackgroundPresets[0].id,
  backgroundImageUrl: '',
  darkMode: false,
  markdownTheme: 'github',
  defaultAction: 'copy',
  cardStyle: 'default',
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function getTweetImageThemePreset(presetId: TweetImageThemePresetId) {
  return (
    tweetImageThemePresets.find(preset => preset.id === presetId) ??
    tweetImageThemePresets[0]
  )
}

function mapLegacyCardStyleToPresetId(
  cardStyle: TweetImageCardStyle | undefined,
): TweetImageThemePresetId {
  if (cardStyle === 'liquid-glass') return 'light-glass'
  if (cardStyle === 'skeuomorphic') return 'poster-editorial'
  return 'x-native'
}

function normalizeThemePresetId(value: unknown): TweetImageThemePresetId {
  return typeof value === 'string' &&
    tweetImageThemePresets.some(preset => preset.id === value)
    ? (value as TweetImageThemePresetId)
    : defaultTweetImageExportOptions.themePresetId
}

function normalizeThemeFamily(
  presetId: TweetImageThemePresetId,
): TweetImageThemeFamily {
  return getTweetImageThemePreset(presetId).family
}

function normalizeCanvasMode(value: unknown): TweetImageCanvasMode {
  return value === 'landscape' || value === 'portrait'
    ? value
    : defaultTweetImageExportOptions.canvasMode
}

function normalizeTextSize(value: unknown): TweetImageTextSize {
  return value === 'large' ? value : defaultTweetImageExportOptions.textSize
}

function normalizeCornerStyle(value: unknown): TweetImageCornerStyle {
  return value === 'compact' ? value : defaultTweetImageExportOptions.cornerStyle
}

export function normalizeTweetImageExportOptions(
  value?: Partial<TweetImageExportOptions> | Record<string, unknown>,
): TweetImageExportOptions {
  const input = isObjectRecord(value) ? value : {}
  const cardStyle =
    input.cardStyle === 'skeuomorphic' || input.cardStyle === 'liquid-glass'
      ? input.cardStyle
      : defaultTweetImageExportOptions.cardStyle
  const themePresetId =
    'themePresetId' in input
      ? normalizeThemePresetId(input.themePresetId)
      : mapLegacyCardStyleToPresetId(cardStyle)
  const preset = getTweetImageThemePreset(themePresetId)
  const themeFamily = normalizeThemeFamily(themePresetId)
  const backgroundMode =
    input.backgroundMode === 'preset' || input.backgroundMode === 'custom-url'
      ? input.backgroundMode
      : preset.legacy.backgroundMode
  const backgroundPresetId =
    typeof input.backgroundPresetId === 'string' &&
    tweetImageBackgroundPresets.some(preset => preset.id === input.backgroundPresetId)
      ? input.backgroundPresetId
      : preset.legacy.backgroundPresetId
  const markdownTheme =
    input.markdownTheme === 'minimal' || input.markdownTheme === 'sunset'
      ? input.markdownTheme
      : preset.legacy.markdownTheme
  const defaultAction =
    input.defaultAction === 'download'
      ? input.defaultAction
      : defaultTweetImageExportOptions.defaultAction
  const normalizedCardStyle =
    input.cardStyle === 'skeuomorphic' || input.cardStyle === 'liquid-glass'
      ? input.cardStyle
      : preset.legacy.cardStyle

  return {
    showButton:
      typeof input.showButton === 'boolean'
        ? input.showButton
        : defaultTweetImageExportOptions.showButton,
    themeFamily,
    themePresetId,
    canvasMode: normalizeCanvasMode(input.canvasMode),
    showMetrics:
      typeof input.showMetrics === 'boolean'
        ? input.showMetrics
        : defaultTweetImageExportOptions.showMetrics,
    showLink:
      typeof input.showLink === 'boolean'
        ? input.showLink
        : defaultTweetImageExportOptions.showLink,
    backgroundEnabled: backgroundMode !== 'none',
    textSize: normalizeTextSize(input.textSize),
    cornerStyle: normalizeCornerStyle(input.cornerStyle),
    backgroundMode,
    backgroundPresetId,
    backgroundImageUrl:
      typeof input.backgroundImageUrl === 'string'
        ? input.backgroundImageUrl.trim()
        : defaultTweetImageExportOptions.backgroundImageUrl,
    darkMode:
      typeof input.darkMode === 'boolean'
        ? input.darkMode
        : preset.legacy.darkMode,
    markdownTheme,
    defaultAction,
    cardStyle: normalizedCardStyle,
  }
}

export function getTweetImageBackgroundPreset(
  presetId: string,
): TweetImageBackgroundPreset {
  return (
    tweetImageBackgroundPresets.find(preset => preset.id === presetId) ??
    tweetImageBackgroundPresets[0]
  )
}

export function getTweetImageExportOptions(
  config?: ModifierConfig | null,
): TweetImageExportOptions {
  return normalizeTweetImageExportOptions(config?.options)
}

export function isTweetImageExportModifier(id: string) {
  return id === TWEET_IMAGE_EXPORT_MODIFIER_ID
}

export function buildTweetImageCacheKey(
  tweetUrl: string,
  contentSignature: string,
  options: TweetImageExportOptions,
) {
  const normalized = normalizeTweetImageExportOptions(options)

  return JSON.stringify({
    tweetUrl,
    contentSignature,
    showButton: normalized.showButton,
    themeFamily: normalized.themeFamily,
    themePresetId: normalized.themePresetId,
    canvasMode: normalized.canvasMode,
    showMetrics: normalized.showMetrics,
    showLink: normalized.showLink,
    backgroundEnabled: normalized.backgroundEnabled,
    textSize: normalized.textSize,
    cornerStyle: normalized.cornerStyle,
    backgroundMode: normalized.backgroundMode,
    backgroundPresetId: normalized.backgroundPresetId,
    backgroundImageUrl: normalized.backgroundImageUrl,
    darkMode: normalized.darkMode,
    markdownTheme: normalized.markdownTheme,
    defaultAction: normalized.defaultAction,
    cardStyle: normalized.cardStyle,
  })
}

export function getDefaultTweetImageModifierConfig(): ModifierConfig {
  return {
    id: TWEET_IMAGE_EXPORT_MODIFIER_ID,
    enabled: true,
    options: defaultTweetImageExportOptions,
  }
}
