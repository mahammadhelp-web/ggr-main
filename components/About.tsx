'use client'

import React from 'react'
import Badge from '@/components/ui/Badge'
import { motion, useReducedMotion } from 'framer-motion'
import StayConnected from './StayConnected'

const statistics = [
  {
    label: 'Uzman',
    value: '200+',
    description: 'Girişimsel Radyoloji Uzmanı',
    color: 'blue',
  },
  {
    label: 'Etkinlik',
    value: '0-4',
    description: 'Haftalık Etkinlik',
    color: 'yellow',
  },
  // {
  //   label: 'Proje',
  //   value: '5+',
  //   description: 'Topluluk Projesi',
  //   color: 'green',
  // },
]

const About = () => {
  const prefersReducedMotion = useReducedMotion()

  return (
    <>
      <section
        id="about"
        className="relative overflow-hidden flex flex-col justify-center items-center text-center bg-white py-16 sm:py-20 lg:py-40  "
      >

        <div className="container flex flex-col justify-center items-center text-center mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="w-full max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
              viewport={{ once: true }}
            >
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                    <span className="text-black">Genç</span>{' '}
                    <span className="bg-gradient-to-r from-[#007AFF] to-[#133083] bg-clip-text text-transparent">Girişimsel Radyologlar</span>
                  </h2>
                  <div className="w-24 h-1 rounded-full bg-gradient-to-r from-[#08BCF8] via-[#0789F7] via-[#065DF4] to-[#093B9E] mb-6 mx-auto"></div>
                </div>
                <div className="space-y-4 px-4 sm:px-8 lg:px-20">
                  <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                    <span className="bg-gradient-to-r from-[#007AFF] to-[#133083] bg-clip-text text-transparent font-semibold">Genç Girişimsel Radyologlar</span> topluluğu, girişimsel radyolojiye ilgi duyan genç hekimleri bir araya getirmek amacıyla kurulmuştur. Bilgi paylaşımı, eğitim ve dayanışma ile mesleki gelişimi desteklemeyi hedefliyoruz.
                  </p>
                  <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                    Topluluğumuz, güncel bilimsel gelişmeleri takip ederek üyelerimizin mesleki vizyonunu genişletmeyi ve girişimsel radyolojinin ülkemizde daha etkin bir şekilde tanıtılmasını sağlamayı amaçlar.
                  </p>
                  <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                    Etkinliklerimiz, eğitim programlarımız ve projelerimizle genç radyologların sesini duyuruyor, birlikte daha güçlü bir gelecek inşa ediyoruz. Aramıza katılarak bu dinamik topluluğun bir parçası olabilirsiniz!
                  </p>
                </div>
                {/* İstatistikler */}
                {/* <div className="px-4 sm:px-8 lg:px-20 pt-8 w-full">
                  <div className="mx-auto mb-4 h-0.5 w-24 rounded-full bg-gradient-to-r from-blue-500/60 via-indigo-500/60 to-purple-500/60" />
                  <div className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8">
                    {statistics.map((stat) => (
                      <div
                        key={stat.label}
                        className="text-center p-4 rounded-xl transition-shadow"
                      >
                        <div
                          className={`bg-${stat.color}-500 text-white text-xs font-medium px-3 py-1 rounded-full mb-3 inline-block`}
                          title={stat.label}
                        >
                          {stat.label}
                        </div>
                        <div
                          className={`text-2xl sm:text-3xl font-bold text-${stat.color}-600 mb-1`}
                        >
                          {stat.value}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500">{stat.description}</div>
                      </div>
                    ))}
                  </div>
                </div> */}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      
      
    </>
  )
}

export default About
