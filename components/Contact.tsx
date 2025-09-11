'use client'

import { useState, useMemo, useCallback } from 'react'
import { HiMail, HiPhone, HiLocationMarker, HiPaperAirplane } from 'react-icons/hi'
import { FaInstagram, FaTwitter, FaWhatsapp, FaLinkedin, FaYoutube, FaFacebook } from 'react-icons/fa'
import { Button, Badge, Input, Textarea, RadioGroup } from './ui'
import { motion } from 'framer-motion'
import { useSiteSettings } from '@/hooks/useSiteSettings'

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  subject: 'general',
  message: ''
}

const fallbackSettings = {
  contactEmail: 'info@ggrd.org.tr',
  contactPhone: '+90 (212) 555 0123',
  address: 'İstanbul, Türkiye',
  socialMedia: {
    instagram: '#',
    twitter: '#',
    linkedin: '#',
    youtube: '#',
    facebook: '#'
  }
}

const Contact = () => {
  const { settings, loading } = useSiteSettings();
  const [formData, setFormData] = useState(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({})
  const [lastError, setLastError] = useState<string>('')

  const currentSettings = useMemo(() => (loading && !settings ? fallbackSettings : settings), [settings, loading])

  const contactInfo = useMemo(() => [
    {
      icon: HiMail,
      content: currentSettings?.contactEmail || fallbackSettings.contactEmail,
      link: `mailto:${currentSettings?.contactEmail || fallbackSettings.contactEmail}`
    },
    {
      icon: HiPhone,
      content: currentSettings?.contactPhone || fallbackSettings.contactPhone,
      link: `tel:${currentSettings?.contactPhone || fallbackSettings.contactPhone}`
    },
    // {
    //   icon: HiLocationMarker,
    //   content: currentSettings?.address || fallbackSettings.address,
    //   link: '#'
    // }
  ], [currentSettings])

  const socialMediaLinks = useMemo(() => [
    { icon: FaInstagram, href: currentSettings?.socialMedia?.instagram || '#', name: 'Instagram' },
    { icon: FaTwitter, href: currentSettings?.socialMedia?.twitter || '#', name: 'Twitter' },
    { icon: FaLinkedin, href: currentSettings?.socialMedia?.linkedin || '#', name: 'LinkedIn' },
    { icon: FaYoutube, href: currentSettings?.socialMedia?.youtube || '#', name: 'YouTube' },
    { icon: FaFacebook, href: currentSettings?.socialMedia?.facebook || '#', name: 'Facebook' }
  ], [currentSettings])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }, [])

  const validateForm = useCallback(() => {
    const errors: { [key: string]: string } = {}
    if (!formData.firstName.trim()) errors.firstName = 'Ad alanı zorunludur'
    if (!formData.lastName.trim()) errors.lastName = 'Soyad alanı zorunludur'
    if (!formData.email.trim()) {
      errors.email = 'E-posta alanı zorunludur'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Geçerli bir e-posta adresi girin'
    }
    if (!formData.message.trim()) errors.message = 'Mesaj alanı zorunludur'
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }, [formData])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) {
      setSubmitStatus('error')
      return
    }
    setIsSubmitting(true)
    setSubmitStatus('idle')
    setValidationErrors({})
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (result.success) {
        setSubmitStatus('success')
        setFormData(initialForm)
        setValidationErrors({})
        setLastError('')
      } else {
        if (result.error === 'RATE_LIMIT_EXCEEDED') {
          throw new Error(`Rate limit aşıldı: ${result.message}`)
        } else {
          throw new Error(result.message || 'Mesaj gönderilemedi')
        }
      }
    } catch (error: any) {
      setSubmitStatus('error')
      setLastError(error?.message || '')
    } finally {
      setIsSubmitting(false)
    }
  }, [formData, validateForm])

  return (
    <section id="contact" className="min-h-screen flex items-center relative overflow-hidden py-8 md:py-12 lg:py-20">
      <div className="container-custom relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
        
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Bizimle <span className="bg-gradient-to-r from-[#007AFF] to-[#133083] bg-clip-text text-transparent">İletişime Geçin</span>
          </h2>
          <div className="w-24 h-1 rounded-full bg-gradient-to-r from-[#08BCF8] via-[#0789F7] via-[#065DF4] to-[#093B9E] mb-6 mx-auto"></div>

          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Sorularınız için bizimle iletişime geçin. Size en kısa sürede dönüş yapacağız.
          </p>
        </motion.div>
        <motion.div
          className="grid lg:grid-cols-2 bg-white p-2 drop-shadow-2xl rounded-2xl lg:rounded-3xl gap-6 lg:gap-0"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <motion.div
            className="bg-gradient-to-br from-[#3A80F4] to-[#1E41B0] rounded-2xl lg:rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between h-full order-2 lg:order-1 relative overflow-hidden"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <div className="absolute bottom-0 right-0 pointer-events-auto transition-all duration-500 group ">
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-36 lg:h-36 rounded-full -ml-4 sm:-ml-5 lg:-ml-6 z-10 bg-gradient-to-br from-blue-500 to-[#1E41B0] absolute drop-shadow-xl 
                transition-all duration-500 group-hover:scale-110 group-hover:translate-x-2 group-hover:translate-y-2"></div>
              <div className="w-40 h-40 sm:w-48 sm:h-48 lg:w-56 lg:h-56 bg-white/30 rounded-full -mr-8 sm:-mr-10 lg:-mr-12 -mb-8 sm:-mb-10 lg:-mb-12 bg-gradient-to-br from-[#3A80F4] to-[#1E41B0] drop-shadow-xl 
                transition-all duration-500 group-hover:scale-110 group-hover:-translate-x-2 group-hover:-translate-y-2"></div>
            </div>
            <motion.div
              className="mb-6 md:mb-8 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 pt-4">
                İletişim Bilgileri
              </h3>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                İletişim için aşağıdaki bilgileri kullanabilirsiniz.
              </p>
            </motion.div>
            <motion.div
              className="space-y-3 sm:space-y-4 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              {contactInfo.map((info, index) => (
                <motion.div
                  key={index}
                  className="flex items-center space-x-3 sm:space-x-4 group"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 + index * 0.07 }}
                  viewport={{ once: true }}
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                      <info.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <a
                      href={info.link}
                      className="text-sm sm:text-base text-white/90 font-light hover:text-white transition-colors duration-300 break-words"
                    >
                      {info.content}
                    </a>
                  </div>
                </motion.div>
              ))}
            </motion.div>
            <motion.div
              className="flex gap-3 sm:gap-4 mt-6 sm:mt-8 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              {socialMediaLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer hidden"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.45 + index * 0.07 }}
                  viewport={{ once: true }}
                >
                  <social.icon className="w-4 h-4 sm:w-6 sm:h-6 text-primary-500" />
                </motion.a>
              ))}
            </motion.div>
          </motion.div>
          <motion.div
            className="p-4 sm:p-6 lg:p-8 lg:pl-12 order-1 lg:order-2"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Ad"
                  variant="minimal"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  placeholder=""
                  error={validationErrors.firstName || ''}
                />
                <Input
                  label="Soyad"
                  variant="minimal"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  placeholder=""
                  error={validationErrors.lastName || ''}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="E-posta"
                  variant="minimal"
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder=""
                  error={validationErrors.email || ''}
                />
                <Input
                  label="Telefon Numarası"
                  variant="minimal"
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+90 555 123 4567"
                />
              </div>
              <RadioGroup
                label="Konu Seçin"
                options={[
                  { value: 'general', label: 'Genel Soru' },
                  { value: 'resources', label: 'Kaynak İsteği' }
                ]}
                value={formData.subject}
                onChange={(value) => setFormData(prev => ({ ...prev, subject: value }))}
                variant="minimal"
              />
              <Textarea
                label="Mesaj"
                variant="minimal"
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="Mesajınızı buraya yazın..."
                error={validationErrors.message || ''}
              />
              {Object.keys(validationErrors).length > 0 && (
                <motion.div
                  className="p-3 sm:p-4 bg-red-50 border-2 border-red-200 rounded-xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="text-sm sm:text-base text-red-800 font-medium mb-2">
                    ❌ Form hataları bulundu
                  </p>
                  <p className="text-xs text-red-700">
                    Lütfen yukarıdaki hataları düzelttikten sonra tekrar deneyin.
                  </p>
                </motion.div>
              )}
              {submitStatus === 'success' && (
                <motion.div
                  className="p-3 sm:p-4 bg-green-50 border-2 border-green-200 rounded-xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="text-sm sm:text-base text-green-800 font-medium mb-2">
                    ✅ Mesajınız başarıyla gönderildi!
                  </p>
                  <p className="text-xs text-green-700">
                    En kısa sürede size dönüş yapacağız. Teşekkür ederiz.
                  </p>
                </motion.div>
              )}
              {submitStatus === 'error' && Object.keys(validationErrors).length === 0 && (
                <motion.div
                  className="p-3 sm:p-4 bg-red-50 border-2 border-red-200 rounded-xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="text-sm sm:text-base text-red-800 font-medium mb-2">
                    ❌ Mesaj gönderilirken bir hata oluştu
                  </p>
                  <p className="text-xs text-red-700">
                    Lütfen tekrar deneyin. Eğer problem davam ederse, daha sonra yenidən yoxlayın.
                  </p>
                  {lastError.includes('Rate limit') && (
                    <motion.div
                      className="mt-3 p-3 bg-orange-100 border border-orange-200 rounded-lg"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-xs text-orange-800 font-medium mb-1">
                        🚫 Rate Limit Aşıldı
                      </p>
                      <p className="text-xs text-orange-700">
                        Çox tez-tez form göndərirsiniz. Zəhmət olmasa bir az gözləyin və yenidən cəhd edin.
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={isSubmitting}
                disabled={isSubmitting}
                className="w-full"
              >
                {!isSubmitting && <HiPaperAirplane className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" />}
                {isSubmitting ? 'Gönderiliyor...' : 'Mesajı Gönder'}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default Contact
