export const TWEET_IMAGE_EXPORT_MODIFIER_ID = 'tweet-image-export'

export type TweetImageBackgroundMode = 'none' | 'preset' | 'custom-url'
export type TweetImageMarkdownTheme = 'github' | 'minimal' | 'sunset'
export type TweetImageClickAction = 'copy' | 'download'
export type TweetImageCardStyle = 'default' | 'skeuomorphic' | 'liquid-glass'
export type TweetImageThemeFamily = 'native' | 'poster'
export type TweetImageThemePresetId = 'x-native' | 'poster-editorial' | 'light-glass'
export type TweetImageCanvasMode = 'auto' | 'landscape' | 'portrait'
export type TweetImageTextSize = 'default' | 'large'
export type TweetImageCornerStyle = 'comfortable' | 'compact'
export type TweetImageTaskState = 'idle' | 'generating' | 'ready' | 'failed'
export type TweetImageMediaBadge = 'VIDEO' | 'GIF'

export interface TweetImageExportOptions extends Record<string, unknown> {
  showButton: boolean
  themeFamily: TweetImageThemeFamily
  themePresetId: TweetImageThemePresetId
  canvasMode: TweetImageCanvasMode
  showMetrics: boolean
  showLink: boolean
  backgroundEnabled: boolean
  textSize: TweetImageTextSize
  cornerStyle: TweetImageCornerStyle
  backgroundMode: TweetImageBackgroundMode
  backgroundPresetId: string
  backgroundImageUrl: string
  darkMode: boolean
  markdownTheme: TweetImageMarkdownTheme
  defaultAction: TweetImageClickAction
  cardStyle: TweetImageCardStyle
}

export interface TweetImageStats {
  views: string
  likes: string
  replies: string
  quotes: string
}

export interface RichTextTextNode {
  type: 'text'
  text: string
}

export interface RichTextLinkNode {
  type: 'link'
  text: string
  href: string
}

export interface RichTextEmojiNode {
  type: 'emoji'
  alt: string
  src: string
}

export type RichInlineNode =
  | RichTextTextNode
  | RichTextLinkNode
  | RichTextEmojiNode

export interface RichTextSection {
  lines: RichInlineNode[][]
}

export interface TweetImageMediaImage {
  type: 'image'
  src: string
  alt: string
  aspectRatio: number | null
}

export interface TweetImageMediaVideo {
  type: 'video'
  poster: string
  badge: TweetImageMediaBadge
  aspectRatio: number | null
}

export type TweetImageMediaItem = TweetImageMediaImage | TweetImageMediaVideo

export interface TweetImagePayload {
  tweetId: string
  tweetUrl: string
  displayName: string
  authorHandle: string
  avatarUrl: string
  stats: TweetImageStats
  original: RichTextSection
  translation: RichTextSection | null
  media: TweetImageMediaItem[]
  contentSignature: string
}

export interface TweetImageSnapshotMetrics {
  replies: string | null
  likes: string | null
  quotes: string | null
  views: string | null
}

export interface TweetImageSnapshot {
  tweetId: string
  tweetUrl: string
  displayName: string
  authorHandle: string
  avatarUrl: string
  isRetweet: boolean
  body: RichTextSection
  translation: RichTextSection | null
  media: TweetImageMediaItem[]
  metrics: TweetImageSnapshotMetrics
  contentSignature: string
}

export interface TweetImageRenderModel {
  tweetId: string
  tweetUrl: string
  displayName: string
  authorHandle: string
  avatarUrl: string
  qrCodeDataUrl: string
  original: RichTextSection
  translation: RichTextSection | null
  media: TweetImageMediaItem[]
  stats: TweetImageStats
  options: TweetImageExportOptions
}

export interface TweetImageGenerationResult {
  blob: Blob
  filename: string
  model: TweetImageRenderModel
}
