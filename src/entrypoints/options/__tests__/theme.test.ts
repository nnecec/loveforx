import { describe, expect, it } from 'vitest'
import { resolveThemeMode } from '@/entrypoints/options/theme'

describe('resolveThemeMode', () => {
  it('maps system appearance to dark when the OS prefers dark', () => {
    expect(resolveThemeMode('system', true)).toBe('dark')
  })

  it('maps system appearance to light when system prefers light', () => {
    expect(resolveThemeMode('system', false)).toBe('light')
  })

  it('preserves explicit light selection', () => {
    expect(resolveThemeMode('light', true)).toBe('light')
  })

  it('preserves explicit dark selection', () => {
    expect(resolveThemeMode('dark', false)).toBe('dark')
  })
})
