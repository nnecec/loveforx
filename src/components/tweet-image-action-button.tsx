import { Image as ImageIcon, LoaderCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TweetImageClickAction, TweetImageTaskState } from '@/lib/tweet-image/types'

export function TweetImageActionButton({
  status,
  action,
  onClick,
}: {
  status: TweetImageTaskState
  action: TweetImageClickAction
  onClick: () => void
}) {
  const icon =
    status === 'generating' ? (
      <LoaderCircle className='size-[18px] animate-spin' />
    ) : status === 'failed' ? (
      <X className='size-[18px]' />
    ) : (
      <ImageIcon className='size-[18px]' />
    )
  const buttonTitle =
    status === 'generating'
      ? '正在按当前预设生成推文图片'
      : status === 'failed'
        ? '推文图片生成失败，请稍后重试'
        : action === 'download'
          ? '按当前预设生成并下载推文图片'
          : '按当前预设生成并复制推文图片'

  return (
    <div className='ml-1 shrink-0 flex items-center justify-center'>
      <button
        type='button'
        onClick={onClick}
        aria-label={buttonTitle}
        title={buttonTitle}
        className={cn(
          'inline-grid size-[34px] place-items-center rounded-full border-0 bg-transparent p-0 text-inherit outline-none transition-colors',
          'hover:bg-[rgba(29,155,240,0.12)] hover:text-[rgb(29,155,240)]',
          'focus-visible:bg-[rgba(29,155,240,0.12)] focus-visible:text-[rgb(29,155,240)]',
          'disabled:cursor-default disabled:bg-[rgba(29,155,240,0.12)] disabled:text-[rgb(29,155,240)] disabled:opacity-100',
          status === 'failed' &&
            'text-[rgb(244,33,46)] hover:bg-[rgba(244,33,46,0.12)] hover:text-[rgb(244,33,46)] focus-visible:bg-[rgba(244,33,46,0.12)] focus-visible:text-[rgb(244,33,46)]',
        )}
        disabled={status === 'generating'}
      >
        {icon}
      </button>
    </div>
  )
}
