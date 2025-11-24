import React from "react"
import { useTheme } from "../contexts/ThemeContext"

/**
 * 网格背景层组件
 * @param {Object} props - 组件属性
 * @param {React.RefObject} props.gridBackgroundRef - 网格背景层的引用
 */
export default function GridBackground({ gridBackgroundRef }) {
  const { themeMode } = useTheme()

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
        backgroundImage: themeMode === 'dark'
          ? `linear-gradient(45deg, rgba(100, 116, 139, 0.08) 25%, transparent 25%),
             linear-gradient(-45deg, rgba(100, 116, 139, 0.08) 25%, transparent 25%),
             linear-gradient(45deg, transparent 75%, rgba(100, 116, 139, 0.08) 75%),
             linear-gradient(-45deg, transparent 75%, rgba(100, 116, 139, 0.08) 75%)`
          : `linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
             linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)`,
        backgroundColor: themeMode === 'dark' ? '#1a1a1a' : '#ffffff',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        transition: 'background-color 0.3s ease, background-image 0.3s ease',
      }}
    />
  )
}

