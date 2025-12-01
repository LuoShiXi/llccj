import js from '@eslint/js'
import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'
import oxlint from 'eslint-plugin-oxlint'
import parserTypeScript from '@typescript-eslint/parser'
import pluginTypeScript from '@typescript-eslint/eslint-plugin'

export default [
  {
    files: ['**/app/*.{js,mjs,jsx,ts,tsx}'],
    ignores: ['**/dist/**', '**/build/**', '**/coverage/**'],
    plugins: {
      react: pluginReact,
      'react-hooks': pluginReactHooks,
      oxlint,
      '@typescript-eslint': pluginTypeScript, // 添加 TypeScript 插件
    },
    languageOptions: {
      globals: {
        window: 'readonly',
        console: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        localStorage: 'readonly',
        sessionStorage: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        requestIdleCallback: 'readonly',
        cancelIdleCallback: 'readonly',
        ResizeObserver: 'readonly',
        MutationObserver: 'readonly',
        React: 'readonly',
      },
      parser: parserTypeScript, // 使用 TypeScript 解析器
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        project: ['./tsconfig.json'], // 指定 TypeScript 配置文件
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...pluginReact.configs.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,
      ...oxlint.configs.recommended.rules,
      ...pluginTypeScript.configs.recommended.rules, // 添加 TypeScript 规则
      semi: 'off', // 允许分号，不强制要求
      'react/react-in-jsx-scope': 'off', // Next.js 中不需要导入 React
      'react/prop-types': 'off', // TypeScript 中不需要 prop-types
      'no-undef': 'off', // TypeScript 会处理未定义的变量
    },
  },
];
