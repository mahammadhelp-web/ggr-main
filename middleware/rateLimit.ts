import { NextApiRequest, NextApiResponse } from 'next'

// Rate limiting configuration
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 10 // Maximum 10 requests per 15 minutes
const MAX_REQUESTS_PER_MINUTE = 3 // Maximum 3 requests per minute

interface RateLimitData {
  count: number
  resetTime: number
  lastRequestTime: number
}

// In-memory store for rate limiting (production-da Redis istifadə edin)
const rateLimitStore = new Map<string, RateLimitData>()

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, data] of Array.from(rateLimitStore.entries())) {
    if (now > data.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 5 * 60 * 1000)

export function rateLimit(req: NextApiRequest, res: NextApiResponse) {
  const clientIP = req.headers['x-forwarded-for'] || 
                   req.headers['x-real-ip'] || 
                   req.connection.remoteAddress || 
                   'unknown'
  
  const clientKey = `rate_limit:${clientIP}`
  const now = Date.now()
  
  // Get or create rate limit data for this client
  let clientData = rateLimitStore.get(clientKey)
  
  if (!clientData) {
    clientData = {
      count: 0,
      resetTime: now + RATE_LIMIT_WINDOW,
      lastRequestTime: now
    }
    rateLimitStore.set(clientKey, clientData)
  }
  
  // Check if window has reset
  if (now > clientData.resetTime) {
    clientData.count = 0
    clientData.resetTime = now + RATE_LIMIT_WINDOW
  }
  
  // Check minute-based rate limit
  const timeSinceLastRequest = now - clientData.lastRequestTime
  if (timeSinceLastRequest < 60 * 1000) { // Less than 1 minute
    if (clientData.count >= MAX_REQUESTS_PER_MINUTE) {
      return {
        success: false,
        message: 'Çox tez-tez sorğu göndərirsiniz. Zəhmət olmasa 1 dəqiqə gözləyin.',
        retryAfter: Math.ceil((60 * 1000 - timeSinceLastRequest) / 1000)
      }
    }
  }
  
  // Check window-based rate limit
  if (clientData.count >= MAX_REQUESTS_PER_WINDOW) {
    const remainingTime = Math.ceil((clientData.resetTime - now) / 1000)
    return {
      success: false,
      message: `Rate limit aşıldı. ${Math.ceil(remainingTime / 60)} dəqiqə sonra yenidən cəhd edin.`,
      retryAfter: remainingTime
    }
  }
  
  // Update client data
  clientData.count++
  clientData.lastRequestTime = now
  rateLimitStore.set(clientKey, clientData)
  
  // Add rate limit headers
  res.setHeader('X-RateLimit-Limit', MAX_REQUESTS_PER_WINDOW)
  res.setHeader('X-RateLimit-Remaining', MAX_REQUESTS_PER_WINDOW - clientData.count)
  res.setHeader('X-RateLimit-Reset', new Date(clientData.resetTime).toISOString())
  
  return { success: true }
}

// Advanced rate limiting with different rules for different endpoints
export function advancedRateLimit(req: NextApiRequest, res: NextApiResponse, endpoint: string) {
  const clientIP = req.headers['x-forwarded-for'] || 
                   req.headers['x-real-ip'] || 
                   req.connection.remoteAddress || 
                   'unknown'
  
  const clientKey = `rate_limit:${endpoint}:${clientIP}`
  const now = Date.now()
  
  // Different rate limits for different endpoints
  const rateLimitConfig = {
    'contact': {
      window: 15 * 60 * 1000, // 15 minutes
      maxRequests: 5, // 5 contact form submissions per 15 minutes
      maxPerMinute: 1 // 1 contact form submission per minute
    },
    'auth': {
      window: 5 * 60 * 1000, // 5 minutes
      maxRequests: 10, // 10 auth attempts per 5 minutes
      maxPerMinute: 3 // 3 auth attempts per minute
    },
    'default': {
      window: 15 * 60 * 1000, // 15 minutes
      maxRequests: 20, // 20 requests per 15 minutes
      maxPerMinute: 5 // 5 requests per minute
    }
  }
  
  const config = rateLimitConfig[endpoint as keyof typeof rateLimitConfig] || rateLimitConfig.default
  
  // Get or create rate limit data for this client and endpoint
  let clientData = rateLimitStore.get(clientKey)
  
  if (!clientData) {
    clientData = {
      count: 0,
      resetTime: now + config.window,
      lastRequestTime: now
    }
    rateLimitStore.set(clientKey, clientData)
  }
  
  // Check if window has reset
  if (now > clientData.resetTime) {
    clientData.count = 0
    clientData.resetTime = now + config.window
  }
  
  // Check minute-based rate limit
  const timeSinceLastRequest = now - clientData.lastRequestTime
  if (timeSinceLastRequest < 60 * 1000) { // Less than 1 minute
    if (clientData.count >= config.maxPerMinute) {
      return {
        success: false,
        message: 'Çox tez-tez sorğu göndərirsiniz. Zəhmət olmasa 1 dəqiqə gözləyin.',
        retryAfter: Math.ceil((60 * 1000 - timeSinceLastRequest) / 1000),
        endpoint
      }
    }
  }
  
  // Check window-based rate limit
  if (clientData.count >= config.maxRequests) {
    const remainingTime = Math.ceil((clientData.resetTime - now) / 1000)
    return {
      success: false,
      message: `Rate limit aşıldı. ${Math.ceil(remainingTime / 60)} dəqiqə sonra yenidən cəhd edin.`,
      retryAfter: remainingTime,
      endpoint
    }
  }
  
  // Update client data
  clientData.count++
  clientData.lastRequestTime = now
  rateLimitStore.set(clientKey, clientData)
  
  // Add rate limit headers
  res.setHeader('X-RateLimit-Limit', config.maxRequests)
  res.setHeader('X-RateLimit-Remaining', config.maxRequests - clientData.count)
  res.setHeader('X-RateLimit-Reset', new Date(clientData.resetTime).toISOString())
  res.setHeader('X-RateLimit-Endpoint', endpoint)
  
  return { success: true }
}

// Utility function to get rate limit info
export function getRateLimitInfo(clientIP: string, endpoint: string = 'default') {
  const clientKey = `rate_limit:${endpoint}:${clientIP}`
  const clientData = rateLimitStore.get(clientKey)
  
  if (!clientData) {
    return {
      remaining: 20,
      resetTime: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      endpoint
    }
  }
  
  return {
    remaining: Math.max(0, 20 - clientData.count),
    resetTime: new Date(clientData.resetTime).toISOString(),
    endpoint
  }
}
