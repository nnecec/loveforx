import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { beforeAll, describe, expect, it } from 'vitest'
import { SettingsPanel } from '@/entrypoints/options/app'
import {
  createEmptySettingsFormValues,
  type SettingsFormValues,
} from '@/entrypoints/options/form-values'

function TestSettingsPanel() {
  const form = useForm<SettingsFormValues>({
    defaultValues: createEmptySettingsFormValues(),
  })

  return (
    <SettingsPanel
      form={form}
      externalChanged={false}
      message={null}
      tweetImagePreviewOptions={form.getValues('tweetImage')}
      onSubmit={async () => undefined}
      working={null}
    />
  )
}

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: ResizeObserverMock,
  })
})

describe('SettingsPanel tweet image workspace', () => {
  it('renders the preview-first workspace with grouped controls', () => {
    render(<TestSettingsPanel />)

    expect(screen.getByTestId('tweet-image-settings-preview')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-settings-controls')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-theme-group')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-content-group')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-export-group')).toBeInTheDocument()
    expect(screen.queryByText('布局控制')).not.toBeInTheDocument()
  })

  it('shows the new content toggles and removes QR-specific controls', () => {
    render(<TestSettingsPanel />)

    expect(screen.getAllByText('显示链接').length).toBeGreaterThan(0)
    expect(screen.getAllByText('显示数据').length).toBeGreaterThan(0)
    expect(screen.queryByText('显示二维码')).not.toBeInTheDocument()
    expect(screen.queryByText(/二维码/i)).not.toBeInTheDocument()
  })
})
