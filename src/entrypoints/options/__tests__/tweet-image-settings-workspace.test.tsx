import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { useForm } from 'react-hook-form'
import { GeneralPane } from '@/entrypoints/options/app'
import { AppearanceToggle } from '@/entrypoints/options/appearance-toggle'
import { OptionsHero } from '@/entrypoints/options/editorial-sections'
import {
  createEmptySettingsFormValues,
  type SettingsFormValues,
} from '@/entrypoints/options/form-values'
import { getAppCopy } from '@/lib/copy'
import { modifierDefinitions } from '@/lib/modifiers/catalog'

function TestGeneralPane() {
  const form = useForm<SettingsFormValues>({
    defaultValues: createEmptySettingsFormValues(),
  })

  return (
    <GeneralPane
      copy={getAppCopy('en')}
      form={form}
      language='en'
      tweetImagePreviewOptions={form.getValues('tweetImage')}
    />
  )
}

function HiddenTweetImageWorkspaceGeneralPane() {
  const defaultValues = createEmptySettingsFormValues()
  const form = useForm<SettingsFormValues>({
    defaultValues: {
      ...defaultValues,
      tweetImage: {
        ...defaultValues.tweetImage,
        showButton: false,
      },
    },
  })

  return (
    <GeneralPane
      copy={getAppCopy('en')}
      form={form}
      language='en'
      tweetImagePreviewOptions={form.getValues('tweetImage')}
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

afterEach(() => {
  cleanup()
})

describe('Options general pane', () => {
  it('uses enabled defaults for all browser enhancements and the image button', () => {
    const values = createEmptySettingsFormValues()

    expect(
      modifierDefinitions.every(definition => values.modifiers[definition.id] === true),
    ).toBe(true)
    expect(values.tweetImage.showButton).toBe(true)
  })

  it('renders the editorial hero with hero copy', () => {
    const copy = getAppCopy('en')

    render(
      <OptionsHero
        eyebrow={copy.options.hero.eyebrow}
        title={copy.options.hero.title}
        description={copy.options.hero.description}
        stats={[
          { label: copy.options.hero.stats.enhancements, value: 3 },
          { label: copy.options.hero.stats.imageThemes, value: copy.options.hero.stats.themeCount },
          { label: copy.options.hero.stats.languages, value: copy.options.hero.stats.languageCount },
        ]}
      />,
    )

    expect(screen.getByTestId('options-hero')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: copy.options.hero.title })).toBeInTheDocument()
  })

  it('renders language, modifier, and tweet image groups inside general', () => {
    render(<TestGeneralPane />)

    expect(screen.getByTestId('general-settings-pane')).toBeInTheDocument()
    expect(screen.getByTestId('general-language-group')).toBeInTheDocument()
    expect(screen.getByTestId('general-modifiers-group')).toBeInTheDocument()
    expect(screen.getByTestId('general-tweet-image-group')).toBeInTheDocument()
    expect(screen.getByTestId('tweet-image-settings-preview')).toBeInTheDocument()
  })

  it('shows compact content controls and removes QR-specific controls', () => {
    render(<TestGeneralPane />)

    expect(screen.getAllByText('Show link').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Show metrics').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('switch', { name: 'Show link' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('switch', { name: 'Show metrics' }).length).toBeGreaterThan(0)
    expect(screen.queryByText('Show QR code')).not.toBeInTheDocument()
    expect(screen.queryByText(/QR code/i)).not.toBeInTheDocument()
  })

  it('hides tweet image settings controls and preview when the button is disabled', () => {
    render(<HiddenTweetImageWorkspaceGeneralPane />)

    expect(screen.getByTestId('general-tweet-image-group')).toBeInTheDocument()
    expect(screen.queryByTestId('tweet-image-settings-controls')).not.toBeInTheDocument()
    expect(screen.queryByTestId('tweet-image-settings-preview')).not.toBeInTheDocument()
  })

  it('renders the appearance select with options', () => {
    const copy = getAppCopy('en')
    render(
      <AppearanceToggle
        label={copy.options.appearanceLabel}
        value='system'
        options={[
          { value: 'system', label: copy.options.appearanceOptions.system },
          { value: 'light', label: copy.options.appearanceOptions.light },
          { value: 'dark', label: copy.options.appearanceOptions.dark },
        ]}
        onChange={() => undefined}
      />,
    )

    expect(screen.getByTestId('appearance-toggle')).toBeInTheDocument()
    expect(screen.getByText(copy.options.appearanceOptions.system)).toBeInTheDocument()
    expect(
      screen.getByRole('combobox', { name: copy.options.appearanceLabel }),
    ).toBeInTheDocument()
  })
})
