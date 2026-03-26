'use client'

import clsx from 'clsx'
import { MINERAL_CONFIG, TIER_CONFIG } from '@/types'
import type { ScoreTier } from '@/types'
import { motion } from 'framer-motion'

/* ─── ScoreBadge ─── */

interface ScoreBadgeProps {
  score: number
  tier: ScoreTier
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const badgeSizes = {
  sm: { outer: 'w-10 h-10', fontSize: 'text-[15px]', ring: 40, stroke: 3, showLabel: false },
  md: { outer: 'w-14 h-14', fontSize: 'text-[21px]', ring: 56, stroke: 3, showLabel: true },
  lg: { outer: 'w-20 h-20', fontSize: 'text-[34px]', ring: 80, stroke: 3.5, showLabel: true },
} as const

export function ScoreBadge({ score, tier, size = 'md', className }: ScoreBadgeProps) {
  const cfg = TIER_CONFIG[tier]
  const s = badgeSizes[size]
  const radius = (s.ring - s.stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className={clsx('flex flex-col items-center gap-1', className)}>
      <div className={clsx(s.outer, 'relative flex items-center justify-center')}>
        {/* SVG ring */}
        <svg
          className="absolute inset-0 -rotate-90"
          width={s.ring}
          height={s.ring}
          viewBox={`0 0 ${s.ring} ${s.ring}`}
        >
          {/* Background ring */}
          <circle
            cx={s.ring / 2}
            cy={s.ring / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={s.stroke}
            className="text-navy-700/50"
          />
          {/* Score ring */}
          <circle
            cx={s.ring / 2}
            cy={s.ring / 2}
            r={radius}
            fill="none"
            stroke={cfg.color}
            strokeWidth={s.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="ring-fill"
            style={{ filter: `drop-shadow(0 0 6px ${cfg.color}40)` }}
          />
        </svg>
        {/* Score number */}
        <span
          className={clsx(s.fontSize, 'font-display font-bold relative z-10')}
          style={{ color: cfg.color }}
        >
          {score}
        </span>
      </div>
      {s.showLabel && (
        <span
          className="font-mono text-[9px] tracking-widest uppercase"
          style={{ color: cfg.color }}
        >
          {cfg.label.length > 6 ? `${cfg.label.slice(0, 5)}.` : cfg.label}
        </span>
      )}
    </div>
  )
}

/* ─── ScoreBar ─── */

interface ScoreBarProps {
  value: number
  tier?: ScoreTier
  color?: string
  label?: string
  showValue?: boolean
  className?: string
}

export function ScoreBar({ value, tier, color, label, showValue = true, className }: ScoreBarProps) {
  const barColor = color ?? (tier ? TIER_CONFIG[tier].color : '#727E91')

  const content = (
    <>
      {label && (
        <span className="font-mono text-[10px] text-navy-300 truncate">{label}</span>
      )}
      <div className="h-1.5 bg-navy-700/40 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bar-grow"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
            backgroundColor: barColor,
            boxShadow: `0 0 8px ${barColor}30`,
          }}
        />
      </div>
      {showValue && (
        <span className="font-mono text-[10px] text-navy-300 text-right tabular-nums">{value}</span>
      )}
    </>
  )

  return label ? (
    <div className={clsx('grid grid-cols-[96px_1fr_24px] items-center gap-2', className)}>
      {content}
    </div>
  ) : (
    <div className={clsx('flex items-center gap-2', className)}>
      <div className="flex-1 h-1.5 bg-navy-700/40 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bar-grow"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
            backgroundColor: barColor,
            boxShadow: `0 0 8px ${barColor}30`,
          }}
        />
      </div>
      {showValue && (
        <span className="font-mono text-[10px] text-navy-300 tabular-nums">{value}</span>
      )}
    </div>
  )
}

/* ─── MineralTag ─── */

interface MineralTagProps {
  mineral: string
  size?: 'xs' | 'sm' | 'md'
  className?: string
}

const tagSizes = {
  xs: 'px-2 py-[3px] text-[10px]',
  sm: 'px-[11px] py-[5px] text-[11px]',
  md: 'px-[14px] py-[6px] text-[13px]',
} as const

const dotSizes = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
} as const

export function MineralTag({ mineral, size = 'sm', className }: MineralTagProps) {
  const cfg = MINERAL_CONFIG[mineral] ?? { icon: '\u{1F48E}', color: '#6B7280', label: mineral }

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-mono font-medium border transition-all duration-200',
        tagSizes[size],
        className,
      )}
      style={{
        backgroundColor: `${cfg.color}14`,
        borderColor: `${cfg.color}30`,
        color: cfg.color,
      }}
    >
      <span
        className={clsx('rounded-full flex-shrink-0', dotSizes[size])}
        style={{ backgroundColor: cfg.color, boxShadow: `0 0 4px ${cfg.color}40` }}
      />
      {mineral}
    </span>
  )
}

/* ─── StatCard ─── */

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: string
  icon?: React.ReactNode
  tooltip?: string
  className?: string
}

export function StatCard({ label, value, sub, color, icon, tooltip, className }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={clsx(
        'glass rounded-xl p-4 relative group',
        'transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]',
        className,
      )}
    >
      {/* Subtle gradient accent on top */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-50"
        style={{
          background: color
            ? `linear-gradient(90deg, transparent, ${color}60, transparent)`
            : 'linear-gradient(90deg, transparent, rgba(200,154,45,0.3), transparent)',
        }}
      />

      {/* Top row: label + icons */}
      <div className="flex items-center justify-between mb-2">
        <p className="font-mono text-[9px] tracking-widest uppercase text-navy-400">
          {label}
        </p>
        {(icon || tooltip) && (
          <div className="flex items-center gap-1.5">
            {tooltip && (
              <div className="relative">
                <div className="w-4 h-4 rounded-full flex items-center justify-center cursor-help text-navy-500 hover:text-navy-300 hover:bg-navy-700/40 transition-all peer">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                </div>
                <div className="absolute right-0 bottom-full mb-2 w-60 p-3 rounded-lg glass-strong shadow-2xl text-[11px] text-navy-200 leading-relaxed opacity-0 invisible peer-hover:opacity-100 peer-hover:visible transition-all duration-300 pointer-events-none z-[100] transform peer-hover:translate-y-0 -translate-y-1">
                  {tooltip}
                </div>
              </div>
            )}
            {icon && (
              <div className="text-[18px] opacity-30 group-hover:opacity-50 transition-opacity duration-300">
                {icon}
              </div>
            )}
          </div>
        )}
      </div>

      <p
        className="font-display text-[32px] font-bold leading-none mb-1 tabular-nums lining-nums"
        style={color ? { color } : undefined}
      >
        {value}
      </p>
      {sub && (
        <p className="text-[11px] text-navy-400">{sub}</p>
      )}
    </motion.div>
  )
}

/* ─── SectionHeader ─── */

interface SectionHeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  className?: string
}

export function SectionHeader({ title, subtitle, action, className }: SectionHeaderProps) {
  return (
    <div className={clsx('flex items-end justify-between mb-5', className)}>
      <div>
        <h2 className="font-display text-xl text-ore-100 font-medium">{title}</h2>
        {subtitle && <p className="text-sm text-navy-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ─── Skeleton ─── */

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={clsx('shimmer rounded-lg', className)} />
}

/* ─── EmptyState ─── */

interface EmptyStateProps {
  icon: string
  title: string
  description: string
  className?: string
}

export function EmptyState({ icon, title, description, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={clsx('flex flex-col items-center justify-center py-16 text-center', className)}
    >
      <span className="text-5xl opacity-20 mb-4">{icon}</span>
      <h3 className="font-display text-lg text-ore-200 font-medium mb-1">{title}</h3>
      <p className="text-sm text-navy-400 max-w-xs">{description}</p>
    </motion.div>
  )
}

/* ─── AnmBadge ─── */

type AnmStatus = 'free' | 'research' | 'mining' | 'expiring'

interface AnmBadgeProps {
  status: AnmStatus
  label: string
  description?: string
  className?: string
}

const ANM_COLORS: Record<AnmStatus, string> = {
  free:     '#22C55E',
  research: '#F59E0B',
  mining:   '#EF4444',
  expiring: '#C89A2D',
}

export function AnmBadge({ status, label, description, className }: AnmBadgeProps) {
  const color = ANM_COLORS[status]

  return (
    <div
      className={clsx('flex items-start gap-3 p-3 rounded-lg border transition-all duration-200', className)}
      style={{
        backgroundColor: `${color}0A`,
        borderColor: `${color}25`,
      }}
    >
      <span
        className="w-[9px] h-[9px] rounded-full flex-shrink-0 mt-1"
        style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}40` }}
      />
      <div>
        <p className="text-sm font-medium" style={{ color }}>{label}</p>
        {description && (
          <p className="text-xs text-navy-300 mt-0.5">{description}</p>
        )}
      </div>
    </div>
  )
}
