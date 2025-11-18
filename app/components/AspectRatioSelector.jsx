"use client"

/**
 * 画布比例选择器组件
 * @param {Object} props
 * @param {string} props.aspectRatio - 当前选择的比例
 * @param {Function} props.onAspectRatioChange - 比例改变的回调
 * @param {Array} props.aspectRatioOptions - 可选的比例选项数组
 * @param {boolean} props.previewMode - 是否为预览模式（预览模式下不显示）
 */
export default function AspectRatioSelector({
  aspectRatio = "1:1",
  onAspectRatioChange,
  aspectRatioOptions = [
    { key: "1:1", label: "1:1 (正方形)" },
    { key: "16:9", label: "16:9 (宽屏)" },
    { key: "4:3", label: "4:3 (标准)" },
    { key: "9:16", label: "9:16 (竖屏)" },
  ],
  previewMode = false,
}) {
  if (previewMode) return null

  return (
    <div className="px-3 py-2 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-700 transition-colors">
      <div className="flex items-center gap-3">
        <label htmlFor="aspectRatioSelect" className="text-xs font-medium text-gray-700 dark:text-gray-300">
          画布比例:
        </label>
        <select
          id="aspectRatioSelect"
          value={aspectRatio}
          onChange={(e) => onAspectRatioChange(e.target.value)}
          className="rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#111111] text-gray-900 dark:text-gray-100 py-1 px-2 text-xs focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors"
        >
          {aspectRatioOptions.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

