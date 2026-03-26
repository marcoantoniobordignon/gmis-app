'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { ArrowRight } from 'lucide-react'
import { fetchOpportunities } from '@/lib/api'
import type { Opportunity } from '@/types'

import { StatCard, SectionHeader, Skeleton } from '@/components/ui/primitives'
import { OpportunityCard } from '@/components/ui/OpportunityCard'
import { ReportCard } from '@/components/ui/ReportCard'
import { MonitorCard } from '@/components/ui/MonitorCard'
import { AiChatCard } from '@/components/ui/AiChatCard'
import { ScoreDistribution } from '@/components/charts/ScoreDistribution'
import { MineralDistribution } from '@/components/charts/MineralDistribution'
import { RegionDistribution } from '@/components/charts/RegionDistribution'
import { CompanyDistribution } from '@/components/charts/CompanyDistribution'
import { useMonitor } from '@/lib/monitorContext'
import {
  AnimatedPage,
  CountUp,
  motion,
  staggerContainer,
  staggerItem,
  slideUp,
} from '@/components/ui/motion'

function computeStats(opps: Opportunity[]) {
  const byTier = opps.reduce((acc, o) => {
    acc[o.score_tier] = (acc[o.score_tier] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const minerals = opps
    .flatMap((o) => o.minerals)
    .reduce((acc, m) => {
      acc[m] = (acc[m] ?? 0) + 1
      return acc
    }, {} as Record<string, number>)

  const avgScore = opps.length
    ? Math.round(opps.reduce((s, o) => s + o.score_total, 0) / opps.length)
    : 0

  const regions = opps.reduce((acc, o) => {
    const region = o.state_province ?? 'Indefinido'
    acc[region] = (acc[region] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const companies = opps.reduce((acc, o) => {
    acc[o.company] = (acc[o.company] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  return {
    total: opps.length,
    exceptional: byTier['EXCEPTIONAL'] ?? 0,
    high: byTier['HIGH'] ?? 0,
    moderate: byTier['MODERATE'] ?? 0,
    blocked: opps.filter((o) => o.is_blocked).length,
    alertSent: opps.filter((o) => o.alert_sent).length,
    avgScore,
    topMinerals: Object.entries(minerals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 7)
      .map(([mineral, count]) => ({ mineral, count })),
    topRegions: Object.entries(regions)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name, count]) => ({ name, count })),
    topCompanies: Object.entries(companies)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name, count]) => ({ name, count })),
  }
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-10 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const { monitored, toggleMonitor } = useMonitor()
  const { data, isLoading } = useSWR(
    'dashboard-opportunities',
    () => fetchOpportunities({ limit: 200 }),
    { refreshInterval: 60_000 },
  )

  const opportunities = data?.opportunities ?? []
  const stats = useMemo(() => computeStats(opportunities), [opportunities])
  const top6 = useMemo(
    () => [...opportunities].sort((a, b) => b.score_total - a.score_total).slice(0, 6),
    [opportunities],
  )

  const scoreDistData = [
    { name: 'Excepcional', value: stats.exceptional, color: '#C89A2D' },
    { name: 'Alto', value: stats.high, color: '#22C55E' },
    { name: 'Moderado', value: stats.moderate, color: '#F59E0B' },
    { name: 'Baixo', value: (stats.total - stats.exceptional - stats.high - stats.moderate - stats.blocked), color: '#EF4444' },
    { name: 'Bloqueado', value: stats.blocked, color: '#6B7280' },
  ]

  const REGION_COLORS = ['#C89A2D', '#22C55E', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#EF4444']
  const regionDistData = stats.topRegions.map((r, i) => ({
    name: r.name,
    value: r.count,
    color: REGION_COLORS[i % REGION_COLORS.length],
  }))

  const COMPANY_COLORS = ['#3B82F6', '#C89A2D', '#22C55E', '#8B5CF6', '#F59E0B', '#EC4899', '#14B8A6', '#EF4444']
  const companyDistData = stats.topCompanies.map((c, i) => ({
    name: c.name,
    value: c.count,
    color: COMPANY_COLORS[i % COMPANY_COLORS.length],
  }))

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <DashboardSkeleton />
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <AnimatedPage className="space-y-8">
        {/* Header */}
        <motion.div variants={slideUp} className="flex items-end justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[3px] uppercase text-gold-500 mb-1.5">
              GeoMineral Intelligence System
            </p>
            <h1 className="font-display text-3xl text-ore-100 font-medium">
              Dashboard
            </h1>
          </div>
          <div className="text-right">
            <p className="font-display text-3xl font-bold text-ore-100">
              <CountUp value={stats.total} />
            </p>
            <p className="text-xs text-navy-400">oportunidades indexadas</p>
          </div>
        </motion.div>

        {/* Accent line */}
        <motion.div variants={slideUp} className="accent-line" />

        {/* KPI Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={staggerItem}>
            <StatCard
              label="Excepcionais"
              value={stats.exceptional}
              color="var(--tier-exceptional)"
              icon={<span>&#x2B50;</span>}
              tooltip="Oportunidades com score acima de 85/100. Representam projetos com alto teor mineral, área livre na ANM, boa infraestrutura e fase avançada. Prioridade máxima para avaliação."
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatCard
              label="Alto Potencial"
              value={stats.high}
              color="var(--tier-high)"
              icon={<span>&#x1F7E2;</span>}
              tooltip="Oportunidades com score entre 65 e 84. Projetos com bom potencial que merecem análise detalhada. Alertas automáticos são enviados para estas oportunidades."
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatCard
              label="Score Medio"
              value={stats.avgScore}
              color="var(--gold-400)"
              icon={<span>&#x1F4CA;</span>}
              tooltip="Média aritmética do score composto (0-100) de todas as oportunidades ativas. O score combina 5 dimensões: teor mineral (35%), regulatório ANM (25%), recurso total (20%), infraestrutura (10%) e fase do projeto (10%)."
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatCard
              label="Alertas Enviados"
              value={stats.alertSent}
              color="#3B82F6"
              icon={<span>&#x1F514;</span>}
              tooltip="Total de oportunidades que geraram alertas automáticos via email (AWS SES) e/ou WhatsApp (Twilio). Alertas são disparados quando o score ultrapassa o threshold configurado (padrão: 65)."
            />
          </motion.div>
        </motion.div>

        {/* Charts */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <motion.div variants={staggerItem}>
            <ScoreDistribution data={scoreDistData} />
          </motion.div>
          <motion.div variants={staggerItem}>
            <MineralDistribution minerals={stats.topMinerals} />
          </motion.div>
          <motion.div variants={staggerItem}>
            <RegionDistribution data={regionDistData} />
          </motion.div>
          <motion.div variants={staggerItem}>
            <CompanyDistribution data={companyDistData} />
          </motion.div>
        </motion.div>

        {/* Report & Monitor Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={staggerItem}>
            <ReportCard opportunities={opportunities} />
          </motion.div>
          <motion.div variants={staggerItem}>
            <MonitorCard monitored={monitored} onToggleMonitor={toggleMonitor} />
          </motion.div>
          <motion.div variants={staggerItem}>
            <AiChatCard />
          </motion.div>
        </motion.div>

        {/* Top Opportunities */}
        <motion.div variants={slideUp}>
          <SectionHeader
            title="Top Oportunidades"
            subtitle="Maiores scores compostos"
            action={
              <Link
                href="/opportunities"
                className="flex items-center gap-1.5 text-sm text-gold-400 hover:text-gold-300 transition-colors group"
              >
                Ver todas
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            }
          />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {top6.map((opp) => (
              <motion.div key={opp.id} variants={staggerItem}>
                <OpportunityCard opp={opp} mode="full" />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </AnimatedPage>
    </div>
  )
}
