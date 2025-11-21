// 首页主题配置
export type ThemeMode = 'dark' | 'light';

// 深色主题配色 - 全新设计：暖色调，明亮鲜明
export const darkTheme = {
  // 背景色
  background: {
    gradient: '#1a0a0a',
    card: 'rgba(255, 255, 255, 0.10)',
    cardHover: 'rgba(255, 255, 255, 0.15)',
    icon: 'rgba(251, 146, 60, 0.30)', // orange-400/30
    iconTo: 'rgba(245, 158, 11, 0.30)', // amber-500/30
    iconNumber: 'rgba(251, 146, 60, 0.40)', // orange-400/40
    iconNumberTo: 'rgba(245, 158, 11, 0.40)', // amber-500/40
  },
  // 文本色
  text: {
    primary: '#fff7ed', // orange-50
    secondary: 'rgba(255, 247, 237, 0.95)', // orange-50/95
    tertiary: 'rgba(254, 243, 199, 0.90)', // amber-100/90
    muted: 'rgba(253, 230, 138, 0.80)', // amber-200/80
  },
  // 边框色
  border: {
    default: 'rgba(255, 255, 255, 0.15)',
    hover: 'rgba(255, 255, 255, 0.25)',
    strong: 'rgba(251, 146, 60, 0.40)', // orange-400/40
  },
  // 按钮色
  button: {
    primary: '#f97316', // orange-500
    primaryText: '#ffffff',
    secondary: 'rgba(255, 255, 255, 0.10)',
    secondaryHover: 'rgba(255, 255, 255, 0.15)',
    secondaryText: '#fff7ed',
    secondaryBorder: 'rgba(251, 146, 60, 0.50)', // orange-400/50
  },
  // 渐变文字
  gradient: {
    from: '#fb923c', // orange-400
    to: '#fbbf24', // amber-400
  },
  // 状态指示点
  status: {
    green: '#34d399', // emerald-400
    blue: '#60a5fa', // blue-400
    purple: '#f472b6', // pink-400
    pink: '#fb7185', // rose-400
  },
  // 光线效果
  rays: {
    color: '#fbbf24', // amber-400
    opacity: 1.0,
  },
};

// 浅色主题配色 - 全新设计：暖色调，明亮清晰鲜明
export const lightTheme = {
  // 背景色
  background: {
    gradient: '#fffbf5',
    card: 'rgba(255, 255, 255, 0.95)',
    cardHover: 'rgba(255, 255, 255, 1)',
    icon: 'rgba(251, 146, 60, 0.20)', // orange-400/20
    iconTo: 'rgba(245, 158, 11, 0.20)', // amber-500/20
    iconNumber: 'rgba(251, 146, 60, 0.25)', // orange-400/25
    iconNumberTo: 'rgba(245, 158, 11, 0.25)', // amber-500/25
  },
  // 文本色
  text: {
    primary: '#7c2d12', // orange-900
    secondary: 'rgba(124, 45, 18, 0.90)', // orange-900/90
    tertiary: 'rgba(154, 52, 18, 0.85)', // orange-800/85
    muted: 'rgba(194, 65, 12, 0.75)', // orange-700/75
  },
  // 边框色
  border: {
    default: 'rgba(251, 146, 60, 0.20)', // orange-400/20
    hover: 'rgba(251, 146, 60, 0.30)', // orange-400/30
    strong: 'rgba(251, 146, 60, 0.35)', // orange-400/35
  },
  // 按钮色
  button: {
    primary: '#f97316', // orange-500
    primaryText: '#ffffff',
    secondary: 'rgba(255, 255, 255, 0.95)',
    secondaryHover: 'rgba(255, 255, 255, 1)',
    secondaryText: '#7c2d12', // orange-900
    secondaryBorder: 'rgba(251, 146, 60, 0.40)', // orange-400/40
  },
  // 渐变文字
  gradient: {
    from: '#f97316', // orange-500
    to: '#f59e0b', // amber-500
  },
  // 状态指示点
  status: {
    green: '#10b981', // emerald-500
    blue: '#3b82f6', // blue-500
    purple: '#f472b6', // pink-400
    pink: '#fb7185', // rose-400
  },
  // 光线效果
  rays: {
    color: '#f59e0b', // amber-500
    opacity: 0.85,
  },
};

export const getTheme = (mode: ThemeMode) => {
  return mode === 'dark' ? darkTheme : lightTheme;
};

