// Hide Premium Button Modifier

import type { PageModifier } from '../types'

let styleElement: HTMLStyleElement | null = null

export const hidePremium: PageModifier = {
  id: 'hide-premium',
  name: '隐藏 Premium',
  description: '隐藏 Premium 推广按钮、订阅卡片等',
  init: () => {
    if (styleElement) return

    styleElement = document.createElement('style')
    styleElement.textContent = `
      /* 通用 Premium 推广入口 */
      [data-testid="premium-signup-tab"],
      a[href="/i/premium_sign_up"],
      a[href*="premium"],
      [data-testid="badge"],

      /* 侧边栏 Premium 入口与订阅卡片 */
      aside[aria-label="订阅 Premium"],
      aside[aria-label*="Premium"],
      [data-testid="sidebarColumn"] a[href*="/i/premium"],
      [data-testid="sidebarColumn"] a[href*="premium"],
      [data-testid="sidebarColumn"] [data-testid="sidebarPremiumButton"],

      /* 主内容区 Premium 引导 */
      [data-testid="primaryColumn"] [aria-label*="Premium"],
      [data-testid="primaryColumn"] a[href*="/i/premium"],
      [data-testid="tweet"] [aria-label*="Premium"],
      [data-testid="tweet"] a[href*="premium_sub"],

      /* 个人页 / 认证访客 / 资料访问 Premium 引导 */
      [data-testid="verified_profile_visitor_upsell"],
      a[href$="/verified-profile-visits"],
      div:has(> a[href$="/verified-profile-visits"]),
      a[href*="/i/premium_tier_switch"],
      div[data-testid="UserName"] a[href="/i/premium_sign_up"][style],
      [data-testid="twitterArticleReadView"] [aria-live="polite"],
      div:has(> div > img[src*="premium-badge-card"]) {
        display: none !important;
      }
    `
    document.head.appendChild(styleElement)
  },
  destroy: () => {
    if (styleElement) {
      styleElement.remove()
      styleElement = null
    }
  },
}
