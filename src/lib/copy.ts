import type { AppLanguage } from '@/lib/app-settings'

type ModifierId =
  | 'hide-premium'
  | 'hide-ads'
  | 'auto-expand'
  | 'article-outline'
  | 'scroll-to-top'
  | 'tweet-image-export'

interface ModifierCopy {
  name: string
  description: string
}

export interface AppCopy {
  common: {
    brand: string
    comingSoon: string
    languageNames: Record<AppLanguage, string>
  }
  popup: {
    title: string
    description: string
    quickToggles: string
    moreSettings: string
    loading: string
    toggleError: string
  }
  options: {
    loading: string
    pageTitle: string
    navigation: {
      general: {
        label: string
        description: string
      }
      modifiers: {
        label: string
        description: string
      }
      tweetImage: {
        label: string
        description: string
      }
      knowledge: {
        label: string
        description: string
      }
      service: {
        label: string
        description: string
      }
    }
    generalDescription: string
    modifiersDescription: string
    tweetImageDescription: string
    unsavedBadge: string
    enabledCount: (count: number) => string
    tabs: {
      settings: {
        label: string
        description: string
      }
      knowledge: {
        label: string
        description: string
      }
      service: {
        label: string
        description: string
      }
    }
    pageMeta: {
      settings: string
      knowledge: string
      service: string
    }
    externalUpdateTitle: string
    externalUpdateMessage: string
    browserEnhancements: string
    languageSectionTitle: string
    languageFieldTitle: string
    tweetImageSectionTitle: string
    saveResultTitle: string
    saveSuccess: string
    saveFailure: string
    saveButton: string
    savingButton: string
    knowledgeTitle: string
    knowledgeDescription: string
    serviceTitle: string
    serviceDescription: string
    currentStatusTitle: string
    currentStatusMessage: string
    hero: {
      eyebrow: string
      title: string
      description: string
      stats: {
        enhancements: string
        imageThemes: string
        languages: string
        themeCount: string
        languageCount: string
      }
    }
    appearanceLabel: string
    appearanceOptions: {
      system: string
      light: string
      dark: string
    }
  }
  tweetImage: {
    themeTitle: string
    contentTitle: string
    exportTitle: string
    showMetrics: string
    showLink: string
    textSize: string
    showButton: string
    defaultAction: string
    themes: Record<'x-native' | 'poster-editorial' | 'light-glass', string>
    textSizes: Record<'default' | 'large', string>
    actions: Record<'copy' | 'download', string>
  }
  modifiers: Record<ModifierId, ModifierCopy>
}

const copyByLanguage: Record<AppLanguage, AppCopy> = {
  en: {
    common: {
      brand: 'LoveForX',
      comingSoon: 'Coming soon',
      languageNames: {
        en: 'English',
        zh: 'Chinese',
      },
    },
    popup: {
      title: 'Quick toggles',
      description:
        'Turn feed enhancements on or off right from the extension popup.',
      quickToggles: 'Modifiers',
      moreSettings: 'More settings',
      loading: 'Loading popup…',
      toggleError: 'Could not update this modifier. Please try again.',
    },
    options: {
      loading: 'Loading options…',
      pageTitle: 'Extension settings',
      navigation: {
        general: {
          label: 'General',
          description: 'Language and shared defaults',
        },
        modifiers: {
          label: 'Modifiers',
          description: 'Feed and page behavior',
        },
        tweetImage: {
          label: 'Tweet Image',
          description: 'Output and preview settings',
        },
        knowledge: {
          label: 'Knowledge',
          description: 'Captured content and search',
        },
        service: {
          label: 'Service',
          description: 'Connection and account features',
        },
      },
      generalDescription:
        'Manage interface language and shared extension preferences.',
      modifiersDescription:
        'Control feed-level enhancements and page modifiers.',
      tweetImageDescription:
        'Customize tweet image output and review changes live.',
      unsavedBadge: 'Unsaved',
      enabledCount: count => `${count} enhancements enabled`,
      tabs: {
        settings: {
          label: 'Settings',
          description: 'Feed enhancements',
        },
        knowledge: {
          label: 'Knowledge',
          description: 'Coming soon',
        },
        service: {
          label: 'Service',
          description: 'Coming soon',
        },
      },
      pageMeta: {
        settings: 'Settings',
        knowledge: 'Knowledge',
        service: 'Service',
      },
      externalUpdateTitle: 'External update detected',
      externalUpdateMessage:
        'Storage changed from another extension surface. Your unsaved edits are still here; saving will use the current form values.',
      browserEnhancements: 'Browser enhancements',
      languageSectionTitle: 'Language',
      languageFieldTitle: 'Interface language',
      tweetImageSectionTitle: 'Tweet image',
      saveResultTitle: 'Save result',
      saveSuccess: 'Settings saved to extension storage.',
      saveFailure: 'Failed to save settings.',
      saveButton: 'Save settings',
      savingButton: 'Saving…',
      knowledgeTitle: 'Knowledge is coming soon',
      knowledgeDescription:
        'The knowledge area is not available yet. It will later handle captured content, search, and management workflows.',
      serviceTitle: 'Service is coming soon',
      serviceDescription:
        'The service area is not available yet. It will later handle connection setup, membership capabilities, and sync management.',
      currentStatusTitle: 'Current status',
      currentStatusMessage:
        'Only the Settings area is available today. Knowledge and Service will be added in a later release.',
      hero: {
        eyebrow: 'LoveForX Options',
        title: 'LoveForX Options',
        description:
          'Edit the language, browser modifiers, and tweet image presets inside a single editorial surface.',
        stats: {
          enhancements: 'Enhancements',
          imageThemes: 'Image themes',
          languages: 'Languages',
          themeCount: '3',
          languageCount: '2',
        },
      },
      appearanceLabel: 'Appearance',
      appearanceOptions: {
        system: 'System',
        light: 'Light',
        dark: 'Dark',
      },
    },
    tweetImage: {
      themeTitle: 'Theme',
      contentTitle: 'Content',
      exportTitle: 'Export behavior',
      showMetrics: 'Show metrics',
      showLink: 'Show link',
      textSize: 'Body text size',
      showButton: 'Show image button',
      defaultAction: 'Default action',
      themes: {
        'x-native': 'X Native',
        'poster-editorial': 'Poster Editorial',
        'light-glass': 'Light Glass',
      },
      textSizes: {
        default: 'Default',
        large: 'Large',
      },
      actions: {
        copy: 'Copy image',
        download: 'Download image',
      },
    },
    modifiers: {
      'hide-premium': {
        name: 'Hide Premium',
        description:
          'Reduce or remove Premium upsells in the feed and sidebar.',
      },
      'hide-ads': {
        name: 'Hide ads',
        description:
          'Reduce promoted content in the timeline and search results.',
      },
      'auto-expand': {
        name: 'Auto expand',
        description: 'Automatically expand collapsed tweet text when possible.',
      },
      'article-outline': {
        name: 'Article outline',
        description:
          'Generate a sidebar outline for long-form posts and articles.',
      },
      'scroll-to-top': {
        name: 'Scroll to top',
        description:
          'Add a floating shortcut to jump back to the top of the page.',
      },
      'tweet-image-export': {
        name: 'Tweet image',
        description: 'Generate shareable tweet cards you can copy or download.',
      },
    },
  },
  zh: {
    common: {
      brand: 'LoveForX',
      comingSoon: '敬请期待',
      languageNames: {
        en: '英文',
        zh: '中文',
      },
    },
    popup: {
      title: '快捷开关',
      description: '在插件弹窗里直接切换各个浏览增强开关。',
      quickToggles: '增强列表',
      moreSettings: '更多设置',
      loading: '正在加载弹窗…',
      toggleError: '更新增强开关失败，请稍后重试。',
    },
    options: {
      loading: '正在加载 options 配置…',
      pageTitle: '插件后台',
      navigation: {
        general: {
          label: '通用',
          description: '语言与共享默认项',
        },
        modifiers: {
          label: '增强功能',
          description: '信息流与页面行为',
        },
        tweetImage: {
          label: '推文图片',
          description: '导出与预览设置',
        },
        knowledge: {
          label: '知识库',
          description: '内容沉淀与搜索',
        },
        service: {
          label: '服务',
          description: '连接与账号能力',
        },
      },
      generalDescription: '管理界面语言以及插件共享设置。',
      modifiersDescription: '集中控制信息流增强和页面 modifier。',
      tweetImageDescription: '调整推文图片导出样式，并实时查看预览效果。',
      unsavedBadge: '未保存',
      enabledCount: count => `${count} 项增强已启用`,
      tabs: {
        settings: {
          label: '设置',
          description: '浏览增强',
        },
        knowledge: {
          label: '知识库',
          description: '敬请期待',
        },
        service: {
          label: '服务',
          description: '敬请期待',
        },
      },
      pageMeta: {
        settings: '设置',
        knowledge: '知识库',
        service: '服务',
      },
      externalUpdateTitle: '检测到外部更新',
      externalUpdateMessage:
        '检测到其他插件界面写入了 storage。你当前的未保存修改仍会保留；点击保存后会以当前表单内容为准。',
      browserEnhancements: '浏览增强',
      languageSectionTitle: '语言',
      languageFieldTitle: '界面语言',
      tweetImageSectionTitle: '推文图片',
      saveResultTitle: '保存结果',
      saveSuccess: '设置已保存到插件缓存。',
      saveFailure: '设置保存失败。',
      saveButton: '保存设置',
      savingButton: '保存中…',
      knowledgeTitle: '知识库敬请期待',
      knowledgeDescription:
        '知识库功能暂未开放，后续会在这里提供内容沉淀、搜索与管理能力。',
      serviceTitle: '服务敬请期待',
      serviceDescription:
        '服务功能暂未开放，后续会在这里提供连接配置、会员能力与同步管理。',
      currentStatusTitle: '当前状态',
      currentStatusMessage:
        '当前仅开放“设置”页用于管理浏览增强，后续版本会补齐这里的能力与交互。',
      hero: {
        eyebrow: 'LoveForX 设置',
        title: 'LoveForX 设置',
        description: '设置界面语言、浏览增强和推文图片预设',
        stats: {
          enhancements: '增强功能',
          imageThemes: '图片主题',
          languages: '语言',
          themeCount: '3',
          languageCount: '2',
        },
      },
      appearanceLabel: '外观',
      appearanceOptions: {
        system: '随系统',
        light: '明亮',
        dark: '暗色',
      },
    },
    tweetImage: {
      themeTitle: '主题',
      contentTitle: '内容显示',
      exportTitle: '导出行为',
      showMetrics: '显示数据',
      showLink: '显示链接',
      textSize: '正文字号',
      showButton: '显示生图按钮',
      defaultAction: '默认动作',
      themes: {
        'x-native': 'X 原生',
        'poster-editorial': '海报风格',
        'light-glass': '轻玻璃',
      },
      textSizes: {
        default: '标准',
        large: '放大',
      },
      actions: {
        copy: '复制图片',
        download: '下载图片',
      },
    },
    modifiers: {
      'hide-premium': {
        name: '隐藏 Premium',
        description: '弱化或移除时间线和侧栏中的 Premium 推广入口。',
      },
      'hide-ads': {
        name: '隐藏推广',
        description: '减少时间线和搜索结果中的广告内容。',
      },
      'auto-expand': {
        name: '自动展开',
        description: '自动展开部分折叠内容，减少额外点击。',
      },
      'article-outline': {
        name: '文章大纲',
        description: '为长文和结构化帖子生成侧栏大纲，提升阅读效率。',
      },
      'scroll-to-top': {
        name: '返回顶部',
        description: '新增一个悬浮入口，快速回到页面顶部。',
      },
      'tweet-image-export': {
        name: '推文图片',
        description: '为推文生成图文卡片，可复制图片或下载到本地。',
      },
    },
  },
}

export function getAppCopy(language: AppLanguage): AppCopy {
  return copyByLanguage[language]
}

export function getModifierCopy(
  language: AppLanguage,
  modifierId: string,
): ModifierCopy {
  const localized = copyByLanguage[language].modifiers[modifierId as ModifierId]

  if (localized) {
    return localized
  }

  return {
    name: modifierId,
    description: modifierId,
  }
}
