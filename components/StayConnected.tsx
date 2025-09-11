'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Input } from './ui'

const StayConnected = () => {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setIsSubmitting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      setIsSubmitted(true)
      setEmail('')
    } catch (error) {
      console.error('Abonelik hatası:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="relative w-full py-16 sm:py-20 lg:py-24"
      style={{
        background: "linear-gradient(135deg, #387DEE 0%, #193C94 100%)"
      }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <motion.div
              className="group relative p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full text-center transition-colors duration-300"
            >
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
                Gelişmelerden Haberdar Olun
              </h3>
              <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 px-4 sm:px-8 md:px-16 lg:px-32 leading-relaxed">
                Deneyimli ve uzman girişimsel radyologlarımız, modern tekniklerle en iyi hizmeti sunar.
              </p>
              <motion.form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-0 max-w-md sm:max-w-lg mx-auto px-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <div className="relative flex-1">
                  <div className="relative flex items-center">
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="E-posta Adresi"
                      required
                      className="pr-32 sm:pr-40 py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="absolute right-0 top-1/2 -translate-y-1/2 rounded-r-lg flex items-center justify-center gap-1 sm:gap-2 h-10 sm:h-12 lg:h-14 px-4 sm:px-6 lg:px-8 mr-1 sm:mr-2 text-xs sm:text-sm lg:text-lg"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span className="hidden sm:inline">Gönderiliyor...</span>
                          <span className="sm:hidden">...</span>
                        </>
                      ) : isSubmitted ? (
                        <>
                          <span className="hidden sm:inline">Aboneliğiniz Onaylandı!</span>
                          <span className="sm:hidden">✓</span>
                        </>
                      ) : (
                        <>
                          <span className="hidden sm:inline">Abone Ol</span>
                          <span className="sm:hidden">Abone</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.form>
              {isSubmitted && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-green-300 text-sm"
                >
                  Başarıyla abone oldunuz! Güncellemeler için e-posta adresinizi kontrol edin.
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default StayConnected
