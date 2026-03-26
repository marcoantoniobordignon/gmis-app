'use client'

import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import type { Opportunity } from '@/types'
import { TIER_CONFIG } from '@/types'
import { ScoreBadge, ScoreBar, MineralTag } from './primitives'

/* ─── OpportunityCard ─── */

interface OpportunityCardProps {
  opp: Opportunity
  mode?: 'full' | 'compact'
  className?: string
}

const SCORE_BARS: { label: string; key: keyof Opportunity }[] = [
  { label: 'Teor mineral',  key: 'score_grade' },
  { label: 'Recurso',       key: 'score_resource' },
  { label: 'Regulatório',   key: 'score_regulatory' },
  { label: 'Infraestrutura', key: 'score_infrastructure' },
]

export function OpportunityCard({ opp, mode = 'full', className }: OpportunityCardProps) {
  const isExceptional = opp.score_tier === 'EXCEPTIONAL'
  const tierCfg = TIER_CONFIG[opp.score_tier]
  const tierLabel = tierCfg.label.length > 6
    ? `${tierCfg.label.slice(0, 5)}.`
    : tierCfg.label

  const location = [opp.municipality, opp.state_province].filter(Boolean).join(', ')

  return (
    <Link href={`/opportunities/${opp.filing_id}`} className={clsx('block', className)}>
      <motion.div
        whileHover={{ y: -3, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}
        className={clsx(
          'relative glass rounded-xl overflow-hidden cursor-pointer group',
          'transition-all duration-300',
          'hover:shadow-[0_16px_48px_rgba(0,0,0,0.3)]',
          isExceptional && 'glow-pulse',
        )}
      >
        {/* Top accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background: isExceptional
              ? 'linear-gradient(90deg, transparent, #DEB550, #C89A2D, #DEB550, transparent)'
              : `linear-gradient(90deg, transparent, ${tierCfg.color}40, transparent)`,
          }}
        />

        <div className="p-5">
          {/* Header */}
          <div className="flex gap-3 items-start mb-3">
            <div className="flex-shrink-0">
              <ScoreBadge score={opp.score_total} tier={opp.score_tier} size="sm" />
              <div
                className="font-mono text-[8px] uppercase tracking-widest text-center mt-1"
                style={{ color: tierCfg.color }}
              >
                {tierLabel}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-medium text-ore-100 text-[17px] leading-tight truncate group-hover:text-gold-300 transition-colors duration-200">
                {opp.project_name}
              </h3>
              <p className="text-[11px] text-navy-300 mt-0.5">{opp.company}</p>
            </div>
          </div>

          {/* Mineral Tags */}
          {opp.minerals.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {opp.minerals.map((m) => (
                <MineralTag key={m} mineral={m} size="xs" />
              ))}
            </div>
          )}

          {/* Location */}
          {location && (
            <div className="flex items-center gap-1.5 mb-3">
              <MapPin size={12} className="text-navy-400 flex-shrink-0" />
              <span className="font-mono text-[11px] text-navy-300 truncate">{location}</span>
            </div>
          )}

          {/* Score bars — full mode only */}
          {mode === 'full' && (
            <div className="border-t border-navy-700/30 pt-3 mt-3 space-y-2">
              {SCORE_BARS.map(({ label, key }) => (
                <ScoreBar
                  key={key}
                  label={label}
                  value={opp[key] as number}
                  tier={opp.score_tier}
                />
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-navy-700/30">
            <span className="font-mono text-[9px] text-navy-500">
              {formatDistanceToNow(new Date(opp.created_at), { addSuffix: true, locale: ptBR })}
            </span>
            {opp.alert_sent && (
              <span className="font-mono text-[9px] text-jade-500 flex items-center gap-1">
                <span className="relative">
                  <span className="w-1.5 h-1.5 rounded-full bg-jade-500 inline-block" />
                  <span className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-jade-500 animate-ping opacity-30" />
                </span>
                Alertado
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  )
}

/* ─── OpportunityMapPopup ─── */

interface OpportunityMapPopupProps {
  opp: Pick<Opportunity, 'filing_id' | 'project_name' | 'company' | 'minerals' | 'score_total' | 'score_tier' | 'state_province'>
  className?: string
}

export function OpportunityMapPopup({ opp, className }: OpportunityMapPopupProps) {
  return (
    <div className={clsx('w-[200px] p-3', className)}>
      <div className="flex gap-2 items-start mb-2">
        <ScoreBadge score={opp.score_total} tier={opp.score_tier} size="sm" />
        <div className="flex-1 min-w-0">
          <h4 className="font-display font-medium text-ore-100 text-sm leading-tight truncate">
            {opp.project_name}
          </h4>
          <p className="text-[10px] text-navy-300 mt-0.5">{opp.company}</p>
        </div>
      </div>

      {opp.minerals.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {opp.minerals.map((m) => (
            <MineralTag key={m} mineral={m} size="xs" />
          ))}
        </div>
      )}

      {opp.state_province && (
        <p className="font-mono text-[10px] text-navy-400 mb-2">{opp.state_province}</p>
      )}

      <Link
        href={`/opportunities/${opp.filing_id}`}
        className="block text-center text-[11px] font-medium text-gold-400 hover:text-gold-300 transition-colors mt-1"
      >
        Ver ficha &rarr;
      </Link>
    </div>
  )
}
