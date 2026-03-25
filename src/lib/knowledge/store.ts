import type {
  CreateKnowledgeEntryInput,
  KnowledgeEntry,
  KnowledgeStats,
} from './types'

export const KNOWLEDGE_STORAGE_KEY = 'knowledgeEntries'

function normalizeUrl(url: string) {
  return url.trim()
}

function normalizeText(text?: string) {
  return text?.trim() ?? ''
}

function createEntry(input: CreateKnowledgeEntryInput): KnowledgeEntry {
  const now = new Date().toISOString()
  const tags = Array.from(
    new Set((input.tags ?? []).map(tag => tag.trim()).filter(Boolean)),
  )

  return {
    id: crypto.randomUUID(),
    sourceType: input.sourceType,
    title: normalizeText(input.title) || '未命名条目',
    url: normalizeUrl(input.url),
    excerpt: normalizeText(input.excerpt),
    authorName: normalizeText(input.authorName) || undefined,
    authorHandle: normalizeText(input.authorHandle) || undefined,
    tags,
    createdAt: input.createdAt ?? now,
    savedAt: now,
    syncStatus: 'local_only',
  }
}

function matchesQuery(entry: KnowledgeEntry, query: string) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return true

  const haystack = [
    entry.title,
    entry.url,
    entry.excerpt,
    entry.authorName,
    entry.authorHandle,
    entry.tags.join(' '),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return haystack.includes(normalizedQuery)
}

export const knowledgeStore = {
  async getEntries(): Promise<KnowledgeEntry[]> {
    const result = await browser.storage.local.get(KNOWLEDGE_STORAGE_KEY)
    const entries = result[KNOWLEDGE_STORAGE_KEY]

    if (!Array.isArray(entries)) {
      await browser.storage.local.set({ [KNOWLEDGE_STORAGE_KEY]: [] })
      return []
    }

    return [...entries].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
  },

  async saveEntry(input: CreateKnowledgeEntryInput): Promise<KnowledgeEntry> {
    const entries = await this.getEntries()
    const normalizedUrl = normalizeUrl(input.url)
    const existing = entries.find(entry => normalizeUrl(entry.url) === normalizedUrl)

    if (existing) {
      const updated: KnowledgeEntry = {
        ...existing,
        title: normalizeText(input.title) || existing.title,
        excerpt: normalizeText(input.excerpt) || existing.excerpt,
        authorName: normalizeText(input.authorName) || existing.authorName,
        authorHandle: normalizeText(input.authorHandle) || existing.authorHandle,
        tags: Array.from(
          new Set([
            ...existing.tags,
            ...(input.tags ?? []).map(tag => tag.trim()).filter(Boolean),
          ]),
        ),
        savedAt: new Date().toISOString(),
        syncStatus: 'local_only',
        remoteId: undefined,
        syncError: undefined,
      }

      await browser.storage.local.set({
        [KNOWLEDGE_STORAGE_KEY]: entries.map(entry => (entry.id === updated.id ? updated : entry)),
      })

      return updated
    }

    const created = createEntry(input)
    await browser.storage.local.set({ [KNOWLEDGE_STORAGE_KEY]: [created, ...entries] })
    return created
  },

  async searchEntries(query: string): Promise<KnowledgeEntry[]> {
    const entries = await this.getEntries()
    return entries.filter(entry => matchesQuery(entry, query))
  },

  async removeEntry(id: string): Promise<void> {
    const entries = await this.getEntries()
    await browser.storage.local.set({
      [KNOWLEDGE_STORAGE_KEY]: entries.filter(entry => entry.id !== id),
    })
  },

  async getStats(): Promise<KnowledgeStats> {
    const entries = await this.getEntries()
    const tags = new Set(entries.flatMap(entry => entry.tags))

    return {
      totalEntries: entries.length,
      totalTags: tags.size,
      latestSavedAt: entries[0]?.savedAt,
    }
  },

  async createEntryFromActiveTab(): Promise<KnowledgeEntry | null> {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    if (!tab?.url) return null

    return this.saveEntry({
      sourceType: 'page',
      title: tab.title?.trim() || 'X 页面',
      url: tab.url,
      excerpt: tab.title?.trim() || tab.url,
      tags: ['quick-save'],
    })
  },

  async markEntrySyncStatus(
    id: string,
    status: KnowledgeEntry['syncStatus'],
    remoteId?: string,
    syncError?: string,
  ): Promise<void> {
    const entries = await this.getEntries()
    await browser.storage.local.set({
      [KNOWLEDGE_STORAGE_KEY]: entries.map(entry =>
        entry.id === id
          ? {
              ...entry,
              syncStatus: status,
              remoteId,
              syncError,
            }
          : entry,
      ),
    })
  },
}
