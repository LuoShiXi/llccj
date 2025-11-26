"use client"

import { useState, useEffect } from "react"
import { Grid3x3, Settings } from "lucide-react"

/**
 * 格子模板选择器组件
 * 用于格子模式下选择宫格模板
 */
export default function GridTemplateSelector({
  selectedTemplate,
  onTemplateSelect,
  isVisible = true,
}) {
  const [customRows, setCustomRows] = useState(2)
  const [customCols, setCustomCols] = useState(2)
  const [showCustomInput, setShowCustomInput] = useState(false)

  // 定义格子模板：从2x2到6x6，包含常用格式
  const templates = [
    { rows: 1, cols: 2, label: "1×2" },
    { rows: 2, cols: 1, label: "2×1" },
    { rows: 2, cols: 2, label: "2×2" },
    { rows: 2, cols: 3, label: "2×3" },
    { rows: 3, cols: 2, label: "3×2" },
    { rows: 3, cols: 3, label: "3×3" },
    { rows: 3, cols: 4, label: "3×4" },
    { rows: 4, cols: 3, label: "4×3" },
    { rows: 4, cols: 4, label: "4×4" },
    { rows: 4, cols: 5, label: "4×5" },
    { rows: 5, cols: 4, label: "5×4" },
    { rows: 5, cols: 5, label: "5×5" },
    { rows: 5, cols: 6, label: "5×6" },
    { rows: 6, cols: 5, label: "6×5" },
    { rows: 6, cols: 6, label: "6×6" },
  ]

  // 处理自定义模板选择
  const handleCustomTemplate = () => {
    if (customRows >= 1 && customRows <= 6 && customCols >= 1 && customCols <= 6) {
      onTemplateSelect({
        rows: customRows,
        cols: customCols,
        label: `${customRows}×${customCols}`,
      })
    }
  }

  // 检查当前选中的是否是自定义模板
  const isCustomTemplate = selectedTemplate && 
    !templates.some(t => t.rows === selectedTemplate.rows && t.cols === selectedTemplate.cols)

  // 当选中自定义模板时，自动展开输入区域并同步值
  useEffect(() => {
    if (isCustomTemplate && selectedTemplate) {
      setShowCustomInput(true)
      setCustomRows(selectedTemplate.rows)
      setCustomCols(selectedTemplate.cols)
    }
  }, [isCustomTemplate, selectedTemplate])

  if (!isVisible) return null

  return (
    <div className="w-64 bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Grid3x3 size={18} className="text-indigo-500 dark:text-indigo-400" />
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          格子模板
        </h3>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {templates.map((template) => {
          const isSelected =
            selectedTemplate &&
            selectedTemplate.rows === template.rows &&
            selectedTemplate.cols === template.cols

          return (
            <button
              key={`${template.rows}-${template.cols}`}
              onClick={() => onTemplateSelect(template)}
              className={`relative p-3 rounded-lg border-2 transition-all ${
                isSelected
                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30"
                  : "border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 bg-gray-50 dark:bg-[#0f0f0f]"
              }`}
              aria-label={`选择 ${template.label} 模板`}
            >
              {/* 格子预览 */}
              <div className="grid gap-1 mb-2" style={{
                gridTemplateRows: `repeat(${template.rows}, 1fr)`,
                gridTemplateColumns: `repeat(${template.cols}, 1fr)`,
                width: '100%',
                aspectRatio: `${template.cols} / ${template.rows}`,
              }}>
                {Array.from({ length: template.rows * template.cols }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`border ${
                      isSelected
                        ? "border-indigo-300 dark:border-indigo-600 bg-indigo-100 dark:bg-indigo-800/50"
                        : "border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700"
                    } rounded`}
                  />
                ))}
              </div>
              <span
                className={`text-xs font-medium ${
                  isSelected
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                {template.label}
              </span>
            </button>
          )
        })}
      </div>
      
      {/* 自定义模板输入 */}
      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setShowCustomInput(!showCustomInput)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all ${
            showCustomInput || isCustomTemplate
              ? "bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-600"
              : "bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600"
          }`}
        >
          <div className="flex items-center gap-2">
            <Settings size={14} className="text-indigo-500 dark:text-indigo-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              自定义行列
            </span>
          </div>
          <span className={`text-xs ${showCustomInput ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {showCustomInput ? '收起' : '展开'}
          </span>
        </button>
        
        {showCustomInput && (
          <div className="mt-2 space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-600 dark:text-gray-400 w-12">行数：</label>
              <input
                type="number"
                min="1"
                max="6"
                value={customRows}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1
                  setCustomRows(Math.max(1, Math.min(6, val)))
                }}
                className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-600 dark:text-gray-400 w-12">列数：</label>
              <input
                type="number"
                min="1"
                max="6"
                value={customCols}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1
                  setCustomCols(Math.max(1, Math.min(6, val)))
                }}
                className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              onClick={handleCustomTemplate}
              className="w-full px-3 py-1.5 text-xs bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors"
            >
              应用自定义模板
            </button>
          </div>
        )}
      </div>

      {selectedTemplate && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            已选择：{selectedTemplate.label || `${selectedTemplate.rows}×${selectedTemplate.cols}`} 模板
          </p>
        </div>
      )}
    </div>
  )
}

