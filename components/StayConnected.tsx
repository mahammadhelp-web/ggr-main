'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Input } from './ui'

const StayConnected = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    hospitalName: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.hospitalName) return

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          ...formData,
          preferences: {
            eventNotifications: true,
            weeklyDigest: true,
            announcements: true
          }
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        setIsSubmitted(true)
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          hospitalName: ''
        })
      } else {
        // Handle error
        console.error('Subscription error:', data.message)
        // You could add error state here to show to user
      }
    } catch (error) {
      console.error('Subscription error:', error)
      // You could add error state here to show to user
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
                Canlı sunumlardan haberdar olmak için bilgilerinizi kaydedebilirsiniz.
              </p>
              <motion.form
                onSubmit={handleSubmit}
                className="max-w-2xl mx-auto px-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <div className="space-y-4 mb-4">
                  <Input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Adınız"
                    required
                    className="py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                  />
                  <Input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Soyadınız"
                    required
                    className="py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                  />
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="E-posta Adresi"
                    required
                    className="py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                  />
                  <Input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Telefon Numarası"
                    required
                    className="py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                  />
                  <Input
                    type="text"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleInputChange}
                    placeholder="Hastane adı"
                    required
                    className="py-3 sm:py-4 text-sm sm:text-base lg:text-lg"
                  />
                </div>
                <div className="flex justify-center mt-8">
                  <Button
                    type="submit"
                    variant="outline"
                    size="md"
                    className="px-8 py-3 sm:py-4 text-sm sm:text-base lg:text-lg border-white text-white hover:bg-white hover:text-blue-primary"
                  >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Gönderiliyor...
                    </>
                  ) : isSubmitted ? (
                    <>
                      ✓ Aboneliğiniz Onaylandı!
                    </>
                  ) : (
                    'Abone Ol'
                  )}
                  </Button>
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
