'use client'

import { useState, useEffect, useMemo } from 'react'
import { HiClock } from 'react-icons/hi'
import { Button } from './ui'
import { motion } from 'framer-motion'
import { useLocalStorage } from '../hooks/useLocalStorage'

interface EventData {
  id: string
  title: string
  description: string
  start: string
  end?: string
  url?: string
  meetLink?: string
}

type EventCache = {
  event: EventData | null
  fetchedAt: number
}

const ONE_HOUR_MS = 60 * 60 * 1000
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000
const DEFAULT_EVENT_DURATION_MS = 2 * 60 * 60 * 1000

const SKELETON_COUNTDOWN = { days: 0, hours: 0, minutes: 0, seconds: 0 }

const YOUTUBE_REGEX = /https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/[\w\-?=&#.%/]+/i

const UpcomingEvent = () => {
  const [event, setEvent] = useState<EventData | null>(null)
  const [countdown, setCountdown] = useState(SKELETON_COUNTDOWN)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [isPast, setIsPast] = useState(false)
  const [bypassCache, setBypassCache] = useState(false)
  const { value: cache, setValue: setCache } = useLocalStorage<EventCache>(
    'upcomingEventCache',
    { event: null, fetchedAt: 0 }
  )

  // Prevent hydration issues
  useEffect(() => setMounted(true), [])

  // Detect refresh=1 in URL to bypass caches
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const refresh = (params.get('refresh') || '').toLowerCase()
      if (refresh === '1' || refresh === 'true') {
        setBypassCache(true)
        setCache({ event: null, fetchedAt: 0 })
      }
    } catch {}
    // eslint-disable-next-line
  }, [])

  // Fetch event from API with client-side cache
  useEffect(() => {
    let isCancelled = false

    const applyEvent = (ev: EventData | null) => {
      if (isCancelled) return
      setEvent(ev)
      setLoading(false)
      if (ev?.start) {
        const startMs = new Date(ev.start).getTime()
        const endMs = ev.end ? new Date(ev.end).getTime() : (startMs + DEFAULT_EVENT_DURATION_MS)
        const now = Date.now()
        // Consider event "past" only after grace window expires
        setIsPast(now > (endMs + TWELVE_HOURS_MS))
      } else {
        setIsPast(false)
      }
    }

    const load = async () => {
      const now = Date.now()
      const hasFreshCache = cache && (now - cache.fetchedAt) < ONE_HOUR_MS

      if (hasFreshCache) {
        applyEvent(cache.event || null)
        return
      }

      if (cache?.event) {
        applyEvent(cache.event)
      }

      try {
        const apiUrl = bypassCache ? '/api/events?bypassCache=1' : '/api/events'
        const res = await fetch(apiUrl)
        const json = await res.json()
        const ev = (json?.event as EventData | null) || null
        setCache({ event: ev, fetchedAt: Date.now() })
        if (!hasFreshCache) {
          applyEvent(ev)
        }
      } catch {
        if (!isCancelled && !cache?.event) setLoading(false)
      }
    }

    load()
    return () => { isCancelled = true }
    // eslint-disable-next-line
  }, [])

  // Countdown timer
  useEffect(() => {
    if (!event || !mounted) return

    const timer = setInterval(() => {
      const now = Date.now()
      const startMs = new Date(event.start).getTime()
      const endMs = event.end ? new Date(event.end).getTime() : (startMs + DEFAULT_EVENT_DURATION_MS)
      const distanceToStart = startMs - now

      if (distanceToStart > 0) {
        setCountdown({
          days: Math.floor(distanceToStart / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distanceToStart % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distanceToStart % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distanceToStart % (1000 * 60)) / 1000)
        })
        setIsPast(false)
      } else {
        // After start: keep showing as not past until grace window ends
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        const isAfterGrace = now > (endMs + TWELVE_HOURS_MS)
        setIsPast(isAfterGrace)
        if (isAfterGrace) {
          clearInterval(timer)
        }
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [event, mounted])

  // Memoized helpers
  const joinUrl = useMemo(() => {
    if (!event) return undefined
    const candidates = [event.url, event.meetLink]
    const youtube = candidates.find(u => u && YOUTUBE_REGEX.test(u || ''))
    return youtube || (candidates.find(Boolean) as string | undefined)
  }, [event])

  const isYoutubeLink = useMemo(
    () => !!(joinUrl && YOUTUBE_REGEX.test(joinUrl)),
    [joinUrl]
  )

  const calendarUrl = useMemo(() => {
    if (!event?.start) return undefined
    const start = new Date(event.start)
    const end = event.end ? new Date(event.end) : new Date(start.getTime() + 60 * 60 * 1000)
    const toCal = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
    const text = encodeURIComponent(event.title || 'Etkinlik')
    const details = encodeURIComponent(event.description || '')
    const dates = `${toCal(start)}/${toCal(end)}`
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}&dates=${dates}`
  }, [event])

  const primaryCta = useMemo(() => {
    if (isPast) {
      if (isYoutubeLink && joinUrl) {
        return { label: 'Kaydı İzle', href: joinUrl, external: true, disabled: false, icon: 'youtube' as const }
      }
      return { label: 'Eski Yayınlar', href: '#past-events', external: false, disabled: false, icon: 'arrow' as const }
    }
    return { label: 'Canlıyı İzle', href: joinUrl, external: !!joinUrl, disabled: !joinUrl, icon: 'youtube' as const }
  }, [isPast, isYoutubeLink, joinUrl])

  // Skeleton while mounting
  if (!mounted) {
    return (
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-6xl mx-auto font-inter">
        <div className="w-full bg-gradient-to-br from-primary-500 to-primary-700">
          <div className="flex justify-center pt-6 pb-4">
            <div className="h-8 w-32 bg-orange-500/50 rounded-full"></div>
          </div>
          <div className="flex justify-center items-center gap-8 sm:gap-12 pb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 w-16 bg-white/20 rounded"></div>
            ))}
          </div>
        </div>
        <div className="px-6 sm:px-8 md:px-12 py-8 sm:py-10 md:py-12">
          <div className="h-8 sm:h-10 md:h-12 bg-gray-200 rounded mb-4 sm:mb-6"></div>
          <div className="h-4 sm:h-5 bg-gray-200 rounded mb-4 sm:mb-6"></div>
          <div className="h-16 sm:h-20 md:h-24 bg-gray-200 rounded mb-8 sm:mb-10"></div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-lg mx-auto">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-10 sm:h-12 bg-gray-200 rounded-xl flex-1"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Loading skeleton
  if (loading) {
    return (
      <motion.div
        className="bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-6xl mx-auto font-inter"
        tabIndex={-1}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full bg-gradient-to-br from-primary-500 to-primary-700">
          <div className="flex justify-center pt-6 pb-4">
            <div className="h-8 w-32 bg-orange-500/50 rounded-full animate-pulse"></div>
          </div>
          <div className="flex justify-center items-center gap-8 sm:gap-12 pb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 w-16 bg-white/20 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        <div className="px-6 sm:px-8 md:px-12 py-8 sm:py-10 md:py-12">
          <div className="h-8 sm:h-10 md:h-12 bg-gray-200 rounded mb-4 sm:mb-6 animate-pulse"></div>
          <div className="h-4 sm:h-5 bg-gray-200 rounded mb-4 sm:mb-6 animate-pulse"></div>
          <div className="h-16 sm:h-20 md:h-24 bg-gray-200 rounded mb-8 sm:mb-10 animate-pulse"></div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-lg mx-auto">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-10 sm:h-12 bg-gray-200 rounded-xl flex-1 animate-pulse"></div>
            ))}
          </div>
        </div>
      </motion.div>
    )
  }

  // No event
  if (!event) {
    return (
      <motion.div
        className="bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-6xl mx-auto font-inter"
        tabIndex={-1}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center py-12">
          <HiClock className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-gray-400" />
        </div>
        <div className="px-6 sm:px-8 md:px-12 py-8 sm:py-10 md:py-12">
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
              Yakın zamanda etkinlik yok
            </h3>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg mb-8 sm:mb-10">
              Yeni etkinliklerden haberdar olmak için bizi takip edin
            </p>
            <Button variant="primary" size="md" icon="arrow">
              Etkinlikleri İncele
            </Button>
          </div>
        </div>
      </motion.div>
    )
  }

  // Main event card
  return (
    <motion.div
      className="bg-white rounded-t-3xl shadow-2xl overflow-hidden w-full max-w-6xl mx-auto font-inter mx-4 sm:mx-6 lg:mx-auto"
      tabIndex={-1}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header with Countdown */}
      <div className="w-full bg-gradient-to-br from-primary-500 to-primary-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="flex justify-center pt-6 pb-4">
          <span className="bg-orange-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
            {isPast ? 'Eski Etkinlik' : 'Yaklaşan Etkinlik'}
          </span>
        </div>
        {!isPast && (
          <motion.div
            className="flex justify-center items-center gap-2 sm:gap-4 md:gap-6 pb-8 px-4"
            tabIndex={-1}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {[
              { value: countdown.days, label: 'Gün', delay: 0.3, text: 'text-white/90 font-regular' },
              { value: countdown.hours, label: 'Saat', delay: 0.4, text: 'text-white/80 font-medium' },
              { value: countdown.minutes, label: 'Dakika', delay: 0.5, text: 'text-white/80 font-medium' },
              { value: countdown.seconds, label: 'Saniye', delay: 0.6, text: 'text-white/80 font-medium' }
            ].map((item, idx) => (
              <span key={item.label} className="flex items-center">
                {idx > 0 && (
                  <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white">:</div>
                )}
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: item.delay }}
                >
                  <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-1 sm:mb-2">
                    {item.value}
                  </div>
                  <div className={`text-xs sm:text-sm md:text-base ${item.text}`}>{item.label}</div>
                </motion.div>
              </span>
            ))}
          </motion.div>
        )}
      </div>

      {/* Event Content */}
      <div className="px-6 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-8 sm:py-10 md:py-12 lg:mx-40">
        <motion.h3
          className="text-xl sm:text-2xl md:text-3xl lg:text-3xl text-center font-medium text-gray-900 mb-4 leading-tight"
          tabIndex={-1}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {event.title}
        </motion.h3>
        <motion.div
          className="text-center mb-8 sm:mb-8"
          tabIndex={-1}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {event.description && (
            <p className="text-gray-700 text-sm sm:text-base md:text-lg leading-relaxed">
              {event.description}
            </p>
          )}
        </motion.div>
        <motion.div
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-md sm:max-w-lg mx-auto justify-center"
          tabIndex={-1}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Button
            variant="primary"
            size="md"
            icon={primaryCta.icon}
            className="flex-1 text-sm sm:text-base font-medium min-h-[44px]"
            href={primaryCta.href}
            external={primaryCta.external}
            disabled={primaryCta.disabled}
          >
            {primaryCta.label}
          </Button>
          {!isPast && (
            <Button
              variant="outline"
              size="md"
              icon="calendar"
              className="flex-1 text-sm sm:text-base text-gray-700 border-gray-300 hover:bg-gray-50 min-h-[44px]"
              href={calendarUrl}
              external={!!calendarUrl}
              disabled={!calendarUrl}
            >
              Takvime Ekle
            </Button>
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default UpcomingEvent
