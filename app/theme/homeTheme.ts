// 首页主题配置
export type ThemeMode = 'dark' | 'light';

// 深色主题配色
export const darkTheme = {
  // 背景色
  background: {
    gradient: 'linear-gradient(to bottom, #020617, #0a0a1a, #1a1a2e)',
    card: 'rgba(255, 255, 255, 0.05)',
    cardHover: 'rgba(255, 255, 255, 0.10)',
    icon: 'rgba(59, 130, 246, 0.20)', // blue-400/20
    iconTo: 'rgba(168, 85, 247, 0.20)', // purple-400/20
    iconNumber: 'rgba(59, 130, 246, 0.30)', // blue-400/30
    iconNumberTo: 'rgba(168, 85, 247, 0.30)', // purple-400/30
  },
  // 文本色
  text: {
    primary: '#ffffff',
    secondary: 'rgba(229, 231, 235, 0.90)', // gray-200/90
    tertiary: 'rgba(209, 213, 219, 0.80)', // gray-300/80
    muted: 'rgba(156, 163, 175, 0.80)', // gray-400/80
  },
  // 边框色
  border: {
    default: 'rgba(255, 255, 255, 0.10)',
    hover: 'rgba(255, 255, 255, 0.20)',
    strong: 'rgba(255, 255, 255, 0.20)',
  },
  // 按钮色
  button: {
    primary: '#22c55e', // green-500
    primaryText: '#111827', // gray-900
    secondary: 'rgba(255, 255, 255, 0.05)',
    secondaryHover: 'rgba(255, 255, 255, 0.10)',
    secondaryText: '#ffffff',
    secondaryBorder: 'rgba(255, 255, 255, 0.20)',
  },
  // 渐变文字
  gradient: {
    from: '#93c5fd', // blue-300
    to: '#c4b5fd', // purple-300
  },
  // 状态指示点
  status: {
    green: '#4ade80', // green-400
    blue: '#60a5fa', // blue-400
    purple: '#a78bfa', // purple-400
    pink: '#f472b6', // pink-400
  },
  // 光线效果
  rays: {
    color: '#ffffff',
    opacity: 1.0, // 深色主题下保持完全不透明
  },
};

// 浅色主题配色
export const lightTheme = {
  // 背景色
  background: {
    gradient: 'linear-gradient(to bottom, #ffffff, #f8fafc, #f1f5f9)',
    card: 'rgba(15, 23, 42, 0.03)', // slate-900/3 (更亮的偏白色)
    cardHover: 'rgba(15, 23, 42, 0.06)', // slate-900/6 (更亮的偏白色)
    icon: 'rgba(59, 130, 246, 0.15)', // blue-500/15
    iconTo: 'rgba(168, 85, 247, 0.15)', // purple-500/15
    iconNumber: 'rgba(59, 130, 246, 0.20)', // blue-500/20
    iconNumberTo: 'rgba(168, 85, 247, 0.20)', // purple-500/20
  },
  // 文本色
  text: {
    primary: '#0f172a', // slate-900
    secondary: 'rgba(15, 23, 42, 0.85)', // slate-900/85
    tertiary: 'rgba(30, 41, 59, 0.75)', // slate-800/75
    muted: 'rgba(51, 65, 85, 0.70)', // slate-700/70
  },
  // 边框色
  border: {
    default: 'rgba(15, 23, 42, 0.10)', // slate-900/10
    hover: 'rgba(15, 23, 42, 0.20)', // slate-900/20
    strong: 'rgba(15, 23, 42, 0.15)', // slate-900/15
  },
  // 按钮色
  button: {
    primary: '#22c55e', // green-500 (保持相同)
    primaryText: '#ffffff', // 浅色主题下按钮文字用白色
    secondary: 'rgba(15, 23, 42, 0.03)', // slate-900/3 (更亮的偏白色)
    secondaryHover: 'rgba(15, 23, 42, 0.06)', // slate-900/6 (更亮的偏白色)
    secondaryText: '#0f172a', // slate-900
    secondaryBorder: 'rgba(15, 23, 42, 0.15)', // slate-900/15
  },
  // 渐变文字
  gradient: {
    from: '#3b82f6', // blue-500
    to: '#8b5cf6', // purple-500
  },
  // 状态指示点
  status: {
    green: '#10b981', // green-500
    blue: '#3b82f6', // blue-500
    purple: '#8b5cf6', // purple-500
    pink: '#ec4899', // pink-500
  },
  // 光线效果
  rays: {
    color: '#22d3ee', // cyan-400 (浅色主题下使用更亮的青色，增强光线效果)
    opacity: 0.7, // 浅色主题下提高透明度，使光线更明显
  },
};

export const getTheme = (mode: ThemeMode) => {
  return mode === 'dark' ? darkTheme : lightTheme;
};

