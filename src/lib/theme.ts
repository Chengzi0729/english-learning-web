// 外观主题预设：通过覆盖 CSS 变量实时换肤，选择结果持久化到 localStorage。
// 变量名与 src/tailwind-theme.css 的 :root 保持一致。
// 彩色主题（品牌色）与明暗模式（表面色）解耦：暗色下不覆盖浅色表面变量。

export interface ThemePreset {
  id: string;
  name: string;
  /** 预览色板（主色 / 强调色），用于设置页色块展示 */
  swatch: { primary: string; accent: string };
  /** 需要覆盖的 CSS 变量 → hsl() 值 */
  variables: Record<string, string>;
}

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'english-learning-web:theme';
const MODE_KEY = 'english-learning-web:mode';

export const DEFAULT_THEME_ID = 'teal';

/** 暗色模式下跳过、交由 html.dark 表面变量接管的浅色变量 */
const SURFACE_VARS = new Set([
  '--background',
  '--sidebar',
  '--secondary',
  '--secondary-foreground',
  '--sidebar-accent',
  '--sidebar-accent-foreground',
]);

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'teal',
    name: '青绿学院',
    swatch: { primary: '#0F766E', accent: '#D97706' },
    variables: {
      '--primary': 'hsl(175 77% 26%)',
      '--primary-foreground': 'hsl(0 0% 100%)',
      '--secondary': 'hsl(175 40% 93%)',
      '--secondary-foreground': 'hsl(175 55% 20%)',
      '--accent': 'hsl(32 95% 43%)',
      '--accent-foreground': 'hsl(0 0% 100%)',
      '--background': 'hsl(174 28% 96%)',
      '--sidebar': 'hsl(0 0% 100%)',
      '--sidebar-accent': 'hsl(175 30% 93%)',
      '--sidebar-accent-foreground': 'hsl(175 60% 20%)',
      '--ring': 'hsl(175 77% 26%)',
    },
  },
  {
    id: 'blue',
    name: '深海蓝',
    swatch: { primary: '#2563EB', accent: '#F59E0B' },
    variables: {
      '--primary': 'hsl(221 83% 53%)',
      '--primary-foreground': 'hsl(0 0% 100%)',
      '--secondary': 'hsl(221 40% 94%)',
      '--secondary-foreground': 'hsl(221 55% 28%)',
      '--accent': 'hsl(32 95% 43%)',
      '--accent-foreground': 'hsl(0 0% 100%)',
      '--background': 'hsl(220 30% 97%)',
      '--sidebar': 'hsl(0 0% 100%)',
      '--sidebar-accent': 'hsl(221 30% 93%)',
      '--sidebar-accent-foreground': 'hsl(221 60% 24%)',
      '--ring': 'hsl(221 83% 53%)',
    },
  },
  {
    id: 'violet',
    name: '紫罗兰',
    swatch: { primary: '#7C3AED', accent: '#DB2777' },
    variables: {
      '--primary': 'hsl(262 83% 58%)',
      '--primary-foreground': 'hsl(0 0% 100%)',
      '--secondary': 'hsl(262 35% 94%)',
      '--secondary-foreground': 'hsl(262 50% 30%)',
      '--accent': 'hsl(339 82% 51%)',
      '--accent-foreground': 'hsl(0 0% 100%)',
      '--background': 'hsl(260 30% 97%)',
      '--sidebar': 'hsl(0 0% 100%)',
      '--sidebar-accent': 'hsl(262 30% 94%)',
      '--sidebar-accent-foreground': 'hsl(262 60% 26%)',
      '--ring': 'hsl(262 83% 58%)',
    },
  },
  {
    id: 'forest',
    name: '墨绿书卷',
    swatch: { primary: '#4D7C0F', accent: '#B45309' },
    variables: {
      '--primary': 'hsl(84 61% 28%)',
      '--primary-foreground': 'hsl(0 0% 100%)',
      '--secondary': 'hsl(84 30% 93%)',
      '--secondary-foreground': 'hsl(84 45% 22%)',
      '--accent': 'hsl(28 72% 44%)',
      '--accent-foreground': 'hsl(0 0% 100%)',
      '--background': 'hsl(40 33% 96%)',
      '--sidebar': 'hsl(40 33% 98%)',
      '--sidebar-accent': 'hsl(40 25% 92%)',
      '--sidebar-accent-foreground': 'hsl(40 40% 24%)',
      '--ring': 'hsl(84 61% 28%)',
    },
  },
  {
    id: 'ember',
    name: '暖橙棕',
    swatch: { primary: '#EA580C', accent: '#0F766E' },
    variables: {
      '--primary': 'hsl(24 84% 44%)',
      '--primary-foreground': 'hsl(0 0% 100%)',
      '--secondary': 'hsl(24 35% 94%)',
      '--secondary-foreground': 'hsl(24 50% 28%)',
      '--accent': 'hsl(175 60% 30%)',
      '--accent-foreground': 'hsl(0 0% 100%)',
      '--background': 'hsl(28 30% 97%)',
      '--sidebar': 'hsl(0 0% 100%)',
      '--sidebar-accent': 'hsl(24 30% 93%)',
      '--sidebar-accent-foreground': 'hsl(24 60% 26%)',
      '--ring': 'hsl(24 84% 44%)',
    },
  },
];

export function getThemePreset(id: string | null | undefined): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}

export function getStoredThemeId(): string {
  try {
    return getThemePreset(localStorage.getItem(STORAGE_KEY)).id;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function getStoredMode(): ThemeMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyModeClass(mode: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
}

export function applyTheme(id: string, mode?: ThemeMode): void {
  const preset = getThemePreset(id);
  const currentMode = mode ?? getStoredMode();
  const root = document.documentElement;
  for (const [key, value] of Object.entries(preset.variables)) {
    if (currentMode === 'dark' && SURFACE_VARS.has(key)) {
      // 暗色下清除浅色模式留下的内联表面变量，交由 html.dark 选择器接管
      root.style.removeProperty(key);
      continue;
    }
    root.style.setProperty(key, value);
  }
  try {
    localStorage.setItem(STORAGE_KEY, preset.id);
  } catch {
    /* 隐私模式静默降级 */
  }
}

/** 切换明暗模式并重刷当前彩色主题。 */
export function setMode(mode: ThemeMode): void {
  applyModeClass(mode);
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* 静默降级 */
  }
  applyTheme(getStoredThemeId(), mode);
}

export function initTheme(): string {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  const preset = getThemePreset(stored);
  const mode = getStoredMode();
  applyModeClass(mode);
  applyTheme(preset.id, mode);
  return preset.id;
}

export function resetTheme(): void {
  const root = document.documentElement;
  const preset = THEME_PRESETS[0];
  for (const key of Object.keys(preset.variables)) {
    root.style.removeProperty(key);
  }
  applyModeClass('light');
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(MODE_KEY);
  } catch {
    /* 静默降级 */
  }
}
