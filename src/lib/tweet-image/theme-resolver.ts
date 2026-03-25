import {
  getTweetImageBackgroundPreset,
  getTweetImageThemePreset,
  normalizeTweetImageExportOptions,
} from './options'
import type { TweetImageExportOptions } from './types'

export interface ResolvedTweetImageTheme {
  family: TweetImageExportOptions['themeFamily']
  presetId: TweetImageExportOptions['themePresetId']
  label: string
  description: string
  canvasMode: TweetImageExportOptions['canvasMode']
  showMetrics: boolean
  showLink: boolean
  backgroundEnabled: boolean
  textSize: TweetImageExportOptions['textSize']
  cornerStyle: TweetImageExportOptions['cornerStyle']
  legacy: Pick<
    TweetImageExportOptions,
    'backgroundMode' | 'backgroundPresetId' | 'backgroundImageUrl' | 'darkMode' | 'markdownTheme' | 'cardStyle'
  > & {
    backgroundImage: string
  }
}

export function resolveTweetImageTheme(
  options: TweetImageExportOptions | Partial<TweetImageExportOptions> | Record<string, unknown>,
): ResolvedTweetImageTheme {
  const normalized = normalizeTweetImageExportOptions(options)
  const preset = getTweetImageThemePreset(normalized.themePresetId)
  const backgroundPreset = getTweetImageBackgroundPreset(normalized.backgroundPresetId)

  return {
    family: normalized.themeFamily,
    presetId: normalized.themePresetId,
    label: preset.label,
    description: preset.description,
    canvasMode: normalized.canvasMode,
    showMetrics: normalized.showMetrics,
    showLink: normalized.showLink,
    backgroundEnabled: normalized.backgroundEnabled,
    textSize: normalized.textSize,
    cornerStyle: normalized.cornerStyle,
    legacy: {
      backgroundMode: normalized.backgroundMode,
      backgroundPresetId: normalized.backgroundPresetId,
      backgroundImageUrl: normalized.backgroundImageUrl,
      backgroundImage: backgroundPreset.backgroundImage,
      darkMode: normalized.darkMode,
      markdownTheme: normalized.markdownTheme,
      cardStyle: normalized.cardStyle,
    },
  }
}
