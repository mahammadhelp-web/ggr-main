'use client'

import React, { forwardRef } from 'react'

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  variant?: 'default' | 'minimal' | 'outlined'
  size?: 'sm' | 'md' | 'lg'
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  className?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ 
    label, 
    variant = 'default', 
    size = 'md', 
    error, 
    helperText, 
    leftIcon, 
    rightIcon, 
    className = '',
    ...props 
  }, ref) => {
    const baseClasses = 'w-full transition-all duration-300 outline-none font-light'
    
    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3',
      lg: 'px-6 py-4 text-lg'
    }
    
    const variantClasses = {
      default: 'border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
      minimal: 'border-b border-[#8D8D8D] focus:border-b focus:border-black bg-transparent',
      outlined: 'border border-[#8D8D8D] focus-border-b focus:border-black bg-transparent'
    }
    
    const labelClasses = {
      default: 'block text-sm font-semibold text-gray-700 mb-2',
      minimal: 'block font-normal text-[#8D8D8D] mb-1 peer-focus:text-black peer-focus:font-medium transition-all duration-300',
      outlined: 'block text-sm font-medium text-gray-700 mb-2'
    }
    
    const inputClasses = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`
    
    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={props.id} 
            className={labelClasses[variant]}
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: variant === 'minimal' ? 400 : 600
            }}
          >
            {label}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}
          
                     <input
             ref={ref}
             className={`${inputClasses} peer`}
             style={{
               fontFamily: "'Poppins', sans-serif",
               fontWeight: 400
             }}
             {...props}
           />
          
          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
        
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
        
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
