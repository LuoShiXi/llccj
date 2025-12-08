import React from "react"

/**
 * 网格背景层组件
 * @param {Object} props - 组件属性
 * @param {React.RefObject} props.gridBackgroundRef - 网格背景层的引用
 */
export default function GridBackground({ gridBackgroundRef }) {
  return (
    <div 
      ref={gridBackgroundRef}
      className="grid-background-layer absolute pointer-events-none"
      style={{
        top: 0,
        left: 0,
        width: 'var(--canvas-width, 100%)',
        height: 'var(--canvas-height, 100%)',
        zIndex: 10,
        backgroundImage: `linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
             linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)`,
        backgroundColor: '#ffffff',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        transition: 'background-color 0.3s ease, background-image 0.3s ease',
      }}
    />
  )
}

