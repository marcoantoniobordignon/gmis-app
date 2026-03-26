'use client'

import { useState } from 'react'
import useSWR from 'swr'
import clsx from 'clsx'
import { fetchOpportunities } from '@/lib/api'
import type { ScoreTier } from '@/types'
import { MINERAL_CONFIG, TIER_CONFIG } from '@/types'
import { Skeleton, EmptyState } from '@/components/ui/primitives'
import { OpportunityCard } from '@/components/ui/OpportunityCard'
import {
  AnimatedPage,
  CountUp,
  motion,
  staggerContainer,
  staggerItem,
  slideUp,
} from '@/components/ui/motion'

type MineralFilter = 'ALL' | 'Au' | 'Cu' | 'Fe' | 'Li' | 'Ni' | 'Mn' | 'Nb'
type TierFilter = 'ALL' | ScoreTier

const MINERALS: MineralFilter[] = ['ALL', 'Au', 'Cu', 'Fe', 'Li', 'Ni', 'Mn', 'Nb']
const TIERS: TierFilter[] = ['ALL', 'EXCEPTIONAL', 'HIGH', 'MODERATE', 'LOW']

export default function OpportunitiesPage() {
  const [mineral, setMineral] = useState<MineralFilter>('ALL')
  const [tier, setTier] = useState<TierFilter>('ALL')
  const [minScore, setMinScore] = useState(0)

  const { data, isLoading } = useSWR(
    ['opportunities', mineral, tier, minScore],
    () => fetchOpportunities({ limit: 100, mineral, tier, min_score: minScore || undefined }),
    { refreshInterval: 60_000 },
  )

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <AnimatedPage>
        {/* Header */}
        <motion.div variants={slideUp} className="flex items-end justify-between mb-6">
          <div>
            <p className="font-mono text-[10px] tracking-[3px] uppercase text-gold-500 mb-1.5">
              Análise
            </p>
            <h1 className="font-display text-3xl text-ore-100 font-medium">
              Oportunidades
            </h1>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold text-ore-100">
              {data?.count != null ? <CountUp value={data.count} /> : '\u2014'}
            </p>
            <p className="text-xs text-navy-400">resultados</p>
          </div>
        </motion.div>

        {/* Accent line */}
        <motion.div variants={slideUp} className="accent-line mb-6" />

        {/* Filters */}
        <motion.div
          variants={slideUp}
          className="glass rounded-xl p-5 space-y-5 mb-6"
        >
          {/* Mineral filter */}
          <div>
            <p className="font-mono text-[9px] tracking-[2.5px] uppercase text-navy-400 mb-2.5">
              Mineral
            </p>
            <div className="flex flex-wrap gap-2">
              {MINERALS.map((m) => {
                const cfg = m !== 'ALL' ? MINERAL_CONFIG[m] : null
                const active = mineral === m
                return (
                  <button
                    key={m}
                    onClick={() => setMineral(m)}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-medium font-mono transition-all duration-200 border btn-press',
                      active
                        ? 'border-current'
                        : 'bg-navy-700/30 text-navy-400 border-transparent hover:border-navy-600 hover:text-navy-200',
                    )}
                    style={
                      active && cfg
                        ? {
                            background: `${cfg.color}18`,
                            borderColor: `${cfg.color}40`,
                            color: cfg.color,
                            boxShadow: `0 0 12px ${cfg.color}15`,
                          }
                        : active
                          ? {
                              background: 'rgba(200,154,45,0.12)',
                              borderColor: 'rgba(200,154,45,0.3)',
                              color: '#DEB550',
                              boxShadow: '0 0 12px rgba(200,154,45,0.1)',
                            }
                          : undefined
                    }
                  >
                    {cfg ? `${cfg.icon} ${m}` : 'Todos'}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tier filter */}
          <div>
            <p className="font-mono text-[9px] tracking-[2.5px] uppercase text-navy-400 mb-2.5">
              Tier
            </p>
            <div className="flex flex-wrap gap-2">
              {TIERS.map((t) => {
                const cfg = t !== 'ALL' ? TIER_CONFIG[t] : null
                const active = tier === t
                return (
                  <button
                    key={t}
                    onClick={() => setTier(t)}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-medium font-mono transition-all duration-200 border btn-press',
                      active
                        ? 'border-current'
                        : 'bg-navy-700/30 text-navy-400 border-transparent hover:border-navy-600 hover:text-navy-200',
                    )}
                    style={
                      active && cfg
                        ? {
                            background: `${cfg.color}18`,
                            borderColor: `${cfg.color}40`,
                            color: cfg.color,
                            boxShadow: `0 0 12px ${cfg.color}15`,
                          }
                        : active
                          ? {
                              background: 'rgba(200,154,45,0.12)',
                              borderColor: 'rgba(200,154,45,0.3)',
                              color: '#DEB550',
                              boxShadow: '0 0 12px rgba(200,154,45,0.1)',
                            }
                          : undefined
                    }
                  >
                    {cfg ? `${cfg.emoji} ${cfg.label}` : 'Todos'}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Score slider */}
          <div>
            <p className="font-mono text-[9px] tracking-[2.5px] uppercase text-navy-400 mb-2">
              Score mínimo:{' '}
              <span className="text-gold-400 font-medium">{minScore}</span>
            </p>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full"
              style={{
                background: `linear-gradient(to right, #C89A2D ${(minScore / 90) * 100}%, #1A1E27 ${(minScore / 90) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-[9px] font-mono text-navy-500 mt-1">
              <span>0</span><span>30</span><span>60</span><span>90</span>
            </div>
          </div>
        </motion.div>

        {/* Results */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && (!data?.opportunities.length) && (
          <EmptyState
            icon="&#x1F50D;"
            title="Nenhuma oportunidade encontrada"
            description="Ajuste os filtros ou aguarde novos relatorios serem processados."
          />
        )}

        {!isLoading && data?.opportunities && data.opportunities.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {data.opportunities.map((opp) => (
              <motion.div key={opp.id} variants={staggerItem}>
                <OpportunityCard opp={opp} mode="full" />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatedPage>
    </div>
  )
}
