import React, { useRef, useState, useEffect } from "react";

export default function ImageCollage({ maxWidth = 600 }) {
  const aspectRatio = 16 / 9;
  const [width, setWidth] = useState(maxWidth);
  const [height, setHeight] = useState(maxWidth / aspectRatio);
  const stageRef = useRef(null);
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const dragRef = useRef({ id: null, dx: 0, dy: 0, dragging: false });

  useEffect(() => {
    const handleResize = () => {
      const w = Math.min(window.innerWidth - 16, maxWidth);
      setWidth(w);
      setHeight(w / aspectRatio);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [maxWidth]);

  const onAddFiles = async (files) => {
    const toUrl = (file) => new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(file);
    });
    const center = { x: width / 2, y: height / 2 };
    const urls = await Promise.all([...files].map(toUrl));
    setItems(prev => [
      ...prev,
      ...urls.map((src, i) => ({ id: `${Date.now()}_${i}`, src, x: center.x - 50 + i * 10, y: center.y - 50 + i * 10, scale: 1 }))
    ]);
  };

  const startDrag = (clientX, clientY, id) => {
    const rect = stageRef.current.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const it = items.find(x => x.id === id);
    dragRef.current = { id, dx: cx - it.x, dy: cy - it.y, dragging: true };
    setActiveId(id);
  };

  const onMouseDown = (e, id) => startDrag(e.clientX, e.clientY, id);
  const onTouchStart = (e, id) => { if(e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY, id); };

  const onMove = (clientX, clientY) => {
    if (!dragRef.current.dragging) return;
    const rect = stageRef.current.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { id, dx, dy } = dragRef.current;
    setItems(prev => prev.map(it => it.id === id ? {...it, x: cx - dx, y: cy - dy} : it));
  };

  const onMouseMove = (e) => onMove(e.clientX, e.clientY);
  const onTouchMove = (e) => { if(e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY); };

  const endDrag = () => { dragRef.current.dragging = false; };

  // 点击空白区域取消选中
  const onStageClick = (e) => {
    if(e.target === stageRef.current) setActiveId(null);
  };

  const activeItem = items.find(it => it.id === activeId);

  return (
    <div style={{ width: "100%", maxWidth: maxWidth, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <label style={{ padding: "6px 12px", border: "1px solid #ddd", borderRadius: 8, cursor: "pointer" }}>
          添加图片
          <input type="file" accept="image/*" multiple onChange={(e) => onAddFiles(e.target.files)} style={{ display: "none" }} />
        </label>
        <span style={{ color: "#888" }}>提示：支持拖拽、触屏拖动</span>
      </div>

      {activeItem && (
        <div style={{ marginBottom: 12 }}>
          <input type="range" min="0.2" max="5" step="0.1" value={activeItem.scale} onChange={(e) => {
            const value = parseFloat(e.target.value);
            setItems(prev => prev.map(it => it.id === activeId ? {...it, scale: value} : it));
          }} style={{ width: "100%" }} />
        </div>
      )}

      <div ref={stageRef} onClick={onStageClick} onMouseMove={onMouseMove} onMouseUp={endDrag} onMouseLeave={endDrag} onTouchMove={onTouchMove} onTouchEnd={endDrag} style={{ width, height, background: "#f6f7f9", border: "1px solid #e5e6eb", borderRadius: 12, position: "relative", overflow: "hidden", userSelect: "none" }}>
        {items.map(it => (
          <div key={it.id} onMouseDown={(e) => onMouseDown(e, it.id)} onTouchStart={(e) => onTouchStart(e, it.id)} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${it.x}px, ${it.y}px) scale(${it.scale})`, transformOrigin: "0 0", cursor: "grab" }}>
            {activeId === it.id && (<button onClick={(e) => { e.stopPropagation(); setItems(prev => prev.filter(item => item.id !== it.id)); }} style={{ position: "absolute", top: -10, right: -10, background: "#ef4444", color: "#fff", border: "none", borderRadius: "50%", width: 24, height: 24, cursor: "pointer" }}>×</button>)}
            <img src={it.src} draggable={false} style={{ display: "block", maxWidth: 150, maxHeight: 100, borderRadius: 8 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
