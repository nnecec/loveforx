import type { CSSProperties } from 'react'
import { Play } from 'lucide-react'
import { FooterMeta } from '@/components/tweet-image/footer-meta'
import { NativeCard } from '@/components/tweet-image/native-card'
import { PosterCard } from '@/components/tweet-image/poster-card'
import { getTweetImageBackgroundPreset } from '@/lib/tweet-image/options'
import type {
  RichInlineNode,
  RichTextSection,
  TweetImageMediaItem,
  TweetImageRenderModel,
} from '@/lib/tweet-image/types'

interface SurfaceTheme {
  pageBackground: string
  cardBackground: string
  borderColor: string
  shadow: string
  primaryText: string
  secondaryText: string
  linkColor: string
  translationBackground: string
  translationBorder: string
  mediaOverlay: string
  footerLinkBackground: string
  footerLinkVariant: 'plain' | 'pill'
}

function buildPageBackground(model: TweetImageRenderModel, fallback: string) {
  if (!model.options.backgroundEnabled || model.options.backgroundMode === 'none') {
    return fallback
  }

  if (model.options.backgroundMode === 'custom-url' && model.options.backgroundImageUrl) {
    return `linear-gradient(rgba(255,255,255,0.08), rgba(255,255,255,0.08)), url("${model.options.backgroundImageUrl}") center / cover no-repeat`
  }

  if (model.options.backgroundMode === 'preset') {
    return getTweetImageBackgroundPreset(model.options.backgroundPresetId).backgroundImage
  }

  return fallback
}

function getSurfaceTheme(model: TweetImageRenderModel): SurfaceTheme {
  if (model.options.themeFamily === 'poster') {
    if (model.options.cardStyle === 'liquid-glass') {
      return {
        pageBackground: buildPageBackground(
          model,
          'linear-gradient(135deg, #ecfeff 0%, #dbeafe 55%, #f8fafc 100%)',
        ),
        cardBackground: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.5))',
        borderColor: 'rgba(255,255,255,0.7)',
        shadow: '0 26px 68px rgba(56, 88, 120, 0.2)',
        primaryText: '#12354d',
        secondaryText: '#557087',
        linkColor: '#0f766e',
        translationBackground: 'rgba(255,255,255,0.44)',
        translationBorder: 'rgba(255,255,255,0.55)',
        mediaOverlay: 'rgba(18, 53, 77, 0.66)',
        footerLinkBackground: 'rgba(255,255,255,0.86)',
        footerLinkVariant: 'pill',
      }
    }

    return {
      pageBackground: buildPageBackground(
        model,
        'linear-gradient(135deg, #fff7ed 0%, #ffe4e6 58%, #f8fafc 100%)',
      ),
      cardBackground: 'linear-gradient(180deg, rgba(255,255,255,0.82), rgba(255,249,247,0.74))',
      borderColor: 'rgba(255,255,255,0.88)',
      shadow: '0 30px 70px rgba(190, 82, 52, 0.16)',
      primaryText: '#2c1f1b',
      secondaryText: '#7a5547',
      linkColor: '#9a3412',
      translationBackground: 'rgba(255,255,255,0.6)',
      translationBorder: 'rgba(255,255,255,0.82)',
      mediaOverlay: 'rgba(60, 24, 10, 0.6)',
      footerLinkBackground: 'rgba(255,255,255,0.92)',
      footerLinkVariant: 'pill',
    }
  }

  if (model.options.darkMode) {
    return {
      pageBackground: buildPageBackground(
        model,
        'linear-gradient(180deg, #0f172a 0%, #111827 100%)',
      ),
      cardBackground: 'linear-gradient(180deg, rgba(17,24,39,0.98), rgba(12,18,30,0.98))',
      borderColor: 'rgba(255,255,255,0.08)',
      shadow: '0 26px 60px rgba(0,0,0,0.34)',
      primaryText: '#f8fafc',
      secondaryText: '#b7c6d5',
      linkColor: '#8bd3ff',
      translationBackground: 'rgba(30, 41, 59, 0.82)',
      translationBorder: 'rgba(255,255,255,0.08)',
      mediaOverlay: 'rgba(15, 23, 42, 0.72)',
      footerLinkBackground: 'transparent',
      footerLinkVariant: 'plain',
    }
  }

  return {
    pageBackground: buildPageBackground(
      model,
      'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)',
    ),
    cardBackground: 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.98))',
    borderColor: 'rgba(15,23,42,0.08)',
    shadow: '0 24px 56px rgba(15,23,42,0.1)',
    primaryText: '#1f2937',
    secondaryText: '#64748b',
    linkColor: '#2563eb',
    translationBackground: '#f8fafc',
    translationBorder: 'rgba(15,23,42,0.06)',
    mediaOverlay: 'rgba(15, 23, 42, 0.68)',
    footerLinkBackground: 'transparent',
    footerLinkVariant: 'plain',
  }
}

function getBodyTextStyle(model: TweetImageRenderModel, theme: SurfaceTheme): CSSProperties {
  const size = model.options.textSize === 'large' ? 22 : 19

  if (model.options.themeFamily === 'poster') {
    return {
      color: theme.primaryText,
      lineHeight: 1.82,
      fontSize: size + 1,
      letterSpacing: '-0.012em',
      fontFamily:
        model.options.cardStyle === 'liquid-glass'
          ? '"SF Pro Display", "Segoe UI", "PingFang SC", "Helvetica Neue", Arial, sans-serif'
          : '"Georgia", "Times New Roman", serif',
      wordBreak: 'break-word',
    }
  }

  return {
    color: theme.primaryText,
    lineHeight: 1.74,
    fontSize: size,
    letterSpacing: '-0.01em',
    wordBreak: 'break-word',
  }
}

function renderInlineNode(
  node: RichInlineNode,
  linkColor: string,
  key: string,
) {
  if (node.type === 'text') {
    return <span key={key}>{node.text}</span>
  }

  if (node.type === 'link') {
    return (
      <a
        key={key}
        href={node.href}
        style={{
          color: linkColor,
          textDecoration: 'underline',
          textUnderlineOffset: 3,
        }}
      >
        {node.text}
      </a>
    )
  }

  return node.src ? (
    <img
      key={key}
      src={node.src}
      alt={node.alt}
      style={{
        display: 'inline-block',
        width: 22,
        height: 22,
        verticalAlign: '-0.18em',
        marginInline: 2,
      }}
    />
  ) : (
    <span key={key}>{node.alt}</span>
  )
}

function RichTextBlock({
  section,
  bodyStyle,
  linkColor,
}: {
  section: RichTextSection
  bodyStyle: CSSProperties
  linkColor: string
}) {
  return (
    <div style={{ marginTop: 4 }}>
      {section.lines.map((line, index) => (
        <div
          key={`line-${index}`}
          style={{
            ...bodyStyle,
            minHeight: line.length > 0 ? undefined : 26,
            marginTop: index === 0 ? 0 : 10,
          }}
        >
          {line.length > 0
            ? line.map((node, nodeIndex) =>
                renderInlineNode(node, linkColor, `node-${index}-${nodeIndex}`),
              )
            : '\u00A0'}
        </div>
      ))}
    </div>
  )
}

function MediaCard({
  item,
  theme,
  spanTwoColumns = false,
}: {
  item: TweetImageMediaItem
  theme: SurfaceTheme
  spanTwoColumns?: boolean
}) {
  const source = item.type === 'image' ? item.src : item.poster

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 20,
        overflow: 'hidden',
        border: `1px solid ${theme.translationBorder}`,
        background: theme.translationBackground,
        aspectRatio: item.aspectRatio ?? 16 / 9,
        gridColumn: spanTwoColumns ? '1 / -1' : undefined,
      }}
    >
      <img
        src={source}
        alt={item.type === 'image' ? item.alt : item.badge}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />

      {item.type === 'video' ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.2) 55%, rgba(0,0,0,0.42))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              borderRadius: 999,
              background: theme.mediaOverlay,
              color: '#ffffff',
              padding: '7px 12px',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            <Play size={12} fill='currentColor' />
            <span>{item.badge}</span>
          </div>
        </>
      ) : null}
    </div>
  )
}

function MediaGrid({
  media,
  theme,
}: {
  media: TweetImageMediaItem[]
  theme: SurfaceTheme
}) {
  if (media.length === 0) {
    return null
  }

  return (
    <div
      style={{
        marginTop: 20,
        display: 'grid',
        gridTemplateColumns: media.length === 1 ? '1fr' : 'repeat(2, minmax(0, 1fr))',
        gap: 12,
      }}
    >
      {media.map((item, index) => (
        <MediaCard
          key={`${item.type}-${index}`}
          item={item}
          theme={theme}
          spanTwoColumns={media.length === 3 && index === 0}
        />
      ))}
    </div>
  )
}

export function TweetImageCard({ model }: { model: TweetImageRenderModel }) {
  const theme = getSurfaceTheme(model)
  const bodyStyle = getBodyTextStyle(model, theme)
  const fallbackAvatar = model.displayName.trim().charAt(0).toUpperCase() || 'T'

  const header = (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      {model.avatarUrl ? (
        <img
          src={model.avatarUrl}
          alt={model.displayName}
          style={{
            width: 60,
            height: 60,
            borderRadius: 999,
            objectFit: 'cover',
            border: `1px solid ${theme.borderColor}`,
          }}
        />
      ) : (
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 999,
            border: `1px solid ${theme.borderColor}`,
            background: theme.translationBackground,
            display: 'grid',
            placeItems: 'center',
            color: theme.primaryText,
            fontWeight: 800,
            fontSize: 24,
          }}
        >
          {fallbackAvatar}
        </div>
      )}
      <div>
        <div
          style={{
            color: theme.primaryText,
            fontSize: model.options.themeFamily === 'poster' ? 28 : 25,
            fontWeight: 800,
            letterSpacing: '-0.03em',
          }}
        >
          {model.displayName}
        </div>
        <div
          style={{
            marginTop: 2,
            color: theme.secondaryText,
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          {model.authorHandle}
        </div>
      </div>
    </header>
  )

  const content = (
    <div style={{ marginTop: 2 }}>
      <RichTextBlock
        section={model.original}
        bodyStyle={bodyStyle}
        linkColor={theme.linkColor}
      />

      {model.translation ? (
        <div
          style={{
            marginTop: 20,
            borderRadius: 20,
            border: `1px solid ${theme.translationBorder}`,
            background: theme.translationBackground,
            padding: '14px 16px 16px',
          }}
        >
          <RichTextBlock
            section={model.translation}
            bodyStyle={{
              ...bodyStyle,
              color: theme.secondaryText,
              fontSize: Number(bodyStyle.fontSize ?? 19) - 1,
            }}
            linkColor={theme.linkColor}
          />
        </div>
      ) : null}

      <MediaGrid media={model.media} theme={theme} />
    </div>
  )

  const footer = (
    <FooterMeta
      stats={model.stats}
      showMetrics={model.options.showMetrics}
      showLink={model.options.showLink}
      tweetUrl={model.tweetUrl}
      mutedColor={theme.secondaryText}
      linkColor={theme.linkColor}
      dividerColor={theme.borderColor}
      linkBackground={theme.footerLinkBackground}
      linkVariant={theme.footerLinkVariant}
    />
  )

  if (model.options.themeFamily === 'poster') {
    return (
      <PosterCard
        pageBackground={theme.pageBackground}
        cardBackground={theme.cardBackground}
        borderColor={theme.borderColor}
        shadow={theme.shadow}
        header={header}
        content={content}
        footer={footer}
      />
    )
  }

  return (
    <NativeCard
      pageBackground={theme.pageBackground}
      cardBackground={theme.cardBackground}
      borderColor={theme.borderColor}
      shadow={theme.shadow}
      header={header}
      content={content}
      footer={footer}
    />
  )
}
