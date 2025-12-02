import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  className = '', 
  disabled = false,
  style,
  onMouseEnter,
  onMouseLeave,
  ...props
}) => {
  return (
    <button
      onClick={onClick}
      onTouchEnd={(e) => {
        if (!disabled && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      disabled={disabled}
      className={`px-4 py-2 rounded-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 text-white touch-manipulation ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      {...props}
    >
      {children}
    </button>
  )
}