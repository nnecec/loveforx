import { knowledgeStore } from '@/lib/knowledge'
import { platformClient } from './client'
import { platformStore } from './store'
import type { SyncReport } from './types'

export async function refreshPlatformProfile() {
  const state = await platformStore.getState()

  if (!state.accessToken.trim()) {
    throw new Error('请先填写扩展 access token')
  }

  const [me, capabilities] = await Promise.all([
    platformClient.getMe(state),
    platformClient.getCapabilities(state),
  ])

  await platformStore.updateState({
    user: me.user,
    capabilities: capabilities.capabilities,
    lastCapabilityRefreshAt: new Date().toISOString(),
    lastSyncError: undefined,
  })

  return {
    user: me.user,
    capabilities: capabilities.capabilities,
  }
}

interface SyncKnowledgeEntriesOptions {
  allowMissingToken?: boolean
}

export async function syncKnowledgeEntries(
  options: SyncKnowledgeEntriesOptions = {},
): Promise<SyncReport> {
  const state = await platformStore.getState()

  if (!state.accessToken.trim()) {
    if (options.allowMissingToken) {
      return {
        synced: 0,
        failed: 0,
        errors: [],
      }
    }

    throw new Error('请先在 options 页面配置扩展 access token')
  }

  const entries = await knowledgeStore.getEntries()
  const candidates = entries.filter(entry => entry.syncStatus !== 'synced')
  const report: SyncReport = {
    synced: 0,
    failed: 0,
    errors: [],
  }

  for (const entry of candidates) {
    try {
      await knowledgeStore.markEntrySyncStatus(entry.id, 'sync_pending')
      const result = await platformClient.createEntry({
        sourceType: entry.sourceType,
        title: entry.title,
        url: entry.url,
        excerpt: entry.excerpt,
        authorName: entry.authorName,
        authorHandle: entry.authorHandle,
        tags: entry.tags,
        createdAt: entry.createdAt,
      }, state)

      await knowledgeStore.markEntrySyncStatus(entry.id, 'synced', result.entry.id)
      report.synced += 1
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知同步错误'
      await knowledgeStore.markEntrySyncStatus(entry.id, 'sync_failed', undefined, message)
      report.failed += 1
      report.errors.push(`${entry.title}: ${message}`)
    }
  }

  await platformStore.updateState({
    lastSyncAt: new Date().toISOString(),
    lastSyncError: report.errors[0],
  })

  return report
}
