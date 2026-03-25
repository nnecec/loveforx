import type { PageModifier } from './types'
import { articleOutline } from './mods/article-outline'
import { autoExpand } from './mods/auto-expand'
import { hideAds } from './mods/hide-ads'
import { hidePremium } from './mods/hide-premium'
import { scrollToTop } from './mods/scroll-to-top'
import { sidebarRoleMarker } from './mods/sidebar-role-marker'
import { tweetImageExport } from './mods/tweet-image-export'
import { defaultTweetImageExportOptions } from '@/lib/tweet-image/options'

export interface ModifierDefinition {
  id: string
  name: string
  description: string
  defaultEnabled: boolean
  defaultOptions?: Record<string, unknown>
  mod: PageModifier
}

export const modifierDefinitions: ModifierDefinition[] = [
  {
    id: 'hide-premium',
    name: '隐藏 Premium',
    description: '弱化或移除时间线和侧栏中的 Premium 推广入口。',
    defaultEnabled: true,
    mod: hidePremium,
  },
  {
    id: 'hide-ads',
    name: '隐藏推广',
    description: '减少时间线和搜索结果中的广告内容。',
    defaultEnabled: true,
    mod: hideAds,
  },
  {
    id: 'auto-expand',
    name: '自动展开',
    description: '自动展开部分折叠内容，减少额外点击。',
    defaultEnabled: false,
    mod: autoExpand,
  },
  {
    id: 'article-outline',
    name: '文章大纲',
    description: '为长文和结构化帖子生成侧栏大纲，提升阅读效率。',
    defaultEnabled: true,
    mod: articleOutline,
  },
  {
    id: 'scroll-to-top',
    name: '返回顶部',
    description: '新增一个与 Grok 按钮风格一致的悬浮返回顶部按钮。',
    defaultEnabled: true,
    mod: scrollToTop,
  },
  {
    id: 'tweet-image-export',
    name: '推文图片',
    description: '为推文生成图文卡片，可复制图片或下载到本地。',
    defaultEnabled: true,
    defaultOptions: defaultTweetImageExportOptions,
    mod: tweetImageExport,
  },
]

export const defaultModifierConfigs = modifierDefinitions.map(definition => ({
  id: definition.id,
  enabled: definition.defaultEnabled,
  options: definition.defaultOptions,
}))

export const registeredModifiers = modifierDefinitions.map(
  definition => definition.mod,
)

export const internalAlwaysOnModifiers: PageModifier[] = [
  sidebarRoleMarker,
]
