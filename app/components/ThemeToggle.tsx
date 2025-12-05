import { useState, useEffect, useRef } from "react"
import { Lightbulb, LightbulbOff } from "lucide-react"
import { useTheme } from "~/contexts/ThemeContext"

export default function ThemeToggle() {
  const { themeMode, toggleTheme } = useTheme()
  const [isClicking, setIsClicking] = useState(false)
  // 反转逻辑：暗色主题 = 开灯，亮色主题 = 关灯
  const isLightOn = themeMode === 'dark'

  // 触摸开始位置记录
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  // 点击时的下拉动画
  const handleButtonClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    
    // 对于触摸事件，检查是否是真正的点击（而不是滚动）
    if ('touches' in e || 'changedTouches' in e) {
      const touchEvent = e as React.TouchEvent
      const touch = touchEvent.changedTouches?.[0] || touchEvent.touches?.[0]
      
      if (touchStartRef.current && touch) {
        const deltaX = Math.abs(touch.clientX - touchStartRef.current.x)
        const deltaY = Math.abs(touch.clientY - touchStartRef.current.y)
        // 如果移动距离超过10px，认为是滚动，不触发点击
        if (deltaX > 10 || deltaY > 10) {
          touchStartRef.current = null
          return
        }
      }
      
      e.preventDefault()
      touchStartRef.current = null
    }
    
    // 触发下拉动画
    setIsClicking(true)
    
    // 切换主题
    try {
      toggleTheme()
    } catch (error) {
      console.error('Failed to toggle theme:', error)
    }
    
    // 动画结束后重置
    setTimeout(() => {
      setIsClicking(false)
    }, 300)
  }

  // 触摸开始事件 - 用于移动端，防止滚动时触发
  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation()
    // 记录触摸开始位置，用于判断是否是点击而不是滚动
    const touch = e.touches[0]
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    }
  }

  return (
    <>
      {/* 光线发散效果 - 开灯时显示，使用 fixed 定位 */}
      {isLightOn && (
        <div className="fixed top-0 right-4 sm:right-6 z-[99] pointer-events-none" style={{ 
          width: '28px',
          height: '28px',
          transform: 'translateY(28px)',
        }}>
          {/* 主要光线 */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: '0',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100px',
              height: '100px',
              background: 'radial-gradient(ellipse at center, rgba(245, 158, 11, 0.20) 0%, rgba(251, 146, 60, 0.12) 30%, transparent 70%)',
              filter: 'blur(10px)',
              animation: 'pulse 3s ease-in-out infinite',
            }}
          />
          {/* 次要光线 */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: '0',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '75px',
              height: '75px',
              background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.12) 0%, rgba(245, 158, 11, 0.08) 40%, transparent 70%)',
              filter: 'blur(8px)',
              animation: 'pulse 2s ease-in-out infinite',
              animationDelay: '0.5s',
            }}
          />
          {/* 光线射线效果 */}
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute pointer-events-none"
              style={{
                top: '0',
                left: '50%',
                transform: `translateX(-50%) rotate(${i * 45}deg)`,
                width: '1px',
                height: '40px',
                background: `linear-gradient(to bottom, rgba(245, 158, 11, ${0.35 - i * 0.02}), transparent)`,
                transformOrigin: 'top center',
                filter: 'blur(0.5px)',
                opacity: 0.6,
                animation: 'pulse 2s ease-in-out infinite',
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="fixed top-0 right-4 sm:right-6 z-[100] flex flex-col items-end">

      {/* 灯泡线 - 始终展开，更精致的设计 */}
      <div className="relative pointer-events-none" style={{ height: '16px', width: '1px' }}>
        {/* 主线条 */}
        <div
          className="absolute inset-0 transition-all duration-500 ease-in-out"
          style={{
            width: '1px',
              background: isLightOn
              ? 'linear-gradient(to bottom, rgba(245, 158, 11, 1), rgba(251, 146, 60, 0.9), rgba(251, 146, 60, 0.5), rgba(251, 146, 60, 0.15), transparent)'
              : 'linear-gradient(to bottom, rgba(148, 163, 184, 0.4), rgba(100, 116, 139, 0.2), rgba(51, 65, 85, 0.1), transparent)',
            borderRadius: '0.5px',
            boxShadow: isLightOn
              ? '0 0 4px rgba(245, 158, 11, 0.7), 0 0 2px rgba(251, 146, 60, 0.5), inset 0 0 2px rgba(245, 158, 11, 0.4)'
              : '0 0 1px rgba(148, 163, 184, 0.2)',
          }}
        />
        {/* 高光效果 - 开灯时显示 */}
        {isLightOn && (
          <div
            className="absolute inset-0 transition-all duration-500 ease-in-out"
            style={{
              width: '0.5px',
              left: '0.5px',
              background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.2), transparent)',
              borderRadius: '0.5px',
            }}
          />
        )}
        {/* 顶部连接点 */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-500 ease-in-out"
          style={{
            width: isLightOn ? '2px' : '1.5px',
            height: isLightOn ? '2px' : '1.5px',
            borderRadius: '50%',
            background: isLightOn
              ? 'radial-gradient(circle, rgba(245, 158, 11, 1), rgba(251, 146, 60, 0.9))'
              : 'radial-gradient(circle, rgba(148, 163, 184, 0.5), rgba(100, 116, 139, 0.3))',
            boxShadow: isLightOn
              ? '0 0 3px rgba(245, 158, 11, 0.9), 0 0 1.5px rgba(251, 146, 60, 0.7)'
              : '0 0 1px rgba(148, 163, 184, 0.3)',
            transform: 'translateX(-50%)',
          }}
        />
      </div>

      {/* 灯泡按钮 */}
      <button
        onClick={handleButtonClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleButtonClick}
        className={`
          relative w-6 h-6 sm:w-7 sm:h-7 rounded-full 
          flex items-center justify-center 
          transition-all duration-300 ease-in-out
          shadow-lg hover:shadow-xl
          touch-manipulation
          pointer-events-auto
          select-none
          min-w-[24px] min-h-[24px]
        `}
          style={{
            backgroundColor: isLightOn
              ? 'rgba(245, 158, 11, 0.95)'
              : 'rgba(30, 41, 59, 0.9)',
            backdropFilter: 'blur(10px)',
            border: `2px solid ${isLightOn ? 'rgba(245, 158, 11, 0.6)' : 'rgba(15, 23, 42, 0.5)'}`,
            boxShadow: isLightOn
              ? '0 4px 20px rgba(245, 158, 11, 0.5), 0 0 15px rgba(251, 146, 60, 0.4)'
              : '0 4px 12px rgba(0, 0, 0, 0.2)',
            transform: isClicking ? 'translateY(8px) scale(0.95)' : 'translateY(0) scale(1)',
            zIndex: 101,
          }}
        onMouseEnter={(e) => {
          if (!isClicking) {
            e.currentTarget.style.transform = 'translateY(0) scale(1.1)'
          }
        }}
        onMouseLeave={(e) => {
          if (!isClicking) {
            e.currentTarget.style.transform = 'translateY(0) scale(1)'
          }
        }}
        aria-label={isLightOn ? '关闭灯光（切换到亮色主题）' : '开启灯光（切换到暗色主题）'}
      >
        {/* 灯泡发光效果 - 开灯时显示 */}
        {isLightOn && (
          <>
            <div
              className="absolute inset-0 rounded-full animate-pulse"
              style={{
                background: 'radial-gradient(circle at center, rgba(245, 158, 11, 0.7), rgba(251, 146, 60, 0.4), transparent 80%)',
              }}
            />
            <div
              className="absolute inset-0 rounded-full animate-pulse"
              style={{
                background: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.3), transparent 60%)',
                animationDelay: '0.5s',
              }}
            />
          </>
        )}

        {/* 灯泡图标 */}
        <div className="relative z-10 transition-all duration-300" style={{
          filter: isLightOn ? 'drop-shadow(0 0 10px rgba(251, 146, 60, 0.9))' : 'none',
          transform: isClicking ? 'translateY(2px)' : 'translateY(0)',
        }}>
          {isLightOn ? (
            <Lightbulb
              size={10}
              className="sm:w-3 sm:h-3"
              style={{ 
                color: '#f59e0b',
                fill: 'rgba(245, 158, 11, 0.25)',
              }}
              aria-hidden="true"
            />
          ) : (
            <LightbulbOff
              size={10}
              className="sm:w-3 sm:h-3"
              style={{ 
                color: '#94a3b8',
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </button>
      </div>
    </>
  )
}

