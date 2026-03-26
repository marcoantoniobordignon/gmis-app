'use client'

import { useState, useCallback } from 'react'
import { Eye, X, Search, MapPin, Building2, Gem, Check, ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MOCK_COMPANIES,
  REGIONS,
  PORTES,
  MINERALS_FILTER,
  type MiningCompany,
} from '@/lib/mockCompanies'
import { MINERAL_CONFIG } from '@/types'

interface MonitorCardProps {
  monitored: MiningCompany[]
  onToggleMonitor: (company: MiningCompany) => void
}

export function MonitorCard({ monitored, onToggleMonitor }: MonitorCardProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <motion.div
        whileHover={{ y: -2, transition: { duration: 0.2 } }}
        className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)] relative overflow-hidden cursor-pointer"
        onClick={() => setOpen(true)}
      >
        {/* Accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-50"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(34,197,94,0.5), transparent)' }}
        />

        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-10 h-10 rounded-lg bg-jade-500/10 border border-jade-500/20 flex items-center justify-center flex-shrink-0">
            <Eye size={18} className="text-jade-500" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-base text-ore-100 font-medium mb-0.5">
              Monitorar Empresas
            </h3>
            <p className="text-[11px] text-navy-400 mb-3">
              Selecione mineradoras para acompanhar em tempo real
            </p>

            {/* Monitored count */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[9px] font-mono text-navy-500 uppercase tracking-wider">
                Monitoradas:
              </span>
              <span className="text-sm font-display font-bold text-jade-500">
                {monitored.length}
              </span>
              <span className="text-[10px] text-navy-500">
                / {MOCK_COMPANIES.length} empresas
              </span>
            </div>

            {/* Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={clsx(
                'w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-300',
                'bg-jade-500/15 hover:bg-jade-500/25 text-jade-500 border border-jade-500/25',
                'hover:shadow-[0_0_20px_rgba(34,197,94,0.1)]',
              )}
            >
              <Eye size={14} />
              Configurar Monitoramento
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <MonitorModal
            monitored={monitored}
            onToggle={onToggleMonitor}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

/* ─── Modal ─── */

interface MonitorModalProps {
  monitored: MiningCompany[]
  onToggle: (company: MiningCompany) => void
  onClose: () => void
}

function MonitorModal({ monitored, onToggle, onClose }: MonitorModalProps) {
  const [search, setSearch] = useState('')
  const [regionFilter, setRegionFilter] = useState<string[]>([])
  const [porteFilter, setPorteFilter] = useState<string[]>([])
  const [mineralFilter, setMineralFilter] = useState<string[]>([])
  const [showRegionDrop, setShowRegionDrop] = useState(false)
  const [showPorteDrop, setShowPorteDrop] = useState(false)
  const [showMineralDrop, setShowMineralDrop] = useState(false)

  const monitoredIds = new Set(monitored.map((c) => c.id))

  const filtered = MOCK_COMPANIES.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    if (regionFilter.length && !regionFilter.includes(c.region)) return false
    if (porteFilter.length && !porteFilter.includes(c.porte)) return false
    if (mineralFilter.length && !c.minerals.some((m) => mineralFilter.includes(m))) return false
    return true
  })

  const toggleArr = useCallback(
    (arr: string[], val: string) =>
      arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val],
    [],
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" />

      {/* Modal content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[85vh] glass rounded-2xl border border-navy-700/40 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-navy-700/30">
          <div>
            <h2 className="font-display text-xl text-ore-100 font-medium">
              Monitorar Empresas de Mineração
            </h2>
            <p className="text-[11px] text-navy-400 mt-0.5">
              Selecione as empresas que deseja acompanhar
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-navy-400 hover:text-ore-200 hover:bg-navy-800/50 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filters */}
        <div className="p-5 border-b border-navy-700/30 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-500" />
            <input
              type="text"
              placeholder="Buscar empresa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-navy-800/50 border border-navy-700/30 rounded-lg text-sm text-ore-100 placeholder:text-navy-500 focus:outline-none focus:border-gold-500/30 transition-colors"
            />
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2">
            {/* Region dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowRegionDrop(!showRegionDrop); setShowPorteDrop(false); setShowMineralDrop(false) }}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all',
                  regionFilter.length
                    ? 'bg-gold-500/15 border-gold-500/25 text-gold-400'
                    : 'bg-navy-800/50 border-navy-700/30 text-navy-400 hover:text-navy-200',
                )}
              >
                <MapPin size={12} />
                Região {regionFilter.length ? `(${regionFilter.length})` : ''}
                <ChevronDown size={10} />
              </button>
              {showRegionDrop && (
                <div className="absolute top-full left-0 mt-1 w-44 glass-strong rounded-lg border border-navy-700/30 shadow-xl z-10 py-1">
                  {REGIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setRegionFilter(toggleArr(regionFilter, r))}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-navy-300 hover:text-ore-100 hover:bg-navy-700/30 transition-all"
                    >
                      <div className={clsx(
                        'w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0',
                        regionFilter.includes(r) ? 'bg-gold-500/20 border-gold-500/40' : 'border-navy-600',
                      )}>
                        {regionFilter.includes(r) && <Check size={9} className="text-gold-400" />}
                      </div>
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Porte dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowPorteDrop(!showPorteDrop); setShowRegionDrop(false); setShowMineralDrop(false) }}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all',
                  porteFilter.length
                    ? 'bg-gold-500/15 border-gold-500/25 text-gold-400'
                    : 'bg-navy-800/50 border-navy-700/30 text-navy-400 hover:text-navy-200',
                )}
              >
                <Building2 size={12} />
                Porte {porteFilter.length ? `(${porteFilter.length})` : ''}
                <ChevronDown size={10} />
              </button>
              {showPorteDrop && (
                <div className="absolute top-full left-0 mt-1 w-36 glass-strong rounded-lg border border-navy-700/30 shadow-xl z-10 py-1">
                  {PORTES.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPorteFilter(toggleArr(porteFilter, p))}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-navy-300 hover:text-ore-100 hover:bg-navy-700/30 transition-all"
                    >
                      <div className={clsx(
                        'w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0',
                        porteFilter.includes(p) ? 'bg-gold-500/20 border-gold-500/40' : 'border-navy-600',
                      )}>
                        {porteFilter.includes(p) && <Check size={9} className="text-gold-400" />}
                      </div>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mineral dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowMineralDrop(!showMineralDrop); setShowRegionDrop(false); setShowPorteDrop(false) }}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all',
                  mineralFilter.length
                    ? 'bg-gold-500/15 border-gold-500/25 text-gold-400'
                    : 'bg-navy-800/50 border-navy-700/30 text-navy-400 hover:text-navy-200',
                )}
              >
                <Gem size={12} />
                Mineral {mineralFilter.length ? `(${mineralFilter.length})` : ''}
                <ChevronDown size={10} />
              </button>
              {showMineralDrop && (
                <div className="absolute top-full left-0 mt-1 w-40 glass-strong rounded-lg border border-navy-700/30 shadow-xl z-10 py-1">
                  {MINERALS_FILTER.map((m) => {
                    const cfg = MINERAL_CONFIG[m]
                    return (
                      <button
                        key={m}
                        onClick={() => setMineralFilter(toggleArr(mineralFilter, m))}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-navy-300 hover:text-ore-100 hover:bg-navy-700/30 transition-all"
                      >
                        <div className={clsx(
                          'w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0',
                          mineralFilter.includes(m) ? 'bg-gold-500/20 border-gold-500/40' : 'border-navy-600',
                        )}>
                          {mineralFilter.includes(m) && <Check size={9} className="text-gold-400" />}
                        </div>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: cfg?.color ?? '#6B7280' }}
                          />
                          {cfg?.label ?? m} ({m})
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Clear filters */}
            {(regionFilter.length > 0 || porteFilter.length > 0 || mineralFilter.length > 0) && (
              <button
                onClick={() => { setRegionFilter([]); setPorteFilter([]); setMineralFilter([]) }}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-navy-400 hover:text-ore-200 transition-all"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {/* Company list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2 scrollbar-none">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-navy-400 text-sm">
              Nenhuma empresa encontrada com esses filtros
            </div>
          )}
          {filtered.map((company) => {
            const isMonitored = monitoredIds.has(company.id)
            return (
              <motion.div
                key={company.id}
                layout
                className={clsx(
                  'flex items-center gap-4 p-3 rounded-xl border transition-all duration-200 cursor-pointer',
                  isMonitored
                    ? 'bg-jade-500/5 border-jade-500/20 hover:bg-jade-500/10'
                    : 'bg-navy-800/20 border-navy-700/20 hover:bg-navy-800/40',
                )}
                onClick={() => onToggle(company)}
              >
                {/* Checkbox */}
                <div className={clsx(
                  'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all',
                  isMonitored
                    ? 'bg-jade-500/20 border-jade-500'
                    : 'border-navy-600 hover:border-navy-400',
                )}>
                  {isMonitored && <Check size={12} className="text-jade-500" />}
                </div>

                {/* Company info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ore-100 truncate">
                      {company.name}
                    </span>
                    {company.ticker && (
                      <span className="text-[10px] font-mono text-navy-400 bg-navy-800/50 px-1.5 py-0.5 rounded">
                        {company.ticker}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[10px] text-navy-400 flex items-center gap-1">
                      <MapPin size={9} />
                      {company.state} &middot; {company.region}
                    </span>
                    <span className="text-[10px] text-navy-400 flex items-center gap-1">
                      <Building2 size={9} />
                      {company.porte}
                    </span>
                  </div>
                </div>

                {/* Minerals */}
                <div className="flex gap-1 flex-shrink-0">
                  {company.minerals.slice(0, 3).map((m) => {
                    const cfg = MINERAL_CONFIG[m]
                    return (
                      <span
                        key={m}
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: `${cfg?.color ?? '#6B7280'}14`,
                          borderColor: `${cfg?.color ?? '#6B7280'}30`,
                          color: cfg?.color ?? '#6B7280',
                        }}
                      >
                        {m}
                      </span>
                    )
                  })}
                </div>

                {/* Relevance */}
                <div className="flex-shrink-0 text-right">
                  <div className="text-[9px] font-mono text-navy-500 uppercase tracking-wider">
                    Relevância
                  </div>
                  <div className={clsx(
                    'text-sm font-display font-bold',
                    company.relevance >= 80 ? 'text-gold-400' :
                    company.relevance >= 60 ? 'text-jade-500' : 'text-navy-300',
                  )}>
                    {company.relevance}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-navy-700/30 flex items-center justify-between">
          <span className="text-[11px] text-navy-400">
            {monitored.length} empresa{monitored.length !== 1 ? 's' : ''} monitorada{monitored.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-sm font-medium bg-gold-500/15 hover:bg-gold-500/25 text-gold-400 border border-gold-500/25 transition-all hover:shadow-[0_0_20px_rgba(200,154,45,0.1)]"
          >
            Confirmar
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
