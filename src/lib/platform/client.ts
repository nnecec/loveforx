import { platformStore } from './store'
import type { PlatformCapabilities, PlatformState, PlatformUser } from './types'

async function request<T>(
  path: string,
  init: RequestInit = {},
  stateOverride?: PlatformState,
): Promise<T> {
  const state = stateOverride ?? (await platformStore.getState())
  const apiBaseUrl = state.apiBaseUrl.trim().replace(/\/$/, '')

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(state.accessToken ? { Authorization: `Bearer ${state.accessToken}` } : {}),
      ...(init.headers ?? {}),
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      typeof data?.message === 'string' ? data.message : `请求失败: ${response.status}`,
    )
  }

  return data as T
}

export const platformClient = {
  getMe(state?: PlatformState) {
    return request<{ user: PlatformUser }>('/me', {}, state)
  },
  getCapabilities(state?: PlatformState) {
    return request<{ capabilities: PlatformCapabilities }>('/me/capabilities', {}, state)
  },
  getUsage(state?: PlatformState) {
    return request<{
      usage: {
        hostedRequests: number
        hostedCreditsUsed: number
        agentTasks: number
        syncedEntries: number
        updatedAt: string
      }
    }>('/me/usage', {}, state)
  },
  createEntry(
    input: {
      sourceType: string
      title: string
      url: string
      excerpt?: string
      authorName?: string
      authorHandle?: string
      tags?: string[]
      createdAt?: string
    },
    state?: PlatformState,
  ) {
    return request<{ entry: { id: string } }>(
      '/entries',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      state,
    )
  },
  signOut(state?: PlatformState) {
    return request<{ ok: boolean }>(
      '/auth/sign-out',
      {
        method: 'POST',
      },
      state,
    )
  },
}
