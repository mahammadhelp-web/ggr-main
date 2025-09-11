'use client'

import React from 'react'
import { HiArrowRight, HiExternalLink, HiPlay, HiCalendar } from 'react-icons/hi'


interface ButtonProps {
  children: React.ReactNode
  variant?: 'primary' | 'white'| 'outline' | 'outline-blue' | 'transparent'
  size?: 'md' | 'lg' 
  href?: string
  external?: boolean
  icon?: 'arrow' | 'external' | 'youtube' | 'calendar' | 'none'
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  href,
  external = false,
  icon = 'none',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  type = 'button'
}) => {
  // Base classes
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-300 transform hover:scale-105   disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none'
  
  // Size classes
  const sizeClasses = {
    md: 'py-3 px-5 text-base',
    lg: 'py-4 px-8 text-lg',
  }
  
  // Variant classes
  const variantClasses = {
    primary: 'bg-blue-primary hover:from-primary-600 hover:to-primary-800 text-white font-medium',
    white: 'bg-white text-blue-primary border-white/0 hover:bg-white/95 ',
    outline: 'border border-neutral-300 text-neutral-900 ',
    'outline-blue': 'border border-blue text-blue-500 ',
    transparent: 'bg-white/10  border border-white/20 text-white hover:bg-white/20'
  }
  
  // Icon classes
  const iconClasses = {
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }
  
  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`
  
  // Icon component
  const renderIcon = () => {
    if (loading) {
      return (
        <div className={`animate-spin rounded-full border-2 border-current border-t-transparent ${iconClasses[size]} mr-2`}></div>
      )
    }
    
    if (icon === 'arrow') {
      return <HiArrowRight className={`${iconClasses[size]} ml-2`} />
    }
    
    if (icon === 'external') {
      return <HiExternalLink className={`${iconClasses[size]} ml-2`} />
    }

    if (icon === 'youtube') {
      return <HiPlay className={`${iconClasses[size]} ml-2`} />
    }

    if (icon === 'calendar') {
      return <HiCalendar className={`${iconClasses[size]} ml-2`} />
    }
    
    return null
  }
  
  // If href is provided, render as link
  if (href) {
    const linkProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}
    
    return (
      <a 
        href={href} 
        className={classes}
        {...linkProps}
      >
        {loading && renderIcon()}
        {children}
        {!loading && renderIcon()}
      </a>
    )
  }
  
  // Render as button
  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && renderIcon()}
      {children}
      {!loading && renderIcon()}
    </button>
  )
}

export default Button
