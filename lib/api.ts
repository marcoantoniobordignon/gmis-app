import type { Opportunity, AlertDelivery } from '../types'
import { MOCK_OPPORTUNITIES, MOCK_DELIVERIES } from './mockData'

const API_BASE    = process.env.NEXT_PUBLIC_API_BASE_URL    ?? 'http://localhost:3003'
const ALERTS_BASE = process.env.NEXT_PUBLIC_ALERTS_BASE_URL ?? 'http://localhost:3004'

const isServer = typeof window === 'undefined'

async function get<T>(url: string, opts?: RequestInit): Promise<T> {
  const fetchOpts: RequestInit = { ...opts }
  if (isServer) {
    (fetchOpts as Record<string, unknown>).next = { revalidate: 30 }
  }
  // Timeout rápido para não travar a UI quando backend está offline
  if (!fetchOpts.signal) {
    fetchOpts.signal = AbortSignal.timeout(3000)
  }
  const res = await fetch(url, fetchOpts)
  if (!res.ok) throw new Error(`API ${res.status}: ${url}`)
  return res.json()
}

async function safeGet<T>(url: string, fallback: T, opts?: RequestInit): Promise<T> {
  try {
    return await get<T>(url, opts)
  } catch {
    return fallback
  }
}

// ── Filtro local de oportunidades mock ──
function filterMockOpportunities(params: {
  limit?: number; min_score?: number; mineral?: string; tier?: string;
}): { count: number; opportunities: Opportunity[] } {
  let filtered = [...MOCK_OPPORTUNITIES]

  if (params.min_score) {
    filtered = filtered.filter(o => o.score_total >= params.min_score!)
  }
  if (params.mineral && params.mineral !== 'ALL') {
    filtered = filtered.filter(o => o.minerals.includes(params.mineral!))
  }
  if (params.tier && params.tier !== 'ALL') {
    filtered = filtered.filter(o => o.score_tier === params.tier)
  }

  filtered.sort((a, b) => b.score_total - a.score_total)

  const limit = params.limit ?? 50
  const sliced = filtered.slice(0, limit)

  return { count: sliced.length, opportunities: sliced }
}

export const fetchOpportunities = (params: {
  limit?: number; min_score?: number; mineral?: string; tier?: string;
} = {}) => {
  const qs = new URLSearchParams()
  if (params.limit)     qs.set('limit',     String(params.limit))
  if (params.min_score) qs.set('min_score', String(params.min_score))
  if (params.mineral && params.mineral !== 'ALL') qs.set('mineral', params.mineral)
  if (params.tier    && params.tier    !== 'ALL') qs.set('tier',    params.tier)
  return safeGet<{ count: number; opportunities: Opportunity[] }>(
    `${API_BASE}/api/opportunities?${qs}`,
    filterMockOpportunities(params)
  )
}

export const fetchOpportunity = (filingId: number) =>
  safeGet<Opportunity | null>(
    `${API_BASE}/api/opportunities/${filingId}`,
    MOCK_OPPORTUNITIES.find(o => o.filing_id === filingId) ?? null
  )

export const fetchStats = () =>
  safeGet<{
    total: number; exceptional: number; high: number; moderate: number;
    low: number; blocked: number; alerts_sent: number; avg_score: number;
    new_this_week: number;
    top_minerals: Array<{ mineral: string; count: number }>;
    top_states: Array<{ state: string; count: number }>;
  }>(`${API_BASE}/api/stats`, {
    total: MOCK_OPPORTUNITIES.filter(o => !o.is_blocked).length,
    exceptional: MOCK_OPPORTUNITIES.filter(o => o.score_tier === 'EXCEPTIONAL').length,
    high: MOCK_OPPORTUNITIES.filter(o => o.score_tier === 'HIGH').length,
    moderate: MOCK_OPPORTUNITIES.filter(o => o.score_tier === 'MODERATE').length,
    low: MOCK_OPPORTUNITIES.filter(o => o.score_tier === 'LOW').length,
    blocked: MOCK_OPPORTUNITIES.filter(o => o.is_blocked).length,
    alerts_sent: MOCK_OPPORTUNITIES.filter(o => o.alert_sent).length,
    avg_score: Math.round(
      MOCK_OPPORTUNITIES.filter(o => !o.is_blocked).reduce((s, o) => s + o.score_total, 0) /
      MOCK_OPPORTUNITIES.filter(o => !o.is_blocked).length
    ),
    new_this_week: 5,
    top_minerals: [
      { mineral: 'Au', count: 9 }, { mineral: 'Cu', count: 3 }, { mineral: 'Nb', count: 3 },
      { mineral: 'Fe', count: 2 }, { mineral: 'Mn', count: 2 }, { mineral: 'Li', count: 1 },
      { mineral: 'Ni', count: 1 },
    ],
    top_states: [
      { state: 'Para', count: 5 }, { state: 'Goias', count: 4 }, { state: 'Minas Gerais', count: 4 },
      { state: 'Bahia', count: 2 }, { state: 'Mato Grosso', count: 1 }, { state: 'Amazonas', count: 1 },
    ],
  })

export const fetchDeliveries = (limit = 200) =>
  safeGet<{ count: number; deliveries: AlertDelivery[] }>(
    `${ALERTS_BASE}/api/deliveries?limit=${limit}`,
    { count: MOCK_DELIVERIES.length, deliveries: MOCK_DELIVERIES.slice(0, limit) }
  )

export const fetchRecipients = () =>
  safeGet<{ recipients: Array<{ id: number; name: string; email: string; channels: string[]; min_score_threshold: number; active: boolean }> }>(
    `${ALERTS_BASE}/api/recipients`,
    { recipients: [
      { id: 1, name: 'Admin GMIS', email: 'admin@holding.com.br', channels: ['email', 'whatsapp'], min_score_threshold: 60, active: true },
      { id: 2, name: 'Geólogo Sênior', email: 'geologo@holding.com.br', channels: ['email'], min_score_threshold: 70, active: true },
      { id: 3, name: 'Diretor Operacional', email: 'diretor@holding.com.br', channels: ['email', 'whatsapp'], min_score_threshold: 80, active: true },
    ]}
  )

export const triggerDigest = () =>
  fetch(`${ALERTS_BASE}/api/digest/trigger`, { method: 'POST' }).catch(() => new Response(null, { status: 202 }))
