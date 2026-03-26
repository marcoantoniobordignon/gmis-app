'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  Building2,
  MapPin,
  Users,
  Calendar,
  TrendingUp,
  Newspaper,
  Handshake,
  Pickaxe,
  Factory,
  FlaskConical,
  Search,
  CircleDot,
  DollarSign,
  Eye,
  EyeOff,
} from 'lucide-react'
import clsx from 'clsx'
import { MOCK_COMPANIES } from '@/lib/mockCompanies'
import type { CompanyAsset, CompanyNews, CompanyAcquisition } from '@/lib/mockCompanies'
import { MINERAL_CONFIG } from '@/types'
import { useMonitor } from '@/lib/monitorContext'
import {
  AnimatedPage,
  motion,
  slideUp,
  staggerContainer,
  staggerItem,
} from '@/components/ui/motion'

/* ─── Status helpers ─── */

const STATUS_COLORS: Record<string, string> = {
  'Operacional': '#22C55E',
  'Em desenvolvimento': '#F59E0B',
  'Paralisada': '#EF4444',
  'Exploração': '#6B7280',
}

const STATUS_LABELS: Record<string, string> = {
  'Operacional': 'Operacional',
  'Em desenvolvimento': 'Em desenvolvimento',
  'Paralisada': 'Paralisada',
  'Exploração': 'Exploração',
}

const ASSET_ICONS: Record<string, typeof Pickaxe> = {
  'Mina': Pickaxe,
  'Planta': Factory,
  'Projeto': FlaskConical,
  'Exploração': Search,
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
}

function daysAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Ontem'
  return `${diff}d atrás`
}

/* ─── Relevance Ring ─── */

function RelevanceRing({ value, size = 80 }: { value: number; size?: number }) {
  const stroke = 4
  const radius = (size - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  const color = value >= 80 ? '#C89A2D' : value >= 60 ? '#22C55E' : value >= 40 ? '#F59E0B' : '#EF4444'

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="absolute inset-0 -rotate-90" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-navy-700/50" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          className="ring-fill"
          style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
        />
      </svg>
      <span className="font-display text-2xl font-bold relative z-10" style={{ color }}>
        {value}
      </span>
    </div>
  )
}

/* ─── Porte badge ─── */

function PorteBadge({ porte }: { porte: string }) {
  const config: Record<string, { color: string; bg: string }> = {
    'Grande':  { color: '#C89A2D', bg: 'rgba(200,154,45,0.1)' },
    'Medio':   { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)' },
    'Pequeno': { color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' },
  }
  const c = config[porte] ?? config['Pequeno']
  return (
    <span
      className="text-[10px] font-mono font-medium px-2.5 py-1 rounded-full border"
      style={{ color: c.color, backgroundColor: c.bg, borderColor: `${c.color}30` }}
    >
      {porte} Porte
    </span>
  )
}

/* ─── Main Page ─── */

export default function CompanyProfilePage({ params }: { params: { id: string } }) {
  const companyId = Number(params.id)
  const { monitored, toggleMonitor } = useMonitor()

  const company = useMemo(
    () => MOCK_COMPANIES.find((c) => c.id === companyId),
    [companyId],
  )

  const isMonitored = monitored.some((c) => c.id === companyId)

  if (!company) {
    return (
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <nav className="flex items-center gap-2 text-xs text-navy-500 mb-6">
          <Link href="/" className="hover:text-ore-300 transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-navy-300">Empresa não encontrada</span>
        </nav>
        <div className="text-center py-20">
          <p className="text-navy-400">Empresa #{companyId} não encontrada.</p>
          <Link href="/" className="text-gold-400 hover:text-gold-300 text-sm mt-4 inline-block">
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const operationalAssets = company.assets.filter((a) => a.status === 'Operacional').length
  const totalAssets = company.assets.length
  const positiveNews = company.news.filter((n) => n.sentiment === 'positive').length

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <AnimatedPage className="space-y-8">
        {/* Breadcrumb */}
        <motion.nav variants={slideUp} className="flex items-center gap-2 text-xs text-navy-500">
          <Link href="/" className="hover:text-ore-300 transition-colors">Dashboard</Link>
          <span className="text-navy-600">/</span>
          <span className="text-navy-300">Empresas</span>
          <span className="text-navy-600">/</span>
          <span className="text-ore-200">{company.name}</span>
        </motion.nav>

        {/* Hero Card — company "profile header" */}
        <motion.div
          variants={slideUp}
          className="relative glass rounded-2xl overflow-hidden"
        >
          {/* Top accent gradient */}
          <div
            className="h-1"
            style={{
              background: company.relevance >= 80
                ? 'linear-gradient(90deg, #C89A2D, #DEB550, #C89A2D)'
                : company.relevance >= 60
                ? 'linear-gradient(90deg, #22C55E, #4ADE80, #22C55E)'
                : 'linear-gradient(90deg, #3B82F6, #60A5FA, #3B82F6)',
            }}
          />

          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Company avatar / relevance */}
              <div className="flex flex-col items-center gap-2">
                <RelevanceRing value={company.relevance} size={88} />
                <span className="text-[9px] font-mono text-navy-500 uppercase tracking-wider">
                  Relevância
                </span>
              </div>

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h1 className="font-display text-3xl font-medium text-ore-100 mb-1">
                      {company.name}
                    </h1>
                    <div className="flex items-center gap-3 flex-wrap">
                      {company.ticker && (
                        <span className="font-mono text-sm text-gold-400 bg-gold-500/10 border border-gold-500/20 px-2.5 py-0.5 rounded-md">
                          {company.ticker}
                        </span>
                      )}
                      <PorteBadge porte={company.porte} />
                    </div>
                  </div>

                  {/* Monitor toggle */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleMonitor(company)}
                    className={clsx(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 border',
                      isMonitored
                        ? 'bg-jade-500/15 border-jade-500/25 text-jade-500 hover:bg-red-500/10 hover:border-red-400/25 hover:text-red-400'
                        : 'bg-gold-500/15 border-gold-500/25 text-gold-400 hover:bg-gold-500/25',
                    )}
                  >
                    {isMonitored ? <EyeOff size={15} /> : <Eye size={15} />}
                    {isMonitored ? 'Remover monitoramento' : 'Monitorar'}
                  </motion.button>
                </div>

                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
                  {company.headquarters && (
                    <div className="flex items-center gap-1.5 text-navy-400">
                      <MapPin size={13} />
                      <span className="text-sm">{company.headquarters}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-navy-400">
                    <Building2 size={13} />
                    <span className="text-sm">{company.state} &middot; {company.region}</span>
                  </div>
                  {company.employees && (
                    <div className="flex items-center gap-1.5 text-navy-400">
                      <Users size={13} />
                      <span className="text-sm">{company.employees.toLocaleString('pt-BR')} funcionários</span>
                    </div>
                  )}
                  {company.founded && (
                    <div className="flex items-center gap-1.5 text-navy-400">
                      <Calendar size={13} />
                      <span className="text-sm">Fundada em {company.founded}</span>
                    </div>
                  )}
                </div>

                {/* Minerals */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {company.minerals.map((m) => {
                    const cfg = MINERAL_CONFIG[m]
                    return (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-xs font-medium border"
                        style={{
                          backgroundColor: `${cfg?.color ?? '#6B7280'}14`,
                          borderColor: `${cfg?.color ?? '#6B7280'}30`,
                          color: cfg?.color ?? '#6B7280',
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: cfg?.color ?? '#6B7280' }}
                        />
                        {cfg?.label ?? m} ({m})
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats Row */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            { label: 'Ativos Totais', value: totalAssets, color: '#3B82F6', icon: <Pickaxe size={16} /> },
            { label: 'Operacionais', value: operationalAssets, color: '#22C55E', icon: <CircleDot size={16} /> },
            { label: 'Market Cap', value: company.marketCap ?? '—', color: '#C89A2D', icon: <DollarSign size={16} /> },
            { label: 'Sentimento', value: `${positiveNews}/${company.news.length}`, sub: 'notícias positivas', color: '#22C55E', icon: <TrendingUp size={16} /> },
          ].map((stat, i) => (
            <motion.div
              key={i}
              variants={staggerItem}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className="glass rounded-xl p-4 relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
            >
              <div
                className="absolute top-0 left-0 right-0 h-px opacity-50"
                style={{ background: `linear-gradient(90deg, transparent, ${stat.color}60, transparent)` }}
              />
              <div className="flex items-center justify-between mb-2">
                <p className="font-mono text-[9px] tracking-widest uppercase text-navy-400">{stat.label}</p>
                <div className="text-[18px] opacity-30">{stat.icon}</div>
              </div>
              <p className="font-display text-2xl font-bold leading-none" style={{ color: stat.color }}>
                {stat.value}
              </p>
              {'sub' in stat && stat.sub && (
                <p className="text-[10px] text-navy-400 mt-1">{stat.sub}</p>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Two-column layout: Assets + News */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assets */}
          <motion.div variants={slideUp}>
            <div className="flex items-center gap-2 mb-4">
              <Pickaxe size={16} className="text-gold-400" />
              <h2 className="font-display text-lg text-ore-100 font-medium">Ativos</h2>
              <span className="text-[10px] font-mono text-navy-500 bg-navy-800/50 px-2 py-0.5 rounded ml-1">
                {totalAssets}
              </span>
            </div>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {company.assets.map((asset, i) => (
                <AssetRow key={i} asset={asset} />
              ))}
            </motion.div>
          </motion.div>

          {/* News */}
          <motion.div variants={slideUp}>
            <div className="flex items-center gap-2 mb-4">
              <Newspaper size={16} className="text-gold-400" />
              <h2 className="font-display text-lg text-ore-100 font-medium">Últimas Notícias</h2>
              <span className="text-[10px] font-mono text-navy-500 bg-navy-800/50 px-2 py-0.5 rounded ml-1">
                {company.news.length}
              </span>
            </div>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {company.news.map((news, i) => (
                <NewsRow key={i} news={news} />
              ))}
              {company.news.length === 0 && (
                <div className="glass rounded-xl p-8 text-center">
                  <p className="text-navy-400 text-sm">Nenhuma notícia recente</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* Acquisitions */}
        <motion.div variants={slideUp}>
          <div className="flex items-center gap-2 mb-4">
            <Handshake size={16} className="text-gold-400" />
            <h2 className="font-display text-lg text-ore-100 font-medium">Aquisições & Movimentações</h2>
            <span className="text-[10px] font-mono text-navy-500 bg-navy-800/50 px-2 py-0.5 rounded ml-1">
              {company.acquisitions.length}
            </span>
          </div>
          {company.acquisitions.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              {company.acquisitions.map((acq, i) => (
                <AcquisitionCard key={i} acquisition={acq} />
              ))}
            </motion.div>
          ) : (
            <div className="glass rounded-xl p-8 text-center">
              <p className="text-navy-400 text-sm">Nenhuma aquisição registrada</p>
            </div>
          )}
        </motion.div>

      </AnimatedPage>
    </div>
  )
}

/* ─── Sub-components ─── */

function AssetRow({ asset }: { asset: CompanyAsset }) {
  const Icon = ASSET_ICONS[asset.type] ?? Pickaxe
  const statusColor = STATUS_COLORS[asset.status] ?? '#6B7280'
  const mineralCfg = MINERAL_CONFIG[asset.mineral]

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -1, transition: { duration: 0.15 } }}
      className="glass rounded-xl p-4 flex items-center gap-4 transition-shadow duration-300 hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] group"
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border"
        style={{
          backgroundColor: `${statusColor}10`,
          borderColor: `${statusColor}25`,
        }}
      >
        <Icon size={17} style={{ color: statusColor }} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-ore-100 truncate">{asset.name}</span>
          <span
            className="text-[8px] font-mono px-1.5 py-0.5 rounded-full border flex-shrink-0"
            style={{
              color: mineralCfg?.color ?? '#6B7280',
              backgroundColor: `${mineralCfg?.color ?? '#6B7280'}14`,
              borderColor: `${mineralCfg?.color ?? '#6B7280'}30`,
            }}
          >
            {asset.mineral}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] text-navy-400 flex items-center gap-1">
            <MapPin size={9} />
            {asset.state}
          </span>
          <span className="text-[10px] text-navy-500">{asset.type}</span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="relative">
          <span
            className="w-2 h-2 rounded-full block"
            style={{ backgroundColor: statusColor, boxShadow: `0 0 6px ${statusColor}50` }}
          />
          {asset.status === 'Operacional' && (
            <span
              className="absolute inset-0 w-2 h-2 rounded-full animate-ping opacity-30"
              style={{ backgroundColor: statusColor }}
            />
          )}
        </div>
        <span className="text-[10px] font-mono" style={{ color: statusColor }}>
          {asset.status}
        </span>
      </div>
    </motion.div>
  )
}

function NewsRow({ news }: { news: CompanyNews }) {
  const sentimentConfig = {
    positive: { color: '#22C55E', label: 'Positiva', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
    neutral:  { color: '#6B7280', label: 'Neutra',   bg: 'rgba(107,114,128,0.08)', border: 'rgba(107,114,128,0.2)' },
    negative: { color: '#EF4444', label: 'Negativa', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
  }
  const s = sentimentConfig[news.sentiment]

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -1, transition: { duration: 0.15 } }}
      className="glass rounded-xl p-4 transition-shadow duration-300 hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] group"
    >
      <div className="flex items-start gap-3">
        {/* Sentiment indicator */}
        <div
          className="w-1 self-stretch rounded-full flex-shrink-0 mt-0.5 mb-0.5"
          style={{ backgroundColor: s.color }}
        />

        <div className="flex-1 min-w-0">
          <p className="text-sm text-ore-200 leading-snug mb-2 group-hover:text-ore-100 transition-colors">
            {news.title}
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] font-mono text-navy-500">{news.source}</span>
            <span className="text-[10px] text-navy-600">&middot;</span>
            <span className="text-[10px] font-mono text-navy-500">{formatDate(news.date)}</span>
            <span className="text-[10px] text-navy-600">&middot;</span>
            <span className="text-[10px] font-mono text-navy-500">{daysAgo(news.date)}</span>
            <span
              className="text-[9px] font-mono px-2 py-0.5 rounded-full border ml-auto"
              style={{ color: s.color, backgroundColor: s.bg, borderColor: s.border }}
            >
              {s.label}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function AcquisitionCard({ acquisition }: { acquisition: CompanyAcquisition }) {
  const typeConfig: Record<string, { color: string; icon: string }> = {
    'Aquisição':       { color: '#C89A2D', icon: '💰' },
    'Fusão':           { color: '#3B82F6', icon: '🤝' },
    'Joint Venture':   { color: '#22C55E', icon: '🔗' },
    'Desinvestimento': { color: '#EF4444', icon: '📤' },
  }
  const t = typeConfig[acquisition.type] ?? typeConfig['Aquisição']

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
    >
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-50"
        style={{ background: `linear-gradient(90deg, transparent, ${t.color}60, transparent)` }}
      />

      <div className="flex items-start gap-3">
        <span className="text-lg flex-shrink-0 mt-0.5">{t.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-[9px] font-mono font-medium px-2 py-0.5 rounded-full border"
              style={{
                color: t.color,
                backgroundColor: `${t.color}15`,
                borderColor: `${t.color}30`,
              }}
            >
              {acquisition.type}
            </span>
            <span className="text-[10px] font-mono text-navy-500">
              {formatDate(acquisition.date)}
            </span>
          </div>

          <p className="text-sm text-ore-200 leading-snug mb-2">
            {acquisition.target}
          </p>

          {acquisition.value && (
            <div className="flex items-center gap-1.5">
              <DollarSign size={12} className="text-gold-400" />
              <span className="font-display text-base font-bold text-gold-400">
                {acquisition.value}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
