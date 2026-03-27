import {
  type AppAppearance,
  defaultAppSettings,
  normalizeAppAppearance,
  normalizeAppLanguage,
  type AppLanguage,
} from '@/lib/app-settings'
import { modifierDefinitions } from '@/lib/modifiers/catalog'
import type { ModifierConfig } from '@/lib/modifiers'
import type { PlatformState } from '@/lib/platform'
import {
  getTweetImageExportOptions,
  normalizeTweetImageExportOptions,
} from '@/lib/tweet-image/options'
import {
  TWEET_IMAGE_EXPORT_MODIFIER_ID,
  type TweetImageExportOptions,
} from '@/lib/tweet-image/types'

export interface SettingsFormValues {
  language: AppLanguage
  appearance: AppAppearance
  modifiers: Record<string, boolean>
  tweetImage: TweetImageExportOptions
}

export interface ServiceFormValues {
  apiBaseUrl: string
  websiteBaseUrl: string
  accessToken: string
}

export function createSettingsFormValues(
  modifiers: ModifierConfig[],
  language: AppLanguage,
  appearance: AppAppearance = defaultAppSettings.appearance,
): SettingsFormValues {
  const modifierMap = Object.fromEntries(
    modifierDefinitions.map(definition => {
      const storedModifier = modifiers.find(item => item.id === definition.id)
      return [definition.id, storedModifier?.enabled ?? definition.defaultEnabled]
    }),
  )
  const tweetImageModifier = modifiers.find(item => item.id === TWEET_IMAGE_EXPORT_MODIFIER_ID)

  return {
    language: normalizeAppLanguage(language),
    appearance: normalizeAppAppearance(appearance),
    modifiers: modifierMap,
    tweetImage: normalizeTweetImageExportOptions(
      getTweetImageExportOptions(tweetImageModifier),
    ),
  }
}

export function createEmptySettingsFormValues(): SettingsFormValues {
  return createSettingsFormValues([], defaultAppSettings.language)
}

export function createServiceFormValues(platformState: PlatformState): ServiceFormValues {
  return {
    apiBaseUrl: platformState.apiBaseUrl,
    websiteBaseUrl: platformState.websiteBaseUrl,
    accessToken: platformState.accessToken,
  }
}

export function normalizeSettingsFormValues(values: SettingsFormValues): SettingsFormValues {
  return {
    language: normalizeAppLanguage(values.language),
    appearance: normalizeAppAppearance(values.appearance),
    modifiers: values.modifiers,
    tweetImage: normalizeTweetImageExportOptions(values.tweetImage),
  }
}

export function normalizeServiceFormValues(values: ServiceFormValues): ServiceFormValues {
  return {
    apiBaseUrl: values.apiBaseUrl.trim(),
    websiteBaseUrl: values.websiteBaseUrl.trim(),
    accessToken: values.accessToken.trim(),
  }
}
