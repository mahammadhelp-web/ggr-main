'use client'

import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline' | 'transparent'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = ''
}) => {
  // Base classes
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-full transition-all duration-300'
  
  // Size classes
  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  }
  
  // Variant classes
  const variantClasses = {
    primary: 'bg-primary-100 text-primary-500 ',
    secondary: 'bg-gradient-to-r from-secondary-400 to-secondary-500 text-black ',
    success: 'bg-gradient-to-r from-green-500 to-green-600 text-white ',
    warning: 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black ',
    error: 'bg-gradient-to-r from-red-500 to-red-600 text-white',
    outline: 'border border-white text-white bg-white/10 backdrop-blur-sm',
    transparent: 'bg-white/10 backdrop-blur-sm  text-white'
  }
  
  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`
  
  return (
    <span className={classes}>
      {children}
    </span>
  )
}

export default Badge
