import { refreshPlatformProfile, syncKnowledgeEntries } from '@/lib/platform'

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: { type?: string }) => {
    if (message.type === 'PLATFORM_REFRESH') {
      return refreshPlatformProfile()
    }

    if (message.type === 'PLATFORM_SYNC') {
      return syncKnowledgeEntries()
    }

    if (message.type === 'KNOWLEDGE_SYNC_IF_POSSIBLE') {
      return syncKnowledgeEntries({ allowMissingToken: true })
    }

    return undefined
  })
})
