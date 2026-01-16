"use client"

import React, { useState } from "react"
import { Rows, Columns, Download, Loader2, Image as ImageIcon, FileImage, Grid3x3, Minus, Plus, PanelRightClose, PanelRightOpen } from "lucide-react"

/**
 * 拼接设置面板 - 右侧侧边栏
 * 
 * @param {Object} props
 * @param {string} props.layoutMode - 'linear' | 'grid'
 * @param {Function} props.onLayoutModeChange
 * @param {string} props.direction - 'vertical' | 'horizontal' (for linear mode)
 * @param {Function} props.onDirectionChange
 * @param {number} props.rows - Grid rows (1-3)
 * @param {Function} props.onRowsChange
 * @param {number} props.columns - Grid columns (1-3)
 * @param {Function} props.onColumnsChange
 * @param {string} props.gridFillMode - 'fit' | 'cover' | 'contain'
 * @param {Function} props.onGridFillModeChange
 * @param {number} props.spacing
 * @param {Function} props.onSpacingChange
 * @param {Function} props.onExport
 * @param {boolean} props.isExporting
 * @param {number} props.exportResolution
 * @param {Function} props.onExportResolutionChange
 * @param {string} props.exportFormat
 * @param {Function} props.onExportFormatChange
 * @param {number} props.exportQuality
 * @param {Function} props.onExportQualityChange
 * @param {boolean} props.isMobile
 * @param {boolean} [props.mobileVisible] - 移动端是否显示 (控制底部栏)
 * @param {boolean} props.hasImages
 * @param {boolean} props.isOpen
 * @param {Function} props.onToggle
 */
export default function StitchSettingsPanel({
  layoutMode = 'linear',
  onLayoutModeChange,
  direction,
  onDirectionChange,
  rows = 1,
  onRowsChange,
  columns = 1,
  onColumnsChange,
  gridFillMode = 'cover',
  onGridFillModeChange,
  spacing,
  onSpacingChange,
  onExport,
  isExporting,
  exportResolution,
  onExportResolutionChange,
  exportFormat = 'jpeg',
  onExportFormatChange,
  exportQuality = 0.8,
  onExportQualityChange,
  isMobile = false,
  mobileVisible = true,
  hasImages = false,
  isOpen = true,
  onToggle,
}) {
  const [spacingInput, setSpacingInput] = useState(spacing.toString())

  // 处理间距输入
  const handleSpacingInputChange = (value) => {
    setSpacingInput(value)
    const numValue = parseInt(value)
    if (!isNaN(numValue) && numValue >= 0 && numValue <= 1000) {
      onSpacingChange(numValue)
    }
  }

  const handleSpacingInputBlur = () => {
    const numValue = parseInt(spacingInput)
    if (isNaN(numValue) || numValue < 0) {
      setSpacingInput('0')
      onSpacingChange(0)
    } else if (numValue > 1000) {
      setSpacingInput('1000')
      onSpacingChange(1000)
    }
  }

  // 同步外部spacing变化
  React.useEffect(() => {
    setSpacingInput(spacing.toString())
  }, [spacing])

  // 生成网格布局缩略图
  const GridThumbnail = ({ r, c, isSelected }) => (
    <button
      onClick={() => {
        onRowsChange(r)
        onColumnsChange(c)
      }}
      className={`
        relative w-full aspect-square rounded-lg border-2 transition-all
        ${isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 bg-white dark:bg-gray-800'
        }
      `}
      title={`${r}行 × ${c}列`}
    >
      <div className="absolute inset-2 grid gap-0.5" style={{ gridTemplateRows: `repeat(${r}, 1fr)`, gridTemplateColumns: `repeat(${c}, 1fr)` }}>
        {Array.from({ length: r * c }).map((_, i) => (
          <div key={i} className={`rounded-sm ${isSelected ? 'bg-blue-400 dark:bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
        ))}
      </div>
      <div className={`absolute bottom-1 right-1 text-[9px] font-bold ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>
        {r}×{c}
      </div>
    </button>
  )

  // 移动端：底部浮动工具栏
  if (isMobile) {
    if (!mobileVisible) return null

    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-md z-50 flex flex-col gap-2">
        {/* Linear Settings Row (Only in Linear Mode) */}
        {layoutMode === 'linear' && (
          <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 animate-in slide-in-from-bottom-2 fade-in duration-200">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-gray-500">拼接方向</span>
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5 w-full max-w-[200px]">
                <button
                  onClick={() => onDirectionChange('vertical')}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 ${direction === 'vertical'
                    ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                  <Rows size={14} />
                  纵向
                </button>
                <button
                  onClick={() => onDirectionChange('horizontal')}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 ${direction === 'horizontal'
                    ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                  <Columns size={14} />
                  横向
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid Settings Row (Only in Grid Mode) */}
        {layoutMode === 'grid' && (
          <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 animate-in slide-in-from-bottom-2 fade-in duration-200">
            <div className="space-y-3">
              {/* Rows & Columns */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">行</span>
                  <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
                    {[1, 2, 3].map(r => (
                      <button
                        key={r}
                        onClick={() => onRowsChange(r)}
                        className={`w-8 h-7 text-xs font-bold rounded-md transition-all ${rows === r
                          ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 hover:text-gray-600'
                          }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">列</span>
                  <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
                    {[1, 2, 3].map(c => (
                      <button
                        key={c}
                        onClick={() => onColumnsChange(c)}
                        className={`w-8 h-7 text-xs font-bold rounded-md transition-all ${columns === c
                          ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 hover:text-gray-600'
                          }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fill Mode */}
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {[
                  { id: 'fit', label: '边缘对齐' },
                  { id: 'cover', label: '中心裁剪' },
                  { id: 'contain', label: '等比完整' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => onGridFillModeChange(mode.id)}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${gridFillMode === mode.id
                      ? 'bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 dark:text-gray-400'
                      }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Toolbar */}
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md px-3 py-2.5 rounded-[2rem] shadow-2xl border border-gray-200 dark:border-gray-700 flex items-center gap-2">
          {/* Layout Mode Switch */}
          <div className="flex bg-gray-100/80 dark:bg-gray-700/50 p-1 rounded-2xl shrink-0">
            <button
              onClick={() => onLayoutModeChange('linear')}
              className={`p-2 rounded-xl transition-all ${layoutMode === 'linear'
                ? 'bg-white dark:bg-gray-600 shadow-md text-blue-600 dark:text-blue-400'
                : 'text-gray-500'
                }`}
              title="线性拼接"
            >
              <div className="flex flex-col items-center gap-0.5">
                {direction === 'vertical' ? <Rows size={18} /> : <Columns size={18} />}
              </div>
            </button>
            <button
              onClick={() => onLayoutModeChange('grid')}
              className={`p-2 rounded-xl transition-all ${layoutMode === 'grid'
                ? 'bg-white dark:bg-gray-600 shadow-md text-blue-600 dark:text-blue-400'
                : 'text-gray-500'
                }`}
              title="网格布局"
            >
              <Grid3x3 size={18} />
            </button>
          </div>

          {/* Spacing Slider */}
          <div className="flex-1 flex items-center gap-2 min-w-0 mx-1">
            <span className="text-[10px] font-bold text-gray-400 shrink-0">间距</span>
            <input
              type="range"
              min="0"
              max="100"
              value={spacing}
              onChange={(e) => onSpacingChange(parseInt(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer h-1.5"
            />
          </div>

          {/* Export Button */}
          {hasImages && (
            <button
              onClick={onExport}
              disabled={isExporting}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center"
            >
              {isExporting ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
            </button>
          )}
        </div>
      </div>
    )
  }

  // PC端：右侧侧边栏
  return (
    <>
      {/* 切换按钮 */}
      <button
        onClick={onToggle}
        className="absolute top-4 right-4 z-[60] p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
        style={{
          transform: isOpen ? 'translateX(-310px)' : 'translateX(0)',
        }}
        aria-label={isOpen ? "收起设置面板" : "展开设置面板"}
      >
        {isOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
      </button>

      {/* 侧边栏 */}
      <div
        className={`
          transition-all duration-300 ease-in-out
          ${isOpen ? 'w-[320px]' : 'w-0'}
          flex-shrink-0 border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] overflow-hidden
        `}
      >
        <div className="w-[320px] h-full flex flex-col p-4 overflow-y-auto">
          {/* 标题 */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">拼接设置</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">自定义您的拼接布局</p>
          </div>

          {/* 布局模式选择 */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">布局模式</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onLayoutModeChange('linear')}
                className={`p-3 rounded-xl border-2 transition-all ${layoutMode === 'linear'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
                  }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Rows size={24} />
                  <span className="text-xs font-semibold">线性拼接</span>
                </div>
              </button>
              <button
                onClick={() => onLayoutModeChange('grid')}
                className={`p-3 rounded-xl border-2 transition-all ${layoutMode === 'grid'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
                  }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Grid3x3 size={24} />
                  <span className="text-xs font-semibold">网格布局</span>
                </div>
              </button>
            </div>
          </div>

          {/* 线性模式：方向选择 */}
          {layoutMode === 'linear' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">拼接方向</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onDirectionChange('vertical')}
                  className={`p-3 rounded-xl border-2 transition-all ${direction === 'vertical'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                    }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Rows size={20} />
                    <span className="text-xs font-semibold">纵向</span>
                  </div>
                </button>
                <button
                  onClick={() => onDirectionChange('horizontal')}
                  className={`p-3 rounded-xl border-2 transition-all ${direction === 'horizontal'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                    }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Columns size={20} />
                    <span className="text-xs font-semibold">横向</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* 网格模式：行列选择 */}
          {layoutMode === 'grid' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">网格布局</label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map(r =>
                  [1, 2, 3].map(c => (
                    <GridThumbnail key={`${r}-${c}`} r={r} c={c} isSelected={rows === r && columns === c} />
                  ))
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                当前: {rows}行 × {columns}列
              </p>

              {/* 网格填充模式 */}
              <div className="mt-4">
                <span className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">填充模式</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => onGridFillModeChange('fit')}
                    className={`px-1.5 py-2 rounded-lg text-[10px] font-semibold transition-all ${gridFillMode === 'fit'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                  >
                    边缘对齐
                  </button>
                  <button
                    onClick={() => onGridFillModeChange('cover')}
                    className={`px-1.5 py-2 rounded-lg text-[10px] font-semibold transition-all ${gridFillMode === 'cover'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                  >
                    裁剪填满
                  </button>
                  <button
                    onClick={() => onGridFillModeChange('contain')}
                    className={`px-1.5 py-2 rounded-lg text-[10px] font-semibold transition-all ${gridFillMode === 'contain'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                  >
                    比例缩放
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1.5">
                  {gridFillMode === 'fit' ? '每行高度自适应以填满宽度，无缝且不裁剪 (类似相册布局)' :
                    gridFillMode === 'cover' ? '使用固定大小的格子并自动裁剪，适合制作工整宫格' :
                      '图片等比例缩放至格子内，不裁剪，会有留白'}
                </p>
              </div>
            </div>
          )}

          {/* 间距控制 */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">图片间距</label>
            <div className="space-y-3">
              {/* 滑块 */}
              <input
                type="range"
                min="0"
                max="100"
                value={spacing}
                onChange={(e) => onSpacingChange(parseInt(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer h-2"
              />
              {/* 数字输入 */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSpacingChange(Math.max(0, spacing - 5))}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <Minus size={16} />
                </button>
                <div className="flex-1 relative">
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    value={spacingInput}
                    onChange={(e) => handleSpacingInputChange(e.target.value)}
                    onBlur={handleSpacingInputBlur}
                    className="w-full px-3 py-2 text-center border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono font-semibold focus:border-blue-500 focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">px</span>
                </div>
                <button
                  onClick={() => onSpacingChange(Math.min(1000, spacing + 5))}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-200 dark:bg-gray-700 my-4" />

          {/* 导出设置 */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">导出设置</label>

            {/* 分辨率 */}
            <div className="mb-4">
              <span className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">分辨率</span>
              <div className="flex gap-2">
                {[1, 2, 4].map((res) => (
                  <button
                    key={res}
                    onClick={() => onExportResolutionChange(res)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-bold transition-all ${exportResolution === res
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                  >
                    {(res * 0.5).toFixed(1)}x
                  </button>
                ))}
              </div>
            </div>

            {/* 格式 */}
            <div className="mb-4">
              <span className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">格式</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onExportFormatChange('png')}
                  className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${exportFormat === 'png'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  <FileImage size={16} />
                  PNG
                </button>
                <button
                  onClick={() => onExportFormatChange('jpeg')}
                  className={`px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${exportFormat === 'jpeg'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  <ImageIcon size={16} />
                  JPG
                </button>
              </div>
            </div>

            {/* JPG质量 */}
            {exportFormat === 'jpeg' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <span className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">质量</span>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={exportQuality}
                    onChange={(e) => onExportQualityChange(parseFloat(e.target.value))}
                    className="flex-1 accent-orange-500 cursor-pointer h-2"
                  />
                  <span className="text-sm font-bold font-mono text-orange-500 w-12 text-right">
                    {Math.round(exportQuality * 100)}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 导出按钮 */}
          {hasImages && (
            <button
              onClick={onExport}
              disabled={isExporting}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 font-bold text-base"
            >
              {isExporting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  导出中...
                </>
              ) : (
                <>
                  <Download size={20} />
                  立即下载
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
