import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import globalCss from '@/assets/global.css?inline'
import { TweetImageActionButton } from '@/components/tweet-image-action-button'
import { buildTweetImageRenderModel } from '@/lib/tweet-image/extract'
import {
  copyTweetImageBlob,
  downloadTweetImageBlob,
  renderTweetImageBlob,
} from '@/lib/tweet-image/export'
import {
  buildTweetImageCacheKey,
  defaultTweetImageExportOptions,
  normalizeTweetImageExportOptions,
} from '@/lib/tweet-image/options'
import type {
  TweetImageExportOptions,
  TweetImageGenerationResult,
  TweetImageTaskState,
} from '@/lib/tweet-image/types'
import {
  collectTweetImageSnapshot,
  snapshotToLegacyPayload,
} from '@/lib/tweet-image/snapshot'
import { TWEET_IMAGE_EXPORT_MODIFIER_ID } from '@/lib/tweet-image/types'
import type { PageModifier } from '../types'

const ACTION_GROUP_SELECTOR = '[role="group"]'
const HOST_MARKER = 'data-loveforx-tweet-image-export'

const mountedRoots = new Map<
  HTMLElement,
  { host: HTMLSpanElement; root: Root }
>()
const pendingTasks = new Map<string, Promise<TweetImageGenerationResult>>()
const readyResults = new Map<string, TweetImageGenerationResult>()

let currentOptions: TweetImageExportOptions = defaultTweetImageExportOptions

function getActionGroup(cell: HTMLElement) {
  const groups = Array.from(cell.querySelectorAll<HTMLElement>(ACTION_GROUP_SELECTOR))

  return (
    groups.find(group =>
      ['reply', 'like', 'analytics', 'retweet'].some(testId =>
        group.querySelector(`[data-testid="${testId}"]`),
      ),
    ) ?? null
  )
}

function getTweetElement(cell: HTMLElement) {
  return cell.querySelector<HTMLElement>('[data-testid="tweet"]')
}

async function ensureTweetImageResult(
  tweetElement: HTMLElement,
  options: TweetImageExportOptions,
) {
  const snapshot = collectTweetImageSnapshot(tweetElement)
  if (!snapshot) {
    throw new Error('当前推文尚未完全加载，请稍后重试')
  }
  const payload = snapshotToLegacyPayload(snapshot)

  const cacheKey = buildTweetImageCacheKey(
    snapshot.tweetUrl,
    snapshot.contentSignature,
    options,
  )
  const ready = readyResults.get(cacheKey)
  if (ready) return ready

  const pending = pendingTasks.get(cacheKey)
  if (pending) return await pending

  const task = (async () => {
    const model = await buildTweetImageRenderModel(payload, options)
    const result = await renderTweetImageBlob(model)
    readyResults.set(cacheKey, result)
    return result
  })()

  pendingTasks.set(cacheKey, task)

  try {
    return await task
  } finally {
    pendingTasks.delete(cacheKey)
  }
}

function clearStatusLater(callback: () => void, delay = 2400) {
  return window.setTimeout(callback, delay)
}

function TweetImageButtonMount({ tweetElement }: { tweetElement: HTMLElement }) {
  const options = useMemo(() => normalizeTweetImageExportOptions(currentOptions), [])
  const [status, setStatus] = useState<TweetImageTaskState>('idle')
  const statusTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        clearTimeout(statusTimerRef.current)
      }
    }
  }, [])

  const setTransientStatus = (nextStatus: TweetImageTaskState) => {
    if (statusTimerRef.current !== null) {
      clearTimeout(statusTimerRef.current)
      statusTimerRef.current = null
    }

    setStatus(nextStatus)
    statusTimerRef.current = clearStatusLater(() => {
      setStatus('idle')
      statusTimerRef.current = null
    })
  }

  const ensureResult = async () => {
    if (statusTimerRef.current !== null) {
      clearTimeout(statusTimerRef.current)
      statusTimerRef.current = null
    }

    setStatus('generating')

    try {
      const result = await ensureTweetImageResult(tweetElement, options)
      setStatus('ready')
      return result
    } catch (error) {
      console.error('[LoveForX] Tweet image generation failed:', error)
      setTransientStatus('failed')
      throw error
    }
  }

  return (
    <TweetImageActionButton
      status={status}
      action={options.defaultAction}
      onClick={() => {
        if (options.defaultAction === 'download') {
          void ensureResult()
            .then(result => {
              downloadTweetImageBlob(result.blob, result.filename)
            })
            .catch(error => {
              console.error('[LoveForX] Tweet image download failed:', error)
              setTransientStatus('failed')
            })
          return
        }

        void (async () => {
          try {
            const result = await ensureResult()
            await copyTweetImageBlob(result.blob)
          } catch (error) {
            console.error('[LoveForX] Tweet image copy failed:', error)
            setTransientStatus('failed')
          }
        })()
      }}
    />
  )
}

export const tweetImageExport: PageModifier = {
  id: TWEET_IMAGE_EXPORT_MODIFIER_ID,
  name: '推文图片',
  description: '为推文卡片增加图片导出入口，可复制或下载。',
  selector: {
    target: '[data-testid="cellInnerDiv"]',
    container: '[data-testid="primaryColumn"]',
  },
  init: options => {
    currentOptions = normalizeTweetImageExportOptions(options)
  },
  mount: element => {
    const cell = element as HTMLElement
    if (mountedRoots.has(cell) || !currentOptions.showButton) return

    const tweetElement = getTweetElement(cell)
    const actionGroup = getActionGroup(cell)
    if (!tweetElement || !actionGroup) return
    if (actionGroup.querySelector(`[${HOST_MARKER}]`)) return

    const host = document.createElement('span')
    host.setAttribute(HOST_MARKER, 'true')
    host.style.display = 'inline-grid'
    host.style.color = 'inherit'
    host.style.fontFamily = 'inherit'
    host.style.fontSize = 'inherit'
    host.style.lineHeight = 'inherit'
    actionGroup.appendChild(host)

    const shadowRoot = host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = globalCss
    shadowRoot.appendChild(style)

    const mountNode = document.createElement('div')
    mountNode.style.display = 'inline-grid'
    mountNode.style.placeItems = 'center'
    mountNode.style.color = 'inherit'

    shadowRoot.appendChild(mountNode)

    const root = createRoot(mountNode)
    root.render(<TweetImageButtonMount tweetElement={tweetElement} />)

    mountedRoots.set(cell, { host, root })
  },
  destroy: () => {
    currentOptions = defaultTweetImageExportOptions
    mountedRoots.forEach(({ host, root }) => {
      root.unmount()
      host.remove()
    })
    mountedRoots.clear()
    pendingTasks.clear()
    readyResults.clear()
  },
}
