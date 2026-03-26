export type ScoreTier = 'EXCEPTIONAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'CRITICAL'

export interface ScoreBreakdown {
  grade: { value: number; weight: number; weighted: number }
  resource: { value: number; weight: number; weighted: number }
  regulatory: { value: number; weight: number; weighted: number }
  infrastructure: { value: number; weight: number; weighted: number }
  stage: { value: number; weight: number; weighted: number }
}

export interface Opportunity {
  id: number
  filing_id: number
  company: string
  project_name: string
  minerals: string[]
  state_province: string | null
  municipality: string | null
  center_lat: number | null
  center_lon: number | null
  score_total: number
  score_tier: ScoreTier
  score_grade: number
  score_resource: number
  score_regulatory: number
  score_infrastructure: number
  score_stage: number
  score_breakdown: ScoreBreakdown | null
  is_blocked: boolean
  block_reason: string | null
  buffer_radius_km: number | null
  buffer_geojson: object | null
  buffer_mineral_density: number | null
  buffer_deposits_count: number | null
  buffer_context: string | null
  alert_sent: boolean
  reviewed: boolean
  reviewer_notes: string | null
  created_at: string
}

export interface AlertDelivery {
  id: number
  filing_id: number
  opportunity_id: number
  recipient_name: string
  email: string | null
  whatsapp_number: string | null
  channel: 'email' | 'whatsapp'
  event_type: string
  status: 'pending' | 'sent' | 'failed' | 'suppressed'
  message_id: string | null
  error_message: string | null
  attempt_count: number
  sent_at: string | null
  created_at: string
}

export const MINERAL_CONFIG: Record<string, { icon: string; color: string; label: string }> = {
  Au: { icon: '\u{1F947}', color: '#C89A2D', label: 'Ouro' },
  Cu: { icon: '\u{1F535}', color: '#1D8080', label: 'Cobre' },
  Fe: { icon: '\u2699\uFE0F', color: '#A04228', label: 'Ferro' },
  Li: { icon: '\u26A1', color: '#7B5DBF', label: 'Litio' },
  Ni: { icon: '\u{1F529}', color: '#1F804A', label: 'Niquel' },
  Mn: { icon: '\u{1F9F2}', color: '#B89425', label: 'Manganes' },
  Nb: { icon: '\u{1F48E}', color: '#7050B8', label: 'Niobio' },
}

export const TIER_CONFIG: Record<ScoreTier, { label: string; color: string; emoji: string; bgClass: string }> = {
  EXCEPTIONAL: { label: 'Excepcional', color: '#C89A2D', emoji: '\u2B50', bgClass: 'bg-gold-500/15' },
  HIGH:        { label: 'Alto',        color: '#22C55E', emoji: '\u{1F7E2}', bgClass: 'bg-green-500/15' },
  MODERATE:    { label: 'Moderado',    color: '#F59E0B', emoji: '\u{1F7E1}', bgClass: 'bg-amber-500/15' },
  LOW:         { label: 'Baixo',       color: '#EF4444', emoji: '\u{1F534}', bgClass: 'bg-red-500/15'   },
  CRITICAL:    { label: 'Critico',     color: '#6B7280', emoji: '\u26D4', bgClass: 'bg-gray-500/10'  },
}
