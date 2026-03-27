import { useEffect, useMemo, useState } from 'react'
import { Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import {
  APP_SETTINGS_STORAGE_KEY,
  appSettings,
  defaultAppSettings,
  type AppLanguage,
} from '@/lib/app-settings'
import { getAppCopy, getModifierCopy } from '@/lib/copy'
import { config, type ModifierConfig } from '@/lib/modifiers'
import { modifierDefinitions } from '@/lib/modifiers/catalog'
import { MODIFIER_STORAGE_KEY } from '@/lib/modifiers/config'

function createModifierStateMap(modifiers: ModifierConfig[]) {
  return Object.fromEntries(
    modifierDefinitions.map(definition => {
      const storedModifier = modifiers.find(item => item.id === definition.id)
      return [definition.id, storedModifier?.enabled ?? definition.defaultEnabled]
    }),
  ) as Record<string, boolean>
}

function App() {
  const [language, setLanguage] = useState<AppLanguage>(defaultAppSettings.language)
  const [modifierState, setModifierState] = useState<Record<string, boolean>>({})
  const [workingModifierId, setWorkingModifierId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  const copy = useMemo(() => getAppCopy(language), [language])

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [storedModifiers, storedAppSettings] = await Promise.all([
        config.getModifiers(),
        appSettings.get(),
      ])

      if (cancelled) return

      setModifierState(createModifierStateMap(storedModifiers))
      setLanguage(storedAppSettings.language)
      setIsReady(true)
    }

    void load()

    const handleStorageChange: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
      changes,
      areaName,
    ) => {
      if (areaName !== 'local') return

      if (changes[MODIFIER_STORAGE_KEY]) {
        const nextValue = changes[MODIFIER_STORAGE_KEY].newValue

        if (Array.isArray(nextValue)) {
          setModifierState(createModifierStateMap(nextValue as ModifierConfig[]))
        }
      }

      if (changes[APP_SETTINGS_STORAGE_KEY]) {
        const nextValue = changes[APP_SETTINGS_STORAGE_KEY].newValue as
          | { language?: AppLanguage }
          | undefined

        setLanguage(nextValue?.language === 'zh' ? 'zh' : 'en')
      }
    }

    browser.storage.onChanged.addListener(handleStorageChange)

    return () => {
      cancelled = true
      browser.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [])

  const handleOpenOptions = async () => {
    await browser.runtime.openOptionsPage()
  }

  const handleToggleModifier = async (id: string, enabled: boolean) => {
    const previousValue = modifierState[id]

    setWorkingModifierId(id)
    setErrorMessage(null)
    setModifierState(current => ({
      ...current,
      [id]: enabled,
    }))

    try {
      await config.setModifier(id, enabled)
    } catch {
      setModifierState(current => ({
        ...current,
        [id]: previousValue,
      }))
      setErrorMessage(copy.popup.toggleError)
    } finally {
      setWorkingModifierId(current => (current === id ? null : current))
    }
  }

  if (!isReady) {
    return (
      <main className='flex min-h-[280px] w-[320px] items-center justify-center bg-background p-4 text-foreground'>
        <div className='flex flex-col items-center gap-3'>
          <Spinner />
          <p className='text-sm text-muted-foreground'>{copy.popup.loading}</p>
        </div>
      </main>
    )
  }

  return (
    <main className='w-[320px] bg-background p-3 text-foreground'>
      <div className='flex flex-col gap-3'>
        <header className='flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-3 py-2.5'>
          <div className='text-sm font-semibold tracking-[0.18em] text-foreground/90'>
            LoveForX
          </div>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-8 rounded-full'
            aria-label={copy.popup.moreSettings}
            title={copy.popup.moreSettings}
            onClick={handleOpenOptions}
          >
            <Settings2 className='size-4' />
          </Button>
        </header>

        <section className='rounded-2xl border bg-background'>
          <div className='flex flex-col px-3 py-1'>
            {modifierDefinitions.map((definition, index) => {
              const modifierCopy = getModifierCopy(language, definition.id)

              return (
                <div key={definition.id} className='flex flex-col'>
                  {index > 0 ? <Separator /> : null}
                  <div className='flex items-center justify-between gap-3 py-2.5'>
                    <div className='min-w-0 flex-1 pr-2 text-sm font-medium'>
                      {modifierCopy.name}
                    </div>
                    <Switch
                      checked={Boolean(modifierState[definition.id])}
                      disabled={workingModifierId === definition.id}
                      onCheckedChange={checked => {
                        void handleToggleModifier(definition.id, checked)
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {errorMessage ? (
          <div className='rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive'>
            {errorMessage}
          </div>
        ) : null}
      </div>
    </main>
  )
}

export default App
