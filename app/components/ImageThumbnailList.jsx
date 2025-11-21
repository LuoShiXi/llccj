import { useRef } from "react";
import { ImageIcon } from "lucide-react";

export default function ImageThumbnailList({
  images,
  selectedImageIds,
  onImageSelect,
  onImageReorder,
}) {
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
          <ImageIcon size={24} className="text-gray-300 dark:text-gray-600 mx-auto mb-1" />
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">还没有上传图片</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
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
            onClick={() => onImageSelect(img.id)}
            className={`
              relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-grab active:cursor-grabbing
              transition-all duration-200 group
              ${isSelected ? 'ring-2 ring-sky-500 dark:ring-sky-400 ring-offset-2 ring-offset-white dark:ring-offset-[#111111]' : 'border border-gray-200 dark:border-gray-700'}
              ${isDragging ? 'opacity-50 scale-95' : ''}
            `.trim().replace(/\s+/g, ' ')}
            style={{
              backgroundColor: isDragOver ? 'rgba(219, 234, 254, 0.3)' : '',
            }}
          >
            <img
              src={img.url || "/placeholder.svg"}
              alt={img.name}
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
  );
}