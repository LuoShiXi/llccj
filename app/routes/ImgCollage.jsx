import React, { useRef, useState, useEffect } from "react";
import { toPng } from "html-to-image";

// 固定像素比例尺寸（导出用）
const ratioSizes = {
  "16:9": { width: 1600, height: 900 },
  "4:3": { width: 1600, height: 1200 },
  "9:16": { width: 900, height: 1600 },
};

// 画布比例数值
const ratioValues = {
  "16:9": 16 / 9,
  "4:3": 4 / 3,
  "9:16": 9 / 16,
};

export default function ImageCollage({ maxWidth = 1000 }) {
  const [ratioKey, setRatioKey] = useState("16:9");
  const [width, setWidth] = useState(maxWidth);
  const [aspectRatio, setAspectRatio] = useState(ratioValues["16:9"]);
  const stageRef = useRef(null);
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const dragRef = useRef({ id: null, dx: 0, dy: 0, dragging: false });

  const IMAGE_DEFAULT_WIDTH = 150;
  const IMAGE_DEFAULT_HEIGHT = 100;

  // 修改比例
  const changeRatio = (key) => {
    setRatioKey(key);
    setAspectRatio(ratioValues[key]);
  };

  // 响应式宽度
  useEffect(() => {
    const handleResize = () => {
      const w =
        window.innerWidth >= 1024
          ? Math.min(window.innerWidth - 300, maxWidth)
          : window.innerWidth >= 768
            ? Math.min(window.innerWidth - 64, maxWidth)
            : window.innerWidth - 32;
      setWidth(w);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [maxWidth]);

  // 下载透明 PNG
  const downloadImage = async () => {
    if (!stageRef.current) return;
    const size = ratioSizes[ratioKey];
    const scale = size.width / width;
    const dataUrl = await toPng(stageRef.current, {
      width: width * scale,
      height: width * scale / aspectRatio,
      style: {
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        width: `${width}px`,
        aspectRatio: aspectRatio,
      },
      cacheBust: true,
      backgroundColor: null,
    });
    const link = document.createElement("a");
    link.download = "collage.png";
    link.href = dataUrl;
    link.click();
  };

  // 添加图片
  const onAddFiles = async (files) => {
    const toUrl = (file) =>
      new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(file);
      });

    const urls = await Promise.all([...files].map(toUrl));
    setItems((prev) => [
      ...prev,
      ...urls.map((src, i) => ({
        id: `${Date.now()}_${i}`,
        src,
        x: (i % 5) * 15,
        y: Math.floor(i / 5) * 15,
        scale: 1,
      })),
    ]);
  };

  // 拖动逻辑
  const startDrag = (clientX, clientY, id) => {
    const rect = stageRef.current.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const it = items.find((x) => x.id === id);
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    dragRef.current = {
      id,
      dx: cx - (centerX + it.x),
      dy: cy - (centerY + it.y),
      dragging: true,
    };
    setActiveId(id);
  };

  const onMouseDown = (e, id) => startDrag(e.clientX, e.clientY, id);
  const onTouchStart = (e, id) => {
    if (e.touches.length === 1) {
      startDrag(e.touches[0].clientX, e.touches[0].clientY, id);
    }
  };

  const onMove = (clientX, clientY) => {
    if (!dragRef.current.dragging) return;
    const rect = stageRef.current.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { id, dx, dy } = dragRef.current;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, x: cx - dx - centerX, y: cy - dy - centerY }
          : it
      )
    );
  };

  const onMouseMove = (e) => onMove(e.clientX, e.clientY);
  const onTouchMove = (e) => {
    if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
  };

  const endDrag = () => (dragRef.current.dragging = false);
  const onStageClick = (e) => e.target === stageRef.current && setActiveId(null);
  const removeActiveImage = (e) => {
    e.stopPropagation();
    activeId && setItems((prev) => prev.filter((item) => item.id !== activeId));
    setActiveId(null);
  };

  const activeItem = items.find((it) => it.id === activeId);

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6">
      {/* 全局操作区 */}
      <div className="flex flex-wrap gap-4 items-center mb-6">
        <label className="px-4 py-2 border rounded-md cursor-pointer bg-gray-100 hover:bg-gray-200">
          添加图片
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => onAddFiles(e.target.files)}
            className="hidden"
          />
        </label>
        <select
          value={ratioKey}
          onChange={(e) => changeRatio(e.target.value)}
          className="border px-3 py-2 rounded-md"
        >
          {Object.keys(ratioValues).map((key) => (
            <option key={key} value={key}>{key}</option>
          ))}
        </select>
        <button
          onClick={downloadImage}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          下载 PNG
        </button>
        <span className="text-gray-500 text-sm">提示：支持拖拽、触屏拖动</span>
      </div>

      {/* 主布局 */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 画布 */}
        <div className="lg:flex-1 w-full">
          <div
            ref={stageRef}
            onClick={onStageClick}
            onMouseMove={onMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            onTouchMove={onTouchMove}
            onTouchEnd={endDrag}
            className="relative overflow-hidden user-select-none shadow-sm border border-gray-200"
            style={{ width: "100%", aspectRatio: aspectRatio, background: "transparent" }}
          >
            {items.map((it) => (
              <div
                key={it.id}
                onMouseDown={(e) => onMouseDown(e, it.id)}
                onTouchStart={(e) => onTouchStart(e, it.id)}
                className="absolute cursor-grab left-1/2 top-1/2"
                style={{
                  transform: `translate(calc(-50% + ${it.x}px), calc(-50% + ${it.y}px)) scale(${it.scale})`,
                }}
              >
                <img
                  src={it.src}
                  draggable={false}
                  className={`block rounded-md ${activeId === it.id ? "ring-2 ring-blue-500 ring-offset-1" : "ring-0"}`}
                  style={{ maxWidth: IMAGE_DEFAULT_WIDTH, maxHeight: IMAGE_DEFAULT_HEIGHT }}
                />
              </div>
            ))}
            {items.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                点击"添加图片"开始制作
              </div>
            )}
          </div>
        </div>

        {/* 图片操作区 */}
        <div className="w-full lg:w-80 lg:flex-shrink-0 flex flex-col gap-4">
          {activeItem ? (
            <div className="p-4 border rounded-lg bg-white shadow-sm">
              <div className="mb-4">
                <div className="mb-2 text-gray-600 text-sm font-medium">缩放控制</div>
                <input
                  type="range"
                  min="0.2"
                  max="5"
                  step="0.1"
                  value={activeItem.scale}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    setItems((prev) => prev.map((it) => it.id === activeId ? { ...it, scale: value } : it));
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <button
                onClick={removeActiveImage}
                className="px-3 py-2 bg-red-500 text-white rounded-md w-full flex items-center justify-center gap-2 hover:bg-red-600"
              >
                <span>×</span> 删除选中图片
              </button>
            </div>
          ) : (
            <div className="p-6 border border-dashed rounded-lg text-center text-gray-500 bg-gray-50">
              <p>选择图片进行编辑</p>
              <p className="text-xs mt-2">点击图片可激活编辑模式</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
