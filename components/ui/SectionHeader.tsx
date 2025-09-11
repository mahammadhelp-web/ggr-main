'use client'

import React from 'react'
import Badge from './Badge'
import { motion } from 'framer-motion'

interface SectionHeaderProps {
  badgeText: string
  title: string
  description: string
  className?: string
  badgeVariant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline' | 'transparent'
  badgeSize?: 'sm' | 'md' | 'lg'
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  badgeText,
  title,
  description,
  className = '',
  badgeVariant = 'primary',
  badgeSize = 'md'
}) => {
  return (
    <motion.div 
      className={`text-center mb-12 md:mb-16 lg:mb-20 ${className}`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mb-4 md:mb-6 lg:mb-8"
      >
        <Badge variant={badgeVariant} size={badgeSize}>
          {badgeText}
        </Badge>
      </motion.div>
      
      <motion.h2 
        className="text-2xl xl:text-4xl font-bold text-gray-900 mb-4 lg:mb-6  leading-tight"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        {title}
      </motion.h2>
      
      <motion.p 
        className=" text-gray-600 max-w-3xl md:max-w-4xl lg:max-w-5xl mx-auto leading-relaxed px-4"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        {description}
      </motion.p>
    </motion.div>
  )
}

export default SectionHeader
