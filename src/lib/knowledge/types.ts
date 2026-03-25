export type KnowledgeEntrySource = 'page' | 'tweet' | 'thread' | 'profile' | 'search'

export interface KnowledgeEntry {
  id: string
  sourceType: KnowledgeEntrySource
  title: string
  url: string
  excerpt: string
  authorName?: string
  authorHandle?: string
  tags: string[]
  createdAt: string
  savedAt: string
  syncStatus: 'local_only' | 'sync_pending' | 'synced' | 'sync_failed'
  remoteId?: string
  syncError?: string
}

export interface CreateKnowledgeEntryInput {
  sourceType: KnowledgeEntrySource
  title: string
  url: string
  excerpt?: string
  authorName?: string
  authorHandle?: string
  tags?: string[]
  createdAt?: string
}

export interface KnowledgeStats {
  totalEntries: number
  totalTags: number
  latestSavedAt?: string
}
