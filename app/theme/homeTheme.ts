// 首页主题配置 - 浅色主题（优化版，提高对比度）
export const lightTheme = {
  // 背景色
  background: {
    gradient: '#ffffff', // 纯白色背景，更清晰
    card: '#ffffff',
    cardHover: '#f8f9fa',
    icon: 'rgba(59, 130, 246, 0.10)', // blue-500/10
    iconTo: 'rgba(16, 185, 129, 0.10)', // emerald-500/10
    iconNumber: 'rgba(59, 130, 246, 0.15)',
    iconNumberTo: 'rgba(16, 185, 129, 0.15)',
  },
  // 文本色 - 提高对比度
  text: {
    primary: '#1f2937', // gray-800，更清晰
    secondary: '#374151', // gray-700
    tertiary: '#4b5563', // gray-600
    muted: '#6b7280', // gray-500
  },
  // 边框色
  border: {
    default: 'rgba(229, 231, 235, 0.8)', // gray-200
    hover: 'rgba(209, 213, 219, 0.8)', // gray-300
    strong: 'rgba(156, 163, 175, 0.8)', // gray-400
  },
  // 按钮色
  button: {
    primary: '#3b82f6', // blue-500，更现代
    primaryText: '#ffffff',
    secondary: '#ffffff',
    secondaryHover: '#f3f4f6', // gray-100
    secondaryText: '#1f2937', // gray-800
    secondaryBorder: 'rgba(229, 231, 235, 1)', // gray-200
  },
  // 渐变文字
  gradient: {
    from: '#3b82f6', // blue-500
    to: '#10b981', // emerald-500
  },
  // 状态指示点
  status: {
    green: '#10b981', // emerald-500
    blue: '#3b82f6', // blue-500
    purple: '#8b5cf6', // violet-500
    pink: '#ec4899', // pink-500
  },
  // 光线效果
  rays: {
    color: '#3b82f6', // blue-500
    opacity: 0.85,
  },
};

// 为了兼容性，保留 getTheme 函数，但始终返回浅色主题
export const getTheme = () => {
  return lightTheme;
};

