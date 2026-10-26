import { useRef, useState, memo } from "react";
import { ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";

function ImageThumbnailList({
  images,
  selectedImageIds,
  onImageSelect,
  onImageReorder,
  isCollapsed: externalIsCollapsed,
  onCollapseChange,
  onExpand,
}) {
  // 如果外部传入了收起状态，使用外部的；否则使用内部状态
  const [internalIsCollapsed, setInternalIsCollapsed] = useState(true); // 默认收起
  const isCollapsed = externalIsCollapsed !== undefined ? externalIsCollapsed : internalIsCollapsed
  const setIsCollapsed = onCollapseChange || setInternalIsCollapsed
  const dragIndex = useRef(null);
  const dragOverIndex = useRef(null);

  const handleDragStart = (e, index) => {
    dragIndex.current = index;
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.5';
    e.currentTarget.style.cursor = 'grabbing';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '';
    e.currentTarget.style.cursor = '';
    dragIndex.current = null;
    dragOverIndex.current = null;
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (dragOverIndex.current === index) return;
    dragOverIndex.current = index;
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    const fromIndex = dragIndex.current;
    if (fromIndex === null || fromIndex === index || !onImageReorder) return;

    onImageReorder(fromIndex, index);
    dragIndex.current = null;
    dragOverIndex.current = null;
  };

  if (images.length === 0) {
    return (
      <div className="flex items-center justify-center py-6">
        <div className="text-center">
          <ImageIcon size={24} className="text-gray-300 dark:text-gray-600 mx-auto mb-1" aria-label="空状态图标" aria-hidden="true" />
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">还没有上传图片</p>
          <p className="mt-0.5 text-[10px] text-gray-400 dark:text-gray-500">也可以直接拖拽图片到此页面</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isCollapsed ? 'inline-flex' : 'flex'} items-center gap-2`}>
      {/* 折叠/展开按钮 - 放在左侧 */}
      <button
        onClick={(e) => {
          if (isCollapsed && onExpand) {
            // 如果是从收起状态展开，使用 onExpand 回调（会同时清除画布选择）
            onExpand(e)
          } else {
            // 如果是收起，直接切换状态
            setIsCollapsed(!isCollapsed)
          }
        }}
        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        title={isCollapsed ? "展开图库" : "收起图库"}
        aria-label={isCollapsed ? "展开图库" : "收起图库"}
      >
        {isCollapsed ? (
          <ChevronRight size={18} className="text-gray-600 dark:text-gray-300" aria-hidden="true" />
        ) : (
          <ChevronLeft size={18} className="text-gray-600 dark:text-gray-300" aria-hidden="true" />
        )}
      </button>

      {/* 收起状态时显示"已上传图片"文字 - 可点击展开 */}
      {isCollapsed && (
        <button
          onClick={(e) => {
            if (onExpand) {
              // 使用 onExpand 回调（会同时清除画布选择）
              onExpand(e)
            } else {
              // 如果没有提供 onExpand，直接展开
              setIsCollapsed(false)
            }
          }}
          className="flex items-center px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 whitespace-nowrap cursor-pointer transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          title="点击展开图库"
          aria-label="点击展开图库，查看已上传的图片"
        >
          已上传图片 ({images.length})
        </button>
      )}

      {/* 图片列表 */}
      {!isCollapsed && (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-3 pb-1">
            <p className="text-[10px] text-gray-400 dark:text-gray-500">拖拽可调整顺序</p>
          </div>
          <div className="flex gap-3 overflow-x-auto px-3 py-2 scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
            {images.map((img, index) => {
              const isSelected = selectedImageIds.includes(img.id);
              const isDragging = dragIndex.current === index;
              const isDragOver = dragOverIndex.current === index;

              return (
                <div
                  key={img.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onClick={(e) => {
                    e.stopPropagation() // 阻止事件冒泡，防止画布点击误触发
                    onImageSelect(img.id, e)
                  }}
                  className={`
                    relative flex-shrink-0 w-16 h-16 overflow-hidden cursor-grab active:cursor-grabbing
                    transition-all duration-200 group rounded-lg
                    ${isSelected
                      ? 'ring-2 ring-blue-500 dark:ring-blue-400 border-2 border-blue-500 dark:border-blue-400 shadow-md shadow-blue-500/50 dark:shadow-blue-400/50'
                      : 'border border-gray-300 dark:border-gray-600'
                    }
                    ${isDragging ? 'opacity-50 scale-95' : ''}
                  `.trim().replace(/\s+/g, ' ')}
                  style={{
                    backgroundColor: isDragOver ? 'rgba(219, 234, 254, 0.3)' : '',
                  }}
                >
                  <img
                    src={img.url || "/placeholder.svg"}
                    alt={img.name || `图片 ${index + 1}`}
                    className="w-full h-full object-cover pointer-events-none select-none"
                    draggable={false}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-sky-500/10 dark:bg-sky-400/10 z-10 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// 使用 memo 优化，避免不必要的重新渲染
const MemoizedImageThumbnailList = memo(ImageThumbnailList)
export default MemoizedImageThumbnailList