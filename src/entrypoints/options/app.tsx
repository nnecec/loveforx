import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type BaseSyntheticEvent,
  type ReactNode,
} from 'react'
import { Controller, useForm, useWatch, type UseFormReturn } from 'react-hook-form'
import {
  BarChart3,
  BookOpenText,
  Gem,
  Info,
  Image as ImageIcon,
  Link2,
  MousePointerClick,
  Save,
  Settings2,
  TriangleAlert,
  Type,
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CardDescription,
  CardHeader,
  CardTitle,
  Card,
  CardContent,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { TweetImageSettingsPreview } from '@/components/tweet-image-settings-preview'
import { config } from '@/lib/modifiers'
import type { ModifierConfig } from '@/lib/modifiers'
import { modifierDefinitions } from '@/lib/modifiers/catalog'
import { MODIFIER_STORAGE_KEY } from '@/lib/modifiers/config'
import {
  normalizeTweetImageExportOptions,
  tweetImageClickActions,
  tweetImageTextSizes,
  tweetImageThemePresets,
} from '@/lib/tweet-image/options'
import { TWEET_IMAGE_EXPORT_MODIFIER_ID } from '@/lib/tweet-image/types'
import { cn } from '@/lib/utils'
import {
  createEmptySettingsFormValues,
  createSettingsFormValues,
  normalizeSettingsFormValues,
  type SettingsFormValues,
} from './form-values'

type MenuKey = 'settings' | 'knowledge' | 'service'
type WorkingAction = 'save-settings' | null

interface MenuItem {
  key: MenuKey
  label: string
  description: string
  icon: typeof Settings2
}

interface ChoiceOption {
  value: string
  label: string
  description?: string
}

const menuItems: MenuItem[] = [
  {
    key: 'settings',
    label: '设置',
    description: '浏览增强',
    icon: Settings2,
  },
  {
    key: 'knowledge',
    label: '知识库',
    description: '敬请期待',
    icon: BookOpenText,
  },
  {
    key: 'service',
    label: '服务',
    description: '敬请期待',
    icon: Gem,
  },
]

function isMenuKey(value: string): value is MenuKey {
  return menuItems.some(item => item.key === value)
}

function buildModifierConfigs(values: SettingsFormValues, storedModifiers: ModifierConfig[]) {
  return modifierDefinitions.map(definition => {
    const storedModifier = storedModifiers.find(item => item.id === definition.id)

    return {
      ...storedModifier,
      id: definition.id,
      enabled: values.modifiers[definition.id] ?? definition.defaultEnabled,
      options:
        definition.id === TWEET_IMAGE_EXPORT_MODIFIER_ID
          ? values.tweetImage
          : storedModifier?.options,
    }
  })
}

function getPageMeta(activeMenu: MenuKey) {
  if (activeMenu === 'knowledge') {
    return {
      title: '知识库',
    }
  }

  if (activeMenu === 'service') {
    return {
      title: '服务',
    }
  }

  return {
    title: '设置',
  }
}

function App() {
  const [activeMenu, setActiveMenu] = useState<MenuKey>('settings')
  const [modifierConfigs, setModifierConfigs] = useState<ModifierConfig[]>([])
  const [working, setWorking] = useState<WorkingAction>(null)
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null)
  const [settingsExternalChange, setSettingsExternalChange] = useState(false)
  const [isReady, setIsReady] = useState(false)

  const settingsForm = useForm<SettingsFormValues>({
    defaultValues: createEmptySettingsFormValues(),
  })

  const settingsDirty = settingsForm.formState.isDirty
  const settingsDirtyRef = useRef(settingsDirty)

  useEffect(() => {
    settingsDirtyRef.current = settingsDirty
  }, [settingsDirty])

  const watchedModifiers = useWatch({
    control: settingsForm.control,
    name: 'modifiers',
  })
  const watchedTweetImage = useWatch({
    control: settingsForm.control,
    name: 'tweetImage',
  })

  const enabledModifierCount = useMemo(
    () => Object.values(watchedModifiers ?? {}).filter(Boolean).length,
    [watchedModifiers],
  )

  const pageMeta = useMemo(() => getPageMeta(activeMenu), [activeMenu])

  const syncSettingsForm = useCallback(
    async (respectDirty: boolean) => {
      const storedModifiers = await config.getModifiers()
      const nextValues = createSettingsFormValues(storedModifiers)
      setModifierConfigs(storedModifiers)

      if (respectDirty && settingsDirtyRef.current) {
        setSettingsExternalChange(true)
        return
      }

      settingsForm.reset(nextValues)
      setSettingsExternalChange(false)
    },
    [settingsForm],
  )

  useEffect(() => {
    let cancelled = false

    async function load() {
      const storedModifiers = await config.getModifiers()

      if (cancelled) return

      setModifierConfigs(storedModifiers)
      settingsForm.reset(createSettingsFormValues(storedModifiers))
      setSettingsExternalChange(false)
      setIsReady(true)
    }

    void load()

    const handleStorageChange: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
      changes,
      areaName,
    ) => {
      if (areaName !== 'local') return

      if (changes[MODIFIER_STORAGE_KEY]) {
        void syncSettingsForm(true)
      }
    }

    browser.storage.onChanged.addListener(handleStorageChange)

    return () => {
      cancelled = true
      browser.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [syncSettingsForm, settingsForm])

  const handleSaveSettings = settingsForm.handleSubmit(async values => {
    setWorking('save-settings')
    setSettingsMessage(null)

    try {
      const normalizedValues = normalizeSettingsFormValues(values)
      const nextModifiers = buildModifierConfigs(normalizedValues, modifierConfigs)

      await config.applyModifiers(nextModifiers)
      setModifierConfigs(nextModifiers)
      settingsForm.reset(normalizedValues)
      setSettingsExternalChange(false)
      setSettingsMessage('设置已保存到插件缓存')
    } catch (error) {
      setSettingsMessage(error instanceof Error ? error.message : '设置保存失败')
    } finally {
      setWorking(null)
    }
  })

  if (!isReady) {
    return (
      <main className='flex min-h-screen items-center justify-center bg-muted/30 text-foreground'>
        <div className='flex flex-col items-center gap-3'>
          <Spinner />
          <p className='text-sm text-muted-foreground'>正在加载 options 配置…</p>
        </div>
      </main>
    )
  }

  return (
    <main className='min-h-screen bg-muted/30 text-foreground'>
      <Tabs
        value={activeMenu}
        onValueChange={value => setActiveMenu(isMenuKey(value) ? value : 'settings')}
        className='mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8'
      >
        <section className='rounded-2xl border bg-background px-5 py-5 shadow-sm sm:px-6'>
          <div className='flex flex-col gap-5'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <div className='flex flex-col gap-2'>
                <div className='flex flex-wrap items-center gap-2'>
                  <Badge variant='secondary'>Lovex</Badge>
                  <Badge variant='outline'>{pageMeta.title}</Badge>
                  {activeMenu === 'settings' && settingsDirty ? <Badge>未保存</Badge> : null}
                </div>
                <div className='text-3xl font-semibold tracking-tight'>插件后台</div>
              </div>

              {activeMenu === 'settings' ? (
                <Badge variant='outline'>{enabledModifierCount} 项增强已启用</Badge>
              ) : null}
            </div>

            <TabsList
              variant='line'
              className='w-full justify-start overflow-x-auto'
            >
              {menuItems.map(item => {
                const Icon = item.icon

                return (
                  <TabsTrigger key={item.key} value={item.key} title={item.description}>
                    <Icon />
                    {item.label}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>
        </section>

        <TabsContent value='settings' className='mt-0 flex flex-col gap-6'>
          <SettingsPanel
            form={settingsForm}
            externalChanged={settingsExternalChange}
            message={settingsMessage}
            tweetImagePreviewOptions={watchedTweetImage}
            onSubmit={handleSaveSettings}
            working={working}
          />
        </TabsContent>

        <TabsContent value='knowledge' className='mt-0 flex flex-1 flex-col'>
          <ComingSoonPanel
            icon={BookOpenText}
            title='知识库敬请期待'
            description='知识库功能暂未开放，后续接入后会在这里提供内容沉淀、搜索与管理能力。'
          />
        </TabsContent>

        <TabsContent value='service' className='mt-0 flex flex-1 flex-col'>
          <ComingSoonPanel
            icon={Gem}
            title='服务敬请期待'
            description='服务功能暂未开放，后续会在这里提供连接配置、会员能力与同步管理。'
          />
        </TabsContent>
      </Tabs>
    </main>
  )
}

export function SettingsPanel({
  form,
  externalChanged,
  message,
  tweetImagePreviewOptions,
  onSubmit,
  working,
}: {
  form: UseFormReturn<SettingsFormValues>
  externalChanged: boolean
  message: string | null
  tweetImagePreviewOptions: SettingsFormValues['tweetImage']
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
  working: WorkingAction
}) {
  const isDirty = form.formState.isDirty
  const normalizedPreviewOptions = useMemo(
    () => normalizeTweetImageExportOptions(tweetImagePreviewOptions),
    [tweetImagePreviewOptions],
  )
  const themeOptions = tweetImageThemePresets.map(preset => ({
    value: preset.id,
    label: preset.label,
  }))

  return (
    <form className='flex flex-col gap-6' onSubmit={onSubmit}>
      {externalChanged ? (
        <InlineNotice
          icon={TriangleAlert}
          title='检测到外部更新'
          tone='warning'
        >
          检测到外部 storage 更新，当前页面保留了你的未保存修改；保存后会以当前表单内容为准。
        </InlineNotice>
      ) : null}

      <section className='rounded-2xl border bg-background px-5 py-5 shadow-sm sm:px-6'>
        <div className='flex flex-col gap-4'>
          <div className='flex items-center gap-3'>
            <span className='inline-flex size-10 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground'>
              <Settings2 className='size-4' />
            </span>
            <div className='text-lg font-semibold tracking-tight'>浏览增强</div>
          </div>

          {modifierDefinitions.map((modifier, index) => (
            <div key={modifier.id} className='flex flex-col gap-4'>
              {index > 0 ? <Separator /> : null}
              <Controller
                control={form.control}
                name={`modifiers.${modifier.id}` as const}
                render={({ field }) => (
                  <ToggleRow
                    title={modifier.name}
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          ))}
        </div>
      </section>

      <section className='rounded-2xl border bg-background px-5 py-5 shadow-sm sm:px-6'>
        <div className='grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,400px)] xl:items-start'>
          <div className='order-2 flex flex-col gap-3 xl:order-1'>
            <div className='flex items-center gap-3'>
              <span className='inline-flex size-10 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground'>
                <ImageIcon className='size-4' />
              </span>
              <div className='text-lg font-semibold tracking-tight'>推文图片</div>
            </div>

            <div
              className='flex flex-col gap-4'
              data-testid='tweet-image-settings-controls'
            >
              <ControlGroup
                dataTestId='tweet-image-theme-group'
                icon={ImageIcon}
                title='主题'
              >
                <Controller
                  control={form.control}
                  name='tweetImage.themePresetId'
                  render={({ field }) => (
                    <ChoiceToggleGroup
                      options={themeOptions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </ControlGroup>

              <Separator />

              <ControlGroup
                dataTestId='tweet-image-content-group'
                icon={Type}
                title='内容显示'
              >
                <Controller
                  control={form.control}
                  name='tweetImage.showMetrics'
                  render={({ field }) => (
                    <ToggleRow
                      title='显示数据'
                      checked={Boolean(field.value)}
                      onCheckedChange={field.onChange}
                      icon={BarChart3}
                    />
                  )}
                />

                <Separator />

                <Controller
                  control={form.control}
                  name='tweetImage.showLink'
                  render={({ field }) => (
                    <ToggleRow
                      title='显示链接'
                      checked={Boolean(field.value)}
                      onCheckedChange={field.onChange}
                      icon={Link2}
                    />
                  )}
                />

                <Separator />

                <Controller
                  control={form.control}
                  name='tweetImage.textSize'
                  render={({ field }) => (
                    <LabeledChoiceGroup
                      title='正文字号'
                      options={tweetImageTextSizes}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </ControlGroup>

              <Separator />

              <ControlGroup
                dataTestId='tweet-image-export-group'
                icon={MousePointerClick}
                title='导出行为'
              >
                <Controller
                  control={form.control}
                  name='tweetImage.showButton'
                  render={({ field }) => (
                    <ToggleRow
                      title='显示生图按钮'
                      checked={Boolean(field.value)}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />

                <Separator />

                <Controller
                  control={form.control}
                  name='tweetImage.defaultAction'
                  render={({ field }) => (
                    <LabeledChoiceGroup
                      title='默认动作'
                      options={tweetImageClickActions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </ControlGroup>
            </div>
          </div>

          <aside className='order-1 xl:order-2 xl:sticky xl:top-6'>
            <TweetImageSettingsPreview options={normalizedPreviewOptions} />
          </aside>
        </div>
      </section>

      {message ? (
        <InlineNotice icon={Info} title='保存结果' tone='info'>
          {message}
        </InlineNotice>
      ) : null}

      <StickyToolbar>
        <Button
          type='submit'
          size='lg'
          disabled={!isDirty || working === 'save-settings'}
        >
          <Save data-icon='inline-start' />
          {working === 'save-settings' ? '保存中…' : '保存设置'}
        </Button>
      </StickyToolbar>
    </form>
  )
}

function FieldLabel({
  title,
}: {
  title: string
}) {
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <div className='text-sm font-medium'>{title}</div>
    </div>
  )
}

function ControlGroup({
  children,
  icon: Icon,
  title,
  dataTestId,
}: {
  children: ReactNode
  icon: typeof Settings2
  title: string
  dataTestId?: string
}) {
  return (
    <section className='flex flex-col gap-3' data-testid={dataTestId}>
      <div className='flex items-center gap-3'>
        <span className='inline-flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground'>
          <Icon className='size-4' />
        </span>
        <div className='text-sm font-semibold tracking-tight'>{title}</div>
      </div>
      <div className='flex flex-col gap-3'>
        {children}
      </div>
    </section>
  )
}

function ChoiceToggleGroup({
  options,
  value,
  onChange,
}: {
  options: ChoiceOption[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <ToggleGroup
      type='single'
      variant='outline'
      className='flex w-full flex-wrap'
      value={value}
      onValueChange={nextValue => {
        if (nextValue) {
          onChange(nextValue)
        }
      }}
    >
      {options.map(option => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className='flex-1'
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function LabeledChoiceGroup({
  title,
  options,
  value,
  onChange,
}: {
  title: string
  options: ChoiceOption[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className='flex flex-col gap-2'>
      <FieldLabel title={title} />
      <ChoiceToggleGroup options={options} value={value} onChange={onChange} />
    </div>
  )
}

function ToggleRow({
  title,
  checked,
  onCheckedChange,
  icon: Icon,
}: {
  title: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  icon?: typeof Settings2
}) {
  return (
    <div className='flex items-start justify-between gap-3 rounded-lg bg-muted/30 px-3 py-3'>
      <div className='flex min-w-0 flex-1 gap-3'>
        {Icon ? (
          <span className='mt-0.5 inline-flex size-8 items-center justify-center rounded-md bg-background text-muted-foreground'>
            <Icon className='size-4' />
          </span>
        ) : null}
        <div className='min-w-0'>
          <div className='text-sm font-medium'>{title}</div>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}

function ComingSoonPanel({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Settings2
  title: string
  description: string
}) {
  return (
    <div className='grid flex-1 place-items-center'>
      <Card className='w-full max-w-3xl gap-0 border-dashed'>
        <CardHeader className='items-center gap-4 text-center'>
          <span className='inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
            <Icon className='size-7' />
          </span>
          <Badge variant='secondary'>敬请期待</Badge>
          <div className='flex flex-col gap-2'>
            <CardTitle className='text-2xl tracking-tight'>{title}</CardTitle>
            <CardDescription className='max-w-2xl leading-6'>
              {description}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <InlineNotice icon={Info} title='当前状态' tone='info'>
            当前仅开放“设置”页用于管理浏览增强，后续版本会补齐这里的能力与交互。
          </InlineNotice>
        </CardContent>
      </Card>
    </div>
  )
}

function InlineNotice({
  children,
  icon: Icon,
  title,
  tone,
}: {
  children: ReactNode
  icon: typeof Info
  title: string
  tone: 'info' | 'warning'
}) {
  return (
    <Alert
      className={cn(
        tone === 'warning'
          ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100'
          : undefined,
      )}
    >
      <Icon
        className={cn(
          tone === 'warning' ? 'text-amber-600 dark:text-amber-300' : 'text-muted-foreground',
        )}
      />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription
        className={cn(tone === 'warning' ? 'text-amber-800 dark:text-amber-100' : undefined)}
      >
        {children}
      </AlertDescription>
    </Alert>
  )
}

function StickyToolbar({ children }: { children: ReactNode }) {
  return (
    <div className='sticky bottom-4 z-20'>
      <div className='flex justify-end rounded-2xl border border-border/80 bg-background/95 p-4 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80'>
        <div className='flex flex-wrap gap-3'>
          {children}
        </div>
      </div>
    </div>
  )
}

export default App
