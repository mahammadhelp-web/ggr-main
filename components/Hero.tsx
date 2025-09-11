'use client'

import React, { useEffect, useMemo, useState } from 'react';
import UpcomingEvent from './UpcomingEvent';
import { motion } from 'framer-motion';
import { Button } from './ui';

const Hero = () => {
  const [forms, setForms] = useState<Array<{ _id: string; title: string; url: string }>>([])
  const [loadingForms, setLoadingForms] = useState(false)

  useEffect(() => {
    const loadForms = async () => {
      try {
        setLoadingForms(true)
        const res = await fetch('/api/forms')
        if (!res.ok) throw new Error('Formlar yüklenemedi')
        const json = await res.json()
        const data = Array.isArray(json?.data) ? json.data : []
        setForms(data.map((f: any) => ({ _id: String(f._id), title: f.title, url: f.url })))
      } catch {
        setForms([])
      } finally {
        setLoadingForms(false)
      }
    }
    loadForms()
  }, [])

  const vakaForm = useMemo(() => {
    const lowerIncludes = (s?: string) => (s || '').toLowerCase()
    return (
      forms.find(f => lowerIncludes(f.title).includes('vaka')) || null
    )
  }, [forms])

  const trackFormClick = async (form: { _id: string; title: string; url: string } | null) => {
    if (!form) return
    try {
      await fetch('/api/forms-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId: form._id, title: form.title, url: form.url })
      })
    } catch {}
  }

  return (
    <section id="home" className="md:min-h-screen bg-gradient-to-br from-[#397FF3] to-[#102A7A] flex items-center justify-center w-full   ">

      <div className="container mx-auto px-4 sm:px-6 lg:px-8  relative z-10 ">
        {/* Hero Content - Responsive centering and spacing */}
        <div className="flex flex-col items-center md:min-h-screen space-y-4  justify-between overflow-hidden">
          <div className="text-center max-w-3xl sm:max-w-3xl mx-auto  space-y-4">
            {/* Main Title - Responsive sizing */}
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-3xl italic font-extralight text-white  pt-32   md:pt-60  tracking-wide">
              “Tek başına yaptıklarımız sınırlıdır, ama birlikte yaptıklarımızın sınırı yoktur.” <span className="font-bold not-italic"> H. Keller</span>
            </h1>

            {/* CTA: Vaka Gönder */}
            <div className="mt-5 sm:mt-6 flex justify-center">
              <Button
                variant="white"
                size="md"
                icon="external"
                href={vakaForm?.url}
                external={!!vakaForm?.url}
                onClick={() => trackFormClick(vakaForm)}
                disabled={loadingForms || !vakaForm?.url}
                className="bg-white text-gray-900 border-white/0 hover:bg-white/95 shadow-xl hover:shadow-2xl"
              >
                Vaka Gönder
              </Button>
            </div>
          </div>

          {/* Upcoming Events Section*/}
          <div
            id='events'
            className="w-full max-w-5xl sm:max-w-6xl mx-auto flex"
          >
            <UpcomingEvent />
          </div>
        </div>
        </div>
      
      </section>
  );
};

export default Hero;
