'use client'

import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import useSWR from 'swr'
import {
  Search, X, Layers, Flame, MapPin, ChevronRight, Moon, Mountain, Satellite,
  Target, AlertTriangle, CheckCircle2, Shield,
} from 'lucide-react'
import clsx from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchOpportunities } from '@/lib/api'
import type { Opportunity, ScoreTier } from '@/types'
import { TIER_CONFIG, MINERAL_CONFIG } from '@/types'
import { ScoreBadge, MineralTag, Skeleton } from '@/components/ui/primitives'

type MapStyleKey = 'dark' | 'satellite' | 'outdoors'

const GeoMap = dynamic(
  () => import('@/components/map/GeoMap').then((m) => ({ default: m.GeoMap })),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-navy-900 flex items-center justify-center">
        <div className="text-navy-400 text-sm flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-gold-500/30 border-t-gold-500 rounded-full animate-spin" />
          Carregando mapa...
        </div>
      </div>
    ),
  },
)

/* ─── Helpers ─── */

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const ALL_MINERALS = Object.keys(MINERAL_CONFIG)
const VISIBLE_TIERS: ScoreTier[] = ['EXCEPTIONAL', 'HIGH', 'MODERATE', 'LOW', 'CRITICAL']

const STYLE_OPTIONS: { key: MapStyleKey; label: string; icon: typeof Moon }[] = [
  { key: 'dark', label: 'Escuro', icon: Moon },
  { key: 'satellite', label: 'Satelite', icon: Satellite },
  { key: 'outdoors', label: 'Terreno', icon: Mountain },
]

const SCORE_DIMENSIONS = [
  { label: 'Teor mineral', key: 'score_grade' as const, max: 35 },
  { label: 'Recurso total', key: 'score_resource' as const, max: 20 },
  { label: 'Regulatório', key: 'score_regulatory' as const, max: 25 },
  { label: 'Infraestrutura', key: 'score_infrastructure' as const, max: 10 },
  { label: 'Fase do projeto', key: 'score_stage' as const, max: 10 },
]

/* ─── Page ─── */

export default function MapPage() {
  // Data
  const { data, isLoading } = useSWR(
    'opportunities-map',
    () => fetchOpportunities({ limit: 200 }),
    { refreshInterval: 120_000 },
  )

  // State
  const [selected, setSelected] = useState<Opportunity | null>(null)
  const [search, setSearch] = useState('')
  const [mineralFilters, setMineralFilters] = useState<string[]>([])
  const [tierFilters, setTierFilters] = useState<ScoreTier[]>([])
  const [showBuffers, setShowBuffers] = useState(false)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [mapStyle, setMapStyle] = useState<MapStyleKey>('dark')

  // Filtered opportunities
  const filtered = useMemo(() => {
    let opps = data?.opportunities ?? []
    if (search) {
      const q = search.toLowerCase()
      opps = opps.filter(
        (o) =>
          o.project_name.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.state_province?.toLowerCase().includes(q) ||
          o.municipality?.toLowerCase().includes(q) ||
          o.minerals.some((m) => m.toLowerCase().includes(q) || MINERAL_CONFIG[m]?.label.toLowerCase().includes(q)),
      )
    }
    if (mineralFilters.length > 0) {
      opps = opps.filter((o) => o.minerals.some((m) => mineralFilters.includes(m)))
    }
    if (tierFilters.length > 0) {
      opps = opps.filter((o) => tierFilters.includes(o.score_tier))
    }
    return opps
  }, [data, search, mineralFilters, tierFilters])

  // Stats
  const stats = useMemo(() => {
    const opps = filtered.filter((o) => o.center_lat && o.center_lon)
    return {
      total: opps.length,
      exceptional: opps.filter((o) => o.score_tier === 'EXCEPTIONAL').length,
      high: opps.filter((o) => o.score_tier === 'HIGH').length,
      moderate: opps.filter((o) => o.score_tier === 'MODERATE').length,
      low: opps.filter((o) => o.score_tier === 'LOW').length,
      critical: opps.filter((o) => o.score_tier === 'CRITICAL').length,
      avgScore: opps.length ? Math.round(opps.reduce((s, o) => s + o.score_total, 0) / opps.length) : 0,
    }
  }, [filtered])

  // Nearby opportunities when selected
  const nearby = useMemo(() => {
    if (!selected || !selected.center_lat || !selected.center_lon) return []
    return filtered
      .filter((o) => o.id !== selected.id && o.center_lat != null && o.center_lon != null)
      .map((o) => ({
        ...o,
        distance: haversineKm(selected.center_lat!, selected.center_lon!, o.center_lat!, o.center_lon!),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5)
  }, [selected, filtered])

  // Handlers
  const hasFilters = search || mineralFilters.length > 0 || tierFilters.length > 0

  const toggleMineral = (m: string) => {
    setMineralFilters((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))
  }

  const toggleTier = (t: ScoreTier) => {
    setTierFilters((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
  }

  const clearFilters = () => {
    setSearch('')
    setMineralFilters([])
    setTierFilters([])
  }

  const selectNearby = (opp: Opportunity) => {
    setSelected(opp)
  }

  return (
    <div className="h-full relative overflow-hidden bg-navy-950">
      {/* ── Full-bleed map ── */}
      <div className="absolute inset-0">
        {isLoading ? (
          <div className="absolute inset-0 bg-navy-900 flex items-center justify-center">
            <Skeleton className="w-full h-full" />
          </div>
        ) : (
          <GeoMap
            opportunities={filtered}
            selectedId={selected?.filing_id}
            onSelect={setSelected}
            showBuffers={showBuffers}
            showHeatmap={showHeatmap}
            mapStyle={mapStyle}
          />
        )}
      </div>

      {/* ── Floating toolbar ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-3 left-3 right-3 z-20 pointer-events-none"
      >
        <div className="pointer-events-auto glass-strong rounded-xl shadow-2xl">
          {/* Row 1: Search + style switcher */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-navy-700/20">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-navy-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar projeto, empresa, estado..."
                className="w-full pl-8 pr-8 py-1.5 bg-navy-800/50 border border-navy-700/40 rounded-lg text-xs text-ore-100 placeholder:text-navy-500 focus:outline-none focus:border-gold-500/30 focus:ring-1 focus:ring-gold-500/15 transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-navy-500 hover:text-navy-300 transition-colors"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-navy-700/30 hidden sm:block" />

            {/* Count badge */}
            <span className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-navy-400 bg-navy-800/40 px-2.5 py-1 rounded-lg border border-navy-700/20">
              <Target size={11} className="text-gold-500" />
              {stats.total} areas
            </span>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Layer toggles */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowHeatmap((h) => !h)}
                className={clsx(
                  'flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border transition-all duration-200 btn-press',
                  showHeatmap
                    ? 'bg-gold-500/15 text-gold-400 border-gold-500/30 shadow-[0_0_12px_rgba(200,154,45,0.08)]'
                    : 'text-navy-400 border-navy-700/30 hover:border-navy-600',
                )}
              >
                <Flame size={12} />
                <span className="hidden sm:inline">Heatmap</span>
              </button>
              <button
                onClick={() => setShowBuffers((b) => !b)}
                className={clsx(
                  'flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border transition-all duration-200 btn-press',
                  showBuffers
                    ? 'bg-gold-500/15 text-gold-400 border-gold-500/30 shadow-[0_0_12px_rgba(200,154,45,0.08)]'
                    : 'text-navy-400 border-navy-700/30 hover:border-navy-600',
                )}
              >
                <Layers size={12} />
                <span className="hidden sm:inline">Buffer 25km</span>
              </button>
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-navy-700/30" />

            {/* Style switcher */}
            <div className="flex items-center gap-0.5 bg-navy-800/40 rounded-lg p-0.5 border border-navy-700/20">
              {STYLE_OPTIONS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setMapStyle(key)}
                  title={label}
                  className={clsx(
                    'flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-all duration-200',
                    mapStyle === key
                      ? 'bg-navy-700/80 text-ore-100 shadow-sm'
                      : 'text-navy-400 hover:text-navy-300',
                  )}
                >
                  <Icon size={12} />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Mineral + Tier filters */}
          <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto scrollbar-none">
            {/* Mineral chips */}
            <div className="flex items-center gap-1">
              {ALL_MINERALS.map((m) => {
                const cfg = MINERAL_CONFIG[m]
                const active = mineralFilters.includes(m)
                return (
                  <button
                    key={m}
                    onClick={() => toggleMineral(m)}
                    className={clsx(
                      'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border transition-all duration-200 btn-press',
                      active
                        ? 'border-current opacity-100'
                        : 'border-navy-700/30 opacity-60 hover:opacity-90',
                    )}
                    style={{
                      color: cfg.color,
                      backgroundColor: active ? `${cfg.color}18` : 'transparent',
                      borderColor: active ? `${cfg.color}50` : undefined,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: cfg.color }}
                    />
                    {m}
                  </button>
                )
              })}
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-navy-700/30 flex-shrink-0" />

            {/* Tier chips */}
            <div className="flex items-center gap-1">
              {VISIBLE_TIERS.map((tier) => {
                const cfg = TIER_CONFIG[tier]
                const active = tierFilters.includes(tier)
                const count =
                  tier === 'EXCEPTIONAL' ? stats.exceptional
                    : tier === 'HIGH' ? stats.high
                    : tier === 'MODERATE' ? stats.moderate
                    : tier === 'LOW' ? stats.low
                    : stats.critical
                return (
                  <button
                    key={tier}
                    onClick={() => toggleTier(tier)}
                    className={clsx(
                      'flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-mono border transition-all duration-200 btn-press',
                      active
                        ? 'opacity-100'
                        : 'border-navy-700/30 opacity-50 hover:opacity-80',
                    )}
                    style={{
                      color: cfg.color,
                      backgroundColor: active ? `${cfg.color}18` : 'transparent',
                      borderColor: active ? `${cfg.color}50` : undefined,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: cfg.color }}
                    />
                    {cfg.label}
                    {count > 0 && (
                      <span className="font-medium tabular-nums" style={{ color: cfg.color }}>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Clear filters */}
            {hasFilters && (
              <>
                <div className="w-px h-5 bg-navy-700/30 flex-shrink-0" />
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-[10px] text-navy-400 hover:text-ore-100 px-2 py-1 rounded-lg hover:bg-navy-800/40 transition-all flex-shrink-0"
                >
                  <X size={10} />
                  Limpar
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Floating stats — bottom left ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute bottom-6 left-3 z-10 pointer-events-none hidden sm:block"
      >
        <div className="pointer-events-auto glass-strong rounded-xl p-3 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-display text-2xl font-bold text-ore-100 tabular-nums">{stats.total}</span>
            <div>
              <p className="text-[10px] font-mono text-navy-400 uppercase tracking-wider">Areas mapeadas</p>
              <p className="text-[10px] text-navy-500">Score medio: <span className="text-gold-400 font-medium tabular-nums">{stats.avgScore}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {([
              { tier: 'EXCEPTIONAL' as const, count: stats.exceptional },
              { tier: 'HIGH' as const, count: stats.high },
              { tier: 'MODERATE' as const, count: stats.moderate },
              { tier: 'LOW' as const, count: stats.low },
              { tier: 'CRITICAL' as const, count: stats.critical },
            ]).filter(({ count }) => count > 0).map(({ tier, count }) => (
              <div key={tier} className="flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: TIER_CONFIG[tier].color, boxShadow: `0 0 4px ${TIER_CONFIG[tier].color}40` }}
                />
                <span className="text-[10px] font-mono text-navy-400 tabular-nums">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Legend — bottom right ── */}
      <div
        className={clsx(
          'absolute bottom-6 z-10 pointer-events-none transition-all duration-300',
          selected ? 'right-[420px] hidden lg:block' : 'right-3',
        )}
      >
        <div className="pointer-events-auto glass-strong rounded-lg p-2.5 space-y-1.5 shadow-lg">
          {(['EXCEPTIONAL', 'HIGH', 'MODERATE', 'LOW', 'CRITICAL'] as const).map((tier) => {
            const cfg = TIER_CONFIG[tier]
            return (
              <div key={tier} className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: cfg.color, boxShadow: `0 0 4px ${cfg.color}30` }}
                />
                <span className="text-[10px] font-mono text-navy-400">
                  {cfg.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Detail panel — right side ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-3 sm:top-[108px] right-0 sm:right-3 bottom-0 sm:bottom-6 w-full sm:w-[400px] z-20 flex flex-col"
          >
            <div className="flex-1 glass-strong sm:rounded-xl overflow-hidden flex flex-col shadow-2xl">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-navy-700/30 flex-shrink-0">
                <span className="text-xs font-mono text-navy-400 uppercase tracking-wider">
                  Area selecionada
                </span>
                <button
                  onClick={() => setSelected(null)}
                  className="w-6 h-6 flex items-center justify-center rounded-md text-navy-500 hover:text-ore-100 hover:bg-navy-700/50 transition-all"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Panel content — scrollable */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-4 space-y-5">
                  {/* Score + project info */}
                  <div className="flex gap-4 items-start">
                    <ScoreBadge score={selected.score_total} tier={selected.score_tier} size="md" />
                    <div className="flex-1 min-w-0 pt-1">
                      <h3 className="font-display font-medium text-ore-100 text-lg leading-tight">
                        {selected.project_name}
                      </h3>
                      <p className="text-xs text-navy-300 mt-0.5">{selected.company}</p>
                      {(selected.municipality || selected.state_province) && (
                        <a
                          href={selected.center_lat && selected.center_lon
                            ? `https://www.google.com/maps/search/?api=1&query=${selected.center_lat},${selected.center_lon}`
                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([selected.municipality, selected.state_province].filter(Boolean).join(', ') + ', Brazil')}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 mt-2 group/loc"
                        >
                          <MapPin size={11} className="text-navy-400 flex-shrink-0 group-hover/loc:text-gold-400 transition-colors" />
                          <span className="font-mono text-[11px] text-navy-400 group-hover/loc:text-gold-400 transition-colors underline decoration-navy-600 underline-offset-2 group-hover/loc:decoration-gold-500/40">
                            {[selected.municipality, selected.state_province].filter(Boolean).join(', ')}
                          </span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Blocked warning */}
                  {selected.is_blocked && (
                    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-500/8 border border-red-500/15">
                      <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-red-400">Area bloqueada</p>
                        {selected.block_reason && (
                          <p className="text-[11px] text-red-300/70 mt-0.5">{selected.block_reason}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Mineral tags */}
                  {selected.minerals.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.minerals.map((m) => (
                        <MineralTag key={m} mineral={m} size="sm" />
                      ))}
                    </div>
                  )}

                  {/* Review status */}
                  {selected.reviewed && (
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 size={12} className="text-jade-500" />
                      <span className="text-jade-500 font-medium">Revisado</span>
                      {selected.reviewer_notes && (
                        <span className="text-navy-400 truncate">— {selected.reviewer_notes}</span>
                      )}
                    </div>
                  )}

                  {/* Score breakdown */}
                  {!selected.is_blocked && (
                    <div className="border-t border-navy-700/30 pt-4">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-navy-500 mb-3">
                        Composição do Score
                      </h4>
                      <div className="space-y-2.5">
                        {SCORE_DIMENSIONS.map(({ label, key, max }) => {
                          const value = selected[key] as number
                          const pct = Math.round((value / max) * 100)
                          const tierColor = TIER_CONFIG[selected.score_tier].color
                          return (
                            <div key={key}>
                              <div className="flex justify-between mb-1">
                                <span className="text-[11px] text-navy-300">{label}</span>
                                <span className="text-[11px] font-mono text-navy-400 tabular-nums">
                                  {value}<span className="text-navy-600">/{max}</span>
                                </span>
                              </div>
                              <div className="h-1.5 bg-navy-700/40 rounded-full overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full"
                                  style={{ backgroundColor: tierColor, boxShadow: `0 0 8px ${tierColor}30` }}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${pct}%` }}
                                  transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Buffer context */}
                  {selected.buffer_radius_km && !selected.is_blocked && (
                    <div className="border-t border-navy-700/30 pt-4">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-navy-500 mb-3 flex items-center gap-1.5">
                        <Shield size={10} />
                        Contexto Regional — Buffer {selected.buffer_radius_km}km
                      </h4>
                      <div className="space-y-2">
                        {selected.buffer_deposits_count != null && (
                          <div className="flex justify-between">
                            <span className="text-[11px] text-navy-400">Depositos no raio</span>
                            <span className="text-[11px] font-mono text-ore-200 font-medium tabular-nums">
                              {selected.buffer_deposits_count}
                            </span>
                          </div>
                        )}
                        {selected.buffer_mineral_density != null && (
                          <div className="flex justify-between">
                            <span className="text-[11px] text-navy-400">Densidade mineral</span>
                            <span className="text-[11px] font-mono text-ore-200 font-medium tabular-nums">
                              {selected.buffer_mineral_density}
                            </span>
                          </div>
                        )}
                        {selected.buffer_context && (
                          <p className="text-[11px] text-navy-300 leading-relaxed mt-1 p-2.5 bg-navy-800/30 rounded-lg border border-navy-700/20">
                            {selected.buffer_context}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Nearby opportunities */}
                  {nearby.length > 0 && (
                    <div className="border-t border-navy-700/30 pt-4">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-navy-500 mb-3">
                        Proximidades

                      </h4>
                      <div className="space-y-1.5">
                        {nearby.map((opp) => {
                          const tierCfg = TIER_CONFIG[opp.score_tier]
                          return (
                            <button
                              key={opp.id}
                              onClick={() => selectNearby(opp)}
                              className="w-full flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-navy-800/40 border border-transparent hover:border-navy-700/30 transition-all text-left group"
                            >
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold border flex-shrink-0 tabular-nums"
                                style={{
                                  borderColor: tierCfg.color,
                                  backgroundColor: `${tierCfg.color}14`,
                                  color: tierCfg.color,
                                }}
                              >
                                {opp.score_total}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-ore-100 truncate group-hover:text-gold-300 transition-colors">
                                  {opp.project_name}
                                </p>
                                <p className="text-[10px] text-navy-500 font-mono">
                                  {opp.minerals.join(', ')}
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-[10px] font-mono text-navy-400 tabular-nums">
                                  {Math.round(opp.distance)} km
                                </p>
                                <ChevronRight size={10} className="text-navy-600 ml-auto" />
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Coordinates */}
                  {selected.center_lat && selected.center_lon && (
                    <div className="border-t border-navy-700/30 pt-3">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${selected.center_lat},${selected.center_lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-mono text-navy-500 hover:text-gold-400 transition-colors tabular-nums"
                      >
                        {selected.center_lat.toFixed(4)}, {selected.center_lon.toFixed(4)} ↗
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Panel footer — CTA */}
              <div className="flex-shrink-0 p-4 border-t border-navy-700/30">
                <Link
                  href={`/opportunities/${selected.filing_id}`}
                  className="block text-center text-sm font-medium text-gold-400 hover:text-gold-300 py-2.5 rounded-lg bg-gold-500/10 border border-gold-500/20 hover:bg-gold-500/15 hover:shadow-[0_0_20px_rgba(200,154,45,0.08)] transition-all"
                >
                  Ver ficha completa &rarr;
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
