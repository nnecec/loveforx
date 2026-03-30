import { createRoot } from 'react-dom/client'
import { toBlob } from 'html-to-image'
import { TweetImageCard } from '@/components/tweet-image-card'
import type { TweetImageGenerationResult, TweetImageRenderModel } from './types'

function waitForImages(node: HTMLElement) {
  const images = Array.from(node.querySelectorAll('img'))

  return Promise.all(
    images.map(
      image =>
        new Promise<void>(resolve => {
          if (image.complete) {
            resolve()
            return
          }

          image.addEventListener('load', () => resolve(), { once: true })
          image.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  )
}

export function createTweetImageFilename(model: TweetImageRenderModel) {
  const author = model.authorHandle.replace(/^@/, '').replace(/[^a-zA-Z0-9_-]+/g, '-')

  return `${author || 'tweet'}-${model.tweetId}.png`
}

export async function renderTweetImageBlob(
  model: TweetImageRenderModel,
): Promise<TweetImageGenerationResult> {
  const host = document.createElement('div')
  host.style.position = 'fixed'
  host.style.left = '-100000px'
  host.style.top = '0'
  host.style.pointerEvents = 'none'
  host.style.opacity = '0'

  const rootElement = document.createElement('div')
  host.appendChild(rootElement)
  document.body.appendChild(host)

  const root = createRoot(rootElement)
  try {
    root.render(<TweetImageCard model={model} />)

    const card = await new Promise<HTMLElement>((resolve, reject) => {
      let attempts = 0

      const poll = () => {
        const node = rootElement.querySelector<HTMLElement>('[data-loveforx-tweet-image-card="true"]')
        if (node) {
          resolve(node)
          return
        }

        attempts += 1
        if (attempts > 40) {
          reject(new Error('图片卡片渲染超时'))
          return
        }

        window.setTimeout(poll, 16)
      }

      poll()
    })

    await waitForImages(card)
    await new Promise(resolve => window.requestAnimationFrame(() => resolve(undefined)))

    const blob = await toBlob(card, {
      pixelRatio: 2,
      cacheBust: true,
    })

    if (!blob) {
      throw new Error('图片导出失败')
    }

    return {
      blob,
      filename: createTweetImageFilename(model),
      model,
    }
  } finally {
    root.unmount()
    host.remove()
  }
}

export async function copyTweetImageBlob(blob: Blob) {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
    throw new Error('当前浏览器不支持复制图片')
  }

  await navigator.clipboard.write([
    new ClipboardItem({
      [blob.type || 'image/png']: blob,
    }),
  ])
}

export function downloadTweetImageBlob(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  link.click()

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl)
  }, 0)
}
