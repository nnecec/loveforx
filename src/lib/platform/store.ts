import type { PlatformState } from './types'

export const PLATFORM_STATE_KEY = 'platformState'

const defaultPlatformState: PlatformState = {
  apiBaseUrl: 'http://127.0.0.1:8787/api',
  websiteBaseUrl: 'http://127.0.0.1:3030',
  accessToken: '',
}

export const platformStore = {
  async getState(): Promise<PlatformState> {
    const result = await browser.storage.local.get(PLATFORM_STATE_KEY)
    const stored = result[PLATFORM_STATE_KEY]

    if (!stored || typeof stored !== 'object') {
      await browser.storage.local.set({ [PLATFORM_STATE_KEY]: defaultPlatformState })
      return defaultPlatformState
    }

    return {
      ...defaultPlatformState,
      ...stored,
    }
  },

  async setState(nextState: PlatformState): Promise<void> {
    await browser.storage.local.set({ [PLATFORM_STATE_KEY]: nextState })
  },

  async updateState(patch: Partial<PlatformState>): Promise<PlatformState> {
    const current = await this.getState()
    const nextState = { ...current, ...patch }
    await this.setState(nextState)
    return nextState
  },

  async clearSession(): Promise<PlatformState> {
    const current = await this.getState()
    const nextState: PlatformState = {
      ...current,
      accessToken: '',
      refreshToken: undefined,
      user: undefined,
      capabilities: undefined,
      lastCapabilityRefreshAt: undefined,
      lastSyncError: undefined,
    }

    await this.setState(nextState)
    return nextState
  },
}
