'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { HiUser } from 'react-icons/hi'
import { FaLinkedin, FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa'

const TEAM_MEMBERS = [
  {
    _id: '1',
    name: 'Dr. Aylin Demir',
    position: 'Girişimsel Radyolog (Non-Vasküler Odaklı)',
    bio: 'Görüntü rehberli prosedürler ve tümör ablasyon teknikleri konusunda uzmanlaşmıştır. Minimal invaziv tedavi yöntemleri üzerine uluslararası araştırmalara aktif olarak katkıda bulunmaktadır.',
    image: '',
    socialMedia: {
      facebook: '#',
      linkedin: '#',
      twitter: '#',
      instagram: '#'
    }
  },
  {
    _id: '2',
    name: 'Dr. Mehmet Kaya',
    position: 'Girişimsel Radyolog (Vasküler ve Onkoloji)',
    bio: 'Vasküler girişimler ve onkoloji ile ilgili prosedürlerde deneyimlidir. Genç radyologları yetiştirme konusunda tutkulu ve hasta bakımında mükemmellik arayışındadır.',
    image: '',
    socialMedia: {
      facebook: '#',
      linkedin: '#',
      twitter: '#',
      instagram: '#'
    }
  },
  {
    _id: '3',
    name: 'Dr. Selin Aras',
    position: 'Pediatrik Girişimsel Radyolog',
    bio: 'Pediatrik non-vasküler girişimler, drenaj prosedürleri ve hasta sonuçlarını iyileştirme konularına odaklanmıştır. Çocuk hastaların bakımında özel uzmanlığa sahiptir.',
    image: '',
    socialMedia: {
      facebook: '#',
      linkedin: '#',
      twitter: '#',
      instagram: '#'
    }
  }
]

const SOCIAL_ICONS = {
  facebook: FaFacebook,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  instagram: FaInstagram
}

const Takim: React.FC = () => {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section
      id="team"
      className="py-20 bg-white relative overflow-hidden min-h-screen flex items-center justify-center"
    >
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Uzman Ekibimizle Tanışın
          </h2>
          <div className="w-24 h-1 rounded-full bg-gradient-to-r from-[#08BCF8] via-[#0789F7] via-[#065DF4] to-[#093B9E] mb-6 mx-auto"></div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Deneyimli ve uzman radyologlarımız, modern tekniklerle en iyi hizmeti sunmaktadır.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {TEAM_MEMBERS.map((member, index) => (
            <motion.div
              key={member._id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.6,
                delay: prefersReducedMotion ? 0 : index * 0.1
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -5 }}
              className="group bg-white rounded-2xl p-6 text-center"
            >
              <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={e => {
                      const target = e.currentTarget as HTMLImageElement
                      target.style.display = 'none'
                      const next = target.nextElementSibling as HTMLElement
                      if (next) next.classList.remove('hidden')
                    }}
                  />
                ) : null}
                <HiUser className={`w-16 h-16 text-gray-400 ${member.image ? 'hidden' : ''}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
              <p className="text-purple-600 font-medium mb-4">{member.position}</p>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3">{member.bio}</p>
              <div className="flex items-center justify-center gap-3">
                {Object.entries(member.socialMedia || {}).map(([key, url]) => {
                  if (!url) return null
                  const Icon = SOCIAL_ICONS[key as keyof typeof SOCIAL_ICONS]
                  if (!Icon) return null
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener nofollow"
                      title={key.charAt(0).toUpperCase() + key.slice(1)}
                      className={`w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:text-white transition-all duration-300 ${
                        key === 'facebook'
                          ? 'hover:bg-blue-600'
                          : key === 'linkedin'
                          ? 'hover:bg-blue-600'
                          : key === 'twitter'
                          ? 'hover:bg-blue-400'
                          : key === 'instagram'
                          ? 'hover:bg-pink-600'
                          : ''
                      }`}
                      aria-label={`${key.charAt(0).toUpperCase() + key.slice(1)} - ${member.name}`}
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  )
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Takim
