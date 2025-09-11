'use client'

import React from 'react'
import { Button } from './ui'
import { motion } from 'framer-motion'

const EskiYayinlarV2 = () => {
  return (
    <section
      id="past-events"
      className="relative overflow-hidden py-8 sm:py-12 lg:py-16"
      style={{
        background: "linear-gradient(135deg, #387DEE 0%, #193C94 100%)"
      }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="group relative p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full text-center transition-colors duration-300"
          >
            <div className="flex justify-center mb-4">
              <div className="bg-white/30 transition-colors backdrop-blur-md rounded-full p-3 sm:p-4 shadow-lg inline-flex items-center justify-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 sm:h-8 sm:w-8 text-white/80"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="8"
                    rx="3"
                    className="fill-white/20"
                  />
                  <path
                    d="M7 11V8a5 5 0 0110 0v3"
                    className="stroke-white/80"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="12"
                    cy="15"
                    r="1.5"
                    className="fill-white/60"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              Eski Yayınlar
            </h3>
            <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 px-4 sm:px-8 md:px-16 lg:px-32 leading-relaxed">
              Etkinliklerimiz, eğitim programlarımız ve projelerimiz ile genç girişimsel radyologların sesini duyurmasını ve birlikte daha güçlü bir gelecek inşa etmesini destekliyoruz. Bize katılın ve bu dinamik topluluğun bir parçası olun!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
              <Button
                variant="white"
                size="md"
                icon="arrow"
                className="w-full sm:w-auto"
              >
                Kaynağa Git
              </Button>
              <Button
                variant="transparent"
                size="md"
                icon="external"
                className="w-full sm:w-auto"
              >
                Erişim Talep Et
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default EskiYayinlarV2
