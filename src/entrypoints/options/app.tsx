import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { TweetImageSettingsPreview } from "@/components/tweet-image-settings-preview";
import {
  APP_SETTINGS_STORAGE_KEY,
  appSettings,
  defaultAppSettings,
  type AppAppearance,
  type AppLanguage,
} from "@/lib/app-settings";
import { getAppCopy, getModifierCopy, type AppCopy } from "@/lib/copy";
import { config } from "@/lib/modifiers";
import type { ModifierConfig } from "@/lib/modifiers";
import { modifierDefinitions } from "@/lib/modifiers/catalog";
import { MODIFIER_STORAGE_KEY } from "@/lib/modifiers/config";
import { normalizeTweetImageExportOptions } from "@/lib/tweet-image/options";
import { TWEET_IMAGE_EXPORT_MODIFIER_ID } from "@/lib/tweet-image/types";
import { cn } from "@/lib/utils";
import {
  createEmptySettingsFormValues,
  createSettingsFormValues,
  normalizeSettingsFormValues,
  type SettingsFormValues,
} from "./form-values";
import { AppearanceToggle, type AppearanceOption } from "./appearance-toggle";
import { OptionsHero } from "./editorial-sections";
import { applyThemeMode, resolveThemeMode } from "./theme";

interface ChoiceOption {
  value: string;
  label: string;
}

function createThemeOptions(copy: AppCopy): ChoiceOption[] {
  return [
    {
      value: "x-native",
      label: copy.tweetImage.themes["x-native"],
    },
    {
      value: "poster-editorial",
      label: copy.tweetImage.themes["poster-editorial"],
    },
    {
      value: "light-glass",
      label: copy.tweetImage.themes["light-glass"],
    },
  ];
}

function createTextSizeOptions(copy: AppCopy): ChoiceOption[] {
  return [
    {
      value: "default",
      label: copy.tweetImage.textSizes.default,
    },
    {
      value: "large",
      label: copy.tweetImage.textSizes.large,
    },
  ];
}

function createActionOptions(copy: AppCopy): ChoiceOption[] {
  return [
    {
      value: "copy",
      label: copy.tweetImage.actions.copy,
    },
    {
      value: "download",
      label: copy.tweetImage.actions.download,
    },
  ];
}

function createLanguageOptions(copy: AppCopy): ChoiceOption[] {
  return [
    {
      value: "en",
      label: copy.common.languageNames.en,
    },
    {
      value: "zh",
      label: copy.common.languageNames.zh,
    },
  ];
}

function createAppearanceOptions(copy: AppCopy): AppearanceOption[] {
  return [
    {
      value: "system",
      label: copy.options.appearanceOptions.system,
    },
    {
      value: "light",
      label: copy.options.appearanceOptions.light,
    },
    {
      value: "dark",
      label: copy.options.appearanceOptions.dark,
    },
  ];
}

function buildModifierConfigs(values: SettingsFormValues, storedModifiers: ModifierConfig[]) {
  return modifierDefinitions.map((definition) => {
    const storedModifier = storedModifiers.find((item) => item.id === definition.id);

    return {
      ...storedModifier,
      id: definition.id,
      enabled: values.modifiers[definition.id] ?? definition.defaultEnabled,
      options:
        definition.id === TWEET_IMAGE_EXPORT_MODIFIER_ID
          ? values.tweetImage
          : storedModifier?.options,
    };
  });
}

export function GeneralPane({
  copy,
  form,
  language,
  tweetImagePreviewOptions,
}: {
  copy: AppCopy;
  form: UseFormReturn<SettingsFormValues>;
  language: AppLanguage;
  tweetImagePreviewOptions: SettingsFormValues["tweetImage"];
}) {
  const languageOptions = useMemo(() => createLanguageOptions(copy), [copy]);
  const normalizedPreviewOptions = useMemo(
    () => normalizeTweetImageExportOptions(tweetImagePreviewOptions),
    [tweetImagePreviewOptions],
  );
  const shouldShowTweetImageWorkspace = normalizedPreviewOptions.showButton;
  const themeOptions = useMemo(() => createThemeOptions(copy), [copy]);
  const textSizeOptions = useMemo(() => createTextSizeOptions(copy), [copy]);
  const actionOptions = useMemo(() => createActionOptions(copy), [copy]);

  return (
    <div data-testid="general-settings-pane" className="grid gap-6">
      <Card data-testid="general-language-group">
        <CardHeader>
          <CardTitle>{copy.options.languageSectionTitle}</CardTitle>
          <CardDescription className="max-w-2xl">
            {copy.options.navigation.general.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldSet>
            <FieldLegend className="sr-only">{copy.options.languageSectionTitle}</FieldLegend>
            <FieldGroup className="overflow-hidden bg-background">
              <Controller
                control={form.control}
                name="language"
                render={({ field, fieldState }) => (
                  <Field orientation="responsive" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>
                        {copy.options.languageFieldTitle}
                      </FieldLabel>
                      {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                    </FieldContent>
                    <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {languageOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </FieldGroup>
          </FieldSet>
        </CardContent>
      </Card>

      <Card data-testid="general-modifiers-group">
        <CardHeader>
          <CardTitle>{copy.options.browserEnhancements}</CardTitle>
          <CardDescription className="max-w-2xl">
            {copy.options.modifiersDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldSet>
            <FieldLegend className="sr-only">{copy.options.browserEnhancements}</FieldLegend>
            <FieldGroup className="overflow-hidden bg-background">
              {modifierDefinitions.map((modifier) => {
                const modifierCopy = getModifierCopy(language, modifier.id);

                return (
                  <Controller
                    key={modifier.id}
                    control={form.control}
                    name={`modifiers.${modifier.id}` as const}
                    render={({ field, fieldState }) => {
                      const labelId = `${field.name}-label`;

                      return (
                        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                          <FieldContent>
                            <FieldLabel id={labelId} htmlFor={field.name}>
                              {modifierCopy.name}
                            </FieldLabel>
                            <FieldDescription>{modifierCopy.description}</FieldDescription>
                            {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                          </FieldContent>
                          <Switch
                            id={field.name}
                            name={field.name}
                            checked={Boolean(field.value)}
                            onCheckedChange={field.onChange}
                            aria-labelledby={labelId}
                            aria-invalid={fieldState.invalid}
                          />
                        </Field>
                      );
                    }}
                  />
                );
              })}
            </FieldGroup>
          </FieldSet>
        </CardContent>
      </Card>

      <Card data-testid="general-tweet-image-group">
        <CardHeader>
          <CardTitle>{copy.tweetImage.showButton}</CardTitle>
          <CardDescription>{copy.options.tweetImageDescription}</CardDescription>
          <CardAction>
            <Controller
              control={form.control}
              name="tweetImage.showButton"
              render={({ field, fieldState }) => {
                const labelId = `${field.name}-label`;

                return (
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldLabel id={labelId} htmlFor={field.name}>
                        {copy.tweetImage.showButton}
                      </FieldLabel>
                      {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                    </FieldContent>
                    <Switch
                      id={field.name}
                      name={field.name}
                      checked={Boolean(field.value)}
                      onCheckedChange={field.onChange}
                      aria-labelledby={labelId}
                      aria-invalid={fieldState.invalid}
                    />
                  </Field>
                );
              }}
            />
          </CardAction>
        </CardHeader>
        {shouldShowTweetImageWorkspace ? (
          <CardContent className="grid gap-5 xl:grid-cols-[minmax(220px,260px)_minmax(0,1fr)] xl:items-start">
            <FieldSet data-testid="tweet-image-settings-controls">
              <FieldLegend className="sr-only">{copy.options.tweetImageSectionTitle}</FieldLegend>
              <FieldGroup className="overflow-hidden bg-background">
                <Controller
                  control={form.control}
                  name="tweetImage.themePresetId"
                  render={({ field, fieldState }) => (
                    <Field orientation="responsive" data-invalid={fieldState.invalid}>
                      <FieldContent>
                        <FieldLabel htmlFor={field.name}>{copy.tweetImage.themeTitle}</FieldLabel>
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </FieldContent>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {themeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="tweetImage.showMetrics"
                  render={({ field, fieldState }) => {
                    const labelId = `${field.name}-label`;

                    return (
                      <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                        <FieldContent>
                          <FieldLabel id={labelId} htmlFor={field.name}>
                            {copy.tweetImage.showMetrics}
                          </FieldLabel>
                          {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                        </FieldContent>
                        <Switch
                          id={field.name}
                          name={field.name}
                          checked={Boolean(field.value)}
                          onCheckedChange={field.onChange}
                          aria-labelledby={labelId}
                          aria-invalid={fieldState.invalid}
                        />
                      </Field>
                    );
                  }}
                />

                <Controller
                  control={form.control}
                  name="tweetImage.showLink"
                  render={({ field, fieldState }) => {
                    const labelId = `${field.name}-label`;

                    return (
                      <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                        <FieldContent>
                          <FieldLabel id={labelId} htmlFor={field.name}>
                            {copy.tweetImage.showLink}
                          </FieldLabel>
                          {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                        </FieldContent>
                        <Switch
                          id={field.name}
                          name={field.name}
                          checked={Boolean(field.value)}
                          onCheckedChange={field.onChange}
                          aria-labelledby={labelId}
                          aria-invalid={fieldState.invalid}
                        />
                      </Field>
                    );
                  }}
                />

                <Controller
                  control={form.control}
                  name="tweetImage.textSize"
                  render={({ field, fieldState }) => (
                    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                      <FieldContent>
                        <FieldLabel htmlFor={field.name}>{copy.tweetImage.textSize}</FieldLabel>
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </FieldContent>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {textSizeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="tweetImage.defaultAction"
                  render={({ field, fieldState }) => (
                    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                      <FieldContent>
                        <FieldLabel htmlFor={field.name}>{copy.tweetImage.defaultAction}</FieldLabel>
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </FieldContent>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {actionOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />
              </FieldGroup>
            </FieldSet>

            <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
              <TweetImageSettingsPreview options={normalizedPreviewOptions} />
            </div>
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}

function buildHeroStats(copy: AppCopy, enabledModifierCount: number) {
  return [
    {
      label: copy.options.hero.stats.enhancements,
      value: enabledModifierCount,
    },
    {
      label: copy.options.hero.stats.imageThemes,
      value: copy.options.hero.stats.themeCount,
    },
    {
      label: copy.options.hero.stats.languages,
      value: copy.options.hero.stats.languageCount,
    },
  ];
}

function App() {
  const [modifierConfigs, setModifierConfigs] = useState<ModifierConfig[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const lastAppliedSignatureRef = useRef<string | null>(null);

  const settingsForm = useForm<SettingsFormValues>({
    defaultValues: createEmptySettingsFormValues(),
  });

  const watchedLanguage = useWatch({
    control: settingsForm.control,
    name: "language",
  });
  const watchedAppearance = useWatch({
    control: settingsForm.control,
    name: "appearance",
  });
  const watchedModifiers = useWatch({
    control: settingsForm.control,
    name: "modifiers",
  });
  const watchedTweetImage = useWatch({
    control: settingsForm.control,
    name: "tweetImage",
  });

  const language = watchedLanguage ?? defaultAppSettings.language;
  const appearance = watchedAppearance ?? defaultAppSettings.appearance;
  const copy = useMemo(() => getAppCopy(language), [language]);
  const appearanceOptions = useMemo(() => createAppearanceOptions(copy), [copy]);
  const enabledModifierCount = useMemo(
    () => Object.values(watchedModifiers ?? {}).filter(Boolean).length,
    [watchedModifiers],
  );

  const heroStats = useMemo(
    () => buildHeroStats(copy, enabledModifierCount),
    [copy, enabledModifierCount],
  );

  useEffect(() => {
    applyThemeMode(
      resolveThemeMode(appearance, window.matchMedia("(prefers-color-scheme: dark)").matches),
    );
  }, [appearance]);

  const buildSettingsSignature = useCallback((values: SettingsFormValues) => {
    return JSON.stringify(normalizeSettingsFormValues(values));
  }, []);

  const syncSettingsForm = useCallback(async () => {
    const [storedModifiers, storedAppSettings] = await Promise.all([
      config.getModifiers(),
      appSettings.get(),
    ]);
    const nextValues = createSettingsFormValues(
      storedModifiers,
      storedAppSettings.language,
      storedAppSettings.appearance,
    );

    setModifierConfigs(storedModifiers);
    lastAppliedSignatureRef.current = buildSettingsSignature(nextValues);
    settingsForm.reset(nextValues);
  }, [buildSettingsSignature, settingsForm]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [storedModifiers, storedAppSettings] = await Promise.all([
        config.getModifiers(),
        appSettings.get(),
      ]);

      if (cancelled) return;

      setModifierConfigs(storedModifiers);
      const nextValues = createSettingsFormValues(
        storedModifiers,
        storedAppSettings.language,
        storedAppSettings.appearance,
      );
      lastAppliedSignatureRef.current = buildSettingsSignature(nextValues);
      settingsForm.reset(nextValues);
      setIsReady(true);
    }

    void load();

    const handleStorageChange: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
      changes,
      areaName,
    ) => {
      if (areaName !== "local") return;

      if (changes[MODIFIER_STORAGE_KEY] || changes[APP_SETTINGS_STORAGE_KEY]) {
        void syncSettingsForm();
      }
    };

    browser.storage.onChanged.addListener(handleStorageChange);

    return () => {
      cancelled = true;
      browser.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [buildSettingsSignature, settingsForm, syncSettingsForm]);

  useEffect(() => {
    if (!isReady) return;

    const currentValues = normalizeSettingsFormValues(settingsForm.getValues());
    const signature = buildSettingsSignature(currentValues);

    if (signature === lastAppliedSignatureRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      const nextModifiers = buildModifierConfigs(currentValues, modifierConfigs);

      void Promise.all([
        config.applyModifiers(nextModifiers),
        appSettings.update({
          language: currentValues.language,
          appearance: currentValues.appearance,
        }),
      ])
        .then(() => {
          lastAppliedSignatureRef.current = signature;
          setModifierConfigs(nextModifiers);
          setSaveError(null);
        })
        .catch((error) => {
          setSaveError(error instanceof Error ? error.message : copy.options.saveFailure);
        });
    }, 120);

    return () => {
      clearTimeout(timer);
    };
  }, [
    buildSettingsSignature,
    copy.options.saveFailure,
    isReady,
    language,
    modifierConfigs,
    settingsForm,
    watchedLanguage,
    watchedAppearance,
    watchedModifiers,
    watchedTweetImage,
  ]);

  if (!isReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/30 text-foreground">
        <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
          <Spinner />
          <p className="text-sm text-muted-foreground">{copy.options.loading}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 lg:px-6">
        <OptionsHero
          eyebrow={copy.options.hero.eyebrow}
          title={copy.options.hero.title}
          description={copy.options.hero.description}
          stats={heroStats}
        >
          <div className="flex flex-col items-stretch gap-4 sm:items-start lg:items-end">
            <Controller
              control={settingsForm.control}
              name="appearance"
              render={({ field }) => (
                <AppearanceToggle
                  label={copy.options.appearanceLabel}
                  options={appearanceOptions}
                  value={field.value as AppAppearance}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </OptionsHero>

        <GeneralPane
          copy={copy}
          form={settingsForm}
          language={language}
          tweetImagePreviewOptions={watchedTweetImage}
        />

        {saveError ? (
          <div className="mx-0">
            <InlineNotice icon={Info} title={copy.options.saveResultTitle} tone="warning">
              {saveError}
            </InlineNotice>
          </div>
        ) : null}
      </div>
    </main>
  );
}

function InlineNotice({
  children,
  icon: Icon,
  title,
  tone,
}: {
  children: ReactNode;
  icon: typeof Info;
  title: string;
  tone: "info" | "warning";
}) {
  return (
    <Alert
      className={cn(
        tone === "warning"
          ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
          : undefined,
      )}
    >
      <Icon
        className={cn(
          tone === "warning" ? "text-amber-600 dark:text-amber-300" : "text-muted-foreground",
        )}
      />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription
        className={cn(tone === "warning" ? "text-amber-800 dark:text-amber-100" : undefined)}
      >
        {children}
      </AlertDescription>
    </Alert>
  );
}

export default App;
