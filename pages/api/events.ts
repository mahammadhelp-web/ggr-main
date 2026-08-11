import type { NextApiRequest, NextApiResponse } from 'next';
import ical, { VEvent } from 'node-ical';
import { EventDetector } from '../../utils/eventDetector';

type ParsedEvent = {
  id: string;
  title: string;
  description: string;
  start: string; // ISO
  end?: string;  // ISO
  location?: string;
  url?: string;
  meetLink?: string;
  isAllDay?: boolean;
};

type ApiResponse = {
  success: boolean;
  event?: ParsedEvent | null;
  fromCache?: boolean;
  error?: string;
};

let cachedEvent: ParsedEvent | null = null;
let lastFetchTs = 0;
const ONE_HOUR_MS = 60 * 60 * 1000;
const ISTANBUL_TZ = 'Europe/Istanbul';

function normalizeDescription(raw?: string): string {
  if (!raw) return '';
  let text = String(raw);
  // Unescape common ICS sequences
  text = text.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\/g, '');
  // Strip HTML tags if any slipped in
  text = text.replace(/<[^>]+>/g, ' ');
  // Remove URLs (we already surface url/meetLink separately)
  text = text.replace(/https?:\/\/[^\s)]+/gim, ' ');
  // Remove common Google Meet boilerplate (TR/AZ/EN) and phone/PIN lines
  const lines = text.split(/\n|\r\n?/g).map(l => l.trim());
  const cleanedLines: string[] = [];
  const patterns = [
    /google\s*meet/i,
    /(qoşul(un)?|katıl(ın)?|join)\s*:?/i,
    /(yaxud|və|veya|or)\s+.*(zəng edin|telefonla katıl|dial)/i,
    /pin\s*[:#]/i,
    /(daha\s*(çox|fazla)\s*telefon\s*nömr(əsi|esi)|more\s*phone\s*numbers)/i,
    /(meet\s*haqqında|about\s*meet)/i
  ];
  const phoneLike = /^(?:\+?\d[\d\s()\-]{5,}|\(\d{2,}\)\s*\d+)/;
  for (const line of lines) {
    if (!line) continue;
    if (patterns.some(rx => rx.test(line))) continue;
    if (phoneLike.test(line)) continue;
    cleanedLines.push(line);
  }
  text = cleanedLines.join(' ');
  // Collapse whitespace
  text = text.replace(/\s+/g, ' ').trim();
  // Return a short summary (max ~160 chars)
  if (text.length > 160) {
    text = text.slice(0, 157).trimEnd() + '…';
  }
  return text;
}

function getTimezoneOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(date);
  const partMap = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const utcLike = Date.UTC(
    Number(partMap.year),
    Number(partMap.month) - 1,
    Number(partMap.day),
    Number(partMap.hour),
    Number(partMap.minute),
    Number(partMap.second)
  );
  return utcLike - date.getTime();
}

function toWallClockMsInTz(date: Date, timeZone: string): number {
  return date.getTime() + getTimezoneOffsetMs(date, timeZone);
}

function extractFirstUrl(text?: string | null): string | undefined {
  if (!text) return undefined;
  const urlRegex = /https?:\/\/[^\s)]+/gim;
  const match = text.match(urlRegex);
  return match ? match[0] : undefined;
}

function extractMeetLink(text?: string | null): string | undefined {
  if (!text) return undefined;
  const meetRegex = /https?:\/\/meet\.google\.com\/[A-Za-z0-9\-]+/i;
  const m = text.match(meetRegex);
  return m ? m[0] : undefined;
}

function toIso(d?: Date | string | null): string | undefined {
  if (!d) return undefined;
  try {
    const date = typeof d === 'string' ? new Date(d) : d;
    return date.toISOString();
  } catch {
    return undefined;
  }
}

function pickMostRecentPastEvent(events: ParsedEvent[], nowUtcMs: number): ParsedEvent | null {
  const nowWallMs = toWallClockMsInTz(new Date(nowUtcMs), ISTANBUL_TZ);
  const past = events.filter(e => toWallClockMsInTz(new Date(e.start), ISTANBUL_TZ) <= nowWallMs);
  if (past.length === 0) return null;
  past.sort((a, b) => toWallClockMsInTz(new Date(b.start), ISTANBUL_TZ) - toWallClockMsInTz(new Date(a.start), ISTANBUL_TZ));
  return past[0] || null;
}

function pickNextUpcomingEvent(events: ParsedEvent[], nowUtcMs: number): ParsedEvent | null {
  const nowWallMs = toWallClockMsInTz(new Date(nowUtcMs), ISTANBUL_TZ);
  const upcoming = events.filter(e => toWallClockMsInTz(new Date(e.start), ISTANBUL_TZ) > nowWallMs);
  if (upcoming.length === 0) return null;
  upcoming.sort((a, b) => toWallClockMsInTz(new Date(a.start), ISTANBUL_TZ) - toWallClockMsInTz(new Date(b.start), ISTANBUL_TZ));
  return upcoming[0] || null;
}

async function fetchAndParseIcs(icsUrl: string): Promise<ParsedEvent[]> {
  let data: any;
  try {
    // Primary path: node-ical direct fetch
    data = await ical.async.fromURL(icsUrl);
  } catch (err) {
    // Fallback path: manual fetch with headers and timeout (helps on Vercel/edge-like envs)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const resp = await fetch(icsUrl, {
        method: 'GET',
        headers: {
          'user-agent': 'Mozilla/5.0 (compatible; GGRBot/1.0; +https://vercel.com)',
          'accept': 'text/calendar, text/plain, */*'
        },
        signal: controller.signal
      } as any);
      clearTimeout(timeout);
      if (!resp.ok) {
        throw new Error(`ICS fetch failed: ${resp.status} ${resp.statusText}`);
      }
      const text = await resp.text();
      data = ical.parseICS(text);
    } catch (innerErr) {
      clearTimeout(timeout);
      throw innerErr;
    }
  }

  const parsed: ParsedEvent[] = [];

  (Object.values(data) as any[]).forEach((item: any) => {
    if (item.type === 'VEVENT') {
      const v = item as VEvent;
      const rawDescription = (v.description as unknown as string) || '';
      const description = normalizeDescription(rawDescription);
      const location = (v.location as unknown as string) || undefined;
      const urlFromDesc = extractFirstUrl(rawDescription);
      const url = (v.url as unknown as string) || urlFromDesc;
      const meetLink = extractMeetLink(description) || extractMeetLink(url || '') || extractMeetLink(location || '');

      parsed.push({
        id: String(
          v.uid ||
          (v as any)?.id ||
          v.summary ||
          toIso(v.start) ||
          Math.random()
        ),
        title: String(v.summary || 'Etkinlik'),
        description: description || '',
        start: toIso(v.start)!,
        end: toIso(v.end),
        location,
        url,
        meetLink,
        isAllDay: !!(v.datetype === 'date' || (v as any).allDay)
      });
    }
  });

  // Filter invalid dates
  return parsed.filter(e => !!e.start);
}

// Background event detection function
async function checkForNewEvents(events: ParsedEvent[]): Promise<void> {
  try {
    const detector = new EventDetector();
    await detector.detectNewEvents(events);
  } catch (error) {
    console.error('Error detecting new events:', error);
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const icsUrl = process.env.GGR_CALENDAR_ICS;
  if (!icsUrl) {
    return res.status(500).json({ success: false, error: 'Missing GGR_CALENDAR_ICS env' });
  }

  const bypass = String(req.query.bypassCache || '').toLowerCase() === '1' || String(req.query.bypassCache || '').toLowerCase() === 'true';
  const debug = String(req.query.debug || '').toLowerCase() === '1' || String(req.query.debug || '').toLowerCase() === 'true';
  const testUrl = debug && typeof req.query.testUrl === 'string' ? String(req.query.testUrl) : '';

  const now = Date.now();
  const isCacheFresh = now - lastFetchTs < ONE_HOUR_MS;

  // Serve fresh cache immediately if available
  if (!bypass && isCacheFresh && cachedEvent) {
    return res.status(200).json({ success: true, event: cachedEvent, fromCache: true });
  }

  try {
    if (bypass) {
      // prevent downstream/proxy caching when explicitly bypassing
      res.setHeader('Cache-Control', 'no-store');
    }
    const events = await fetchAndParseIcs(testUrl || icsUrl);

    // Check for new events and send notifications (only when not bypassing cache)
    if (!bypass && !debug) {
      // Run this asynchronously to not block the API response
      setImmediate(() => {
        checkForNewEvents(events).catch(console.error);
      });
    }

    if (debug) {
      const sample = events.slice(0, 5).map(e => ({ id: e.id, title: e.title, start: e.start, end: e.end, url: e.url }));
      // @ts-ignore - debug fields for diagnostics only
      return res.status(200).json({ success: true, event: null, fromCache: false, eventsTotal: events.length, sample, usingUrl: testUrl || icsUrl });
    }

    // Try to pick upcoming first
    const upcoming = pickNextUpcomingEvent(events, now);
    let selected: ParsedEvent | null = upcoming;

    // If no upcoming, pick most recent past event
    if (!selected) {
      selected = pickMostRecentPastEvent(events, now);
    }

    if (selected) {
      // Only update process cache when not explicitly bypassing
      if (!bypass) {
        cachedEvent = selected;
        lastFetchTs = now;
      }
      return res.status(200).json({ success: true, event: selected, fromCache: false });
    }

    // If nothing parsed, fall back to previous cache if exists
    if (!bypass && cachedEvent) {
      return res.status(200).json({ success: true, event: cachedEvent, fromCache: true });
    }

    return res.status(200).json({ success: true, event: null });
  } catch (error: any) {
    // On error, serve last cached if available
    if (!bypass && cachedEvent) {
      return res.status(200).json({ success: true, event: cachedEvent, fromCache: true });
    }

    return res.status(500).json({ success: false, error: error?.message || 'Failed to fetch events' });
  }
}


