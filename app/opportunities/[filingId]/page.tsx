'use client'

import { use } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { Building2, MapPin, Calendar, ExternalLink, FlaskConical, Mountain, Shield, TrendingUp, Info } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { fetchOpportunity } from '@/lib/api'
import { ScoreBadge, ScoreBar, MineralTag, SectionHeader, Skeleton } from '@/components/ui/primitives'
import {
  AnimatedPage,
  CountUp,
  motion,
  staggerContainer,
  staggerItem,
  slideUp,
} from '@/components/ui/motion'

const DIMENSIONS = [
  {
    key: 'score_grade' as const, label: 'Teor Mineral', color: 'var(--gold-500)', Icon: FlaskConical, max: 35,
    tooltip: 'Avalia a concentração do mineral principal (Au g/t, Cu %, Fe %, Li %). Peso: 35% do score total. Score alto indica teores economicamente atrativos comparados aos benchmarks da indústria.',
  },
  {
    key: 'score_resource' as const, label: 'Recurso Total', color: '#3B82F6', Icon: Mountain, max: 20,
    tooltip: 'Avalia a tonelagem total e a confiança geológica da estimativa (Medido > Indicado > Inferido). Peso: 20%. Projetos com recursos medidos/indicados recebem pontuação mais alta.',
  },
  {
    key: 'score_regulatory' as const, label: 'Regulatório (ANM)', color: '#22C55E', Icon: Shield, max: 25,
    tooltip: 'Avalia o status regulatório na ANM/SIGMINE. Peso: 25%. Área livre = 25 pts. Processo expirando = 18 pts. Pesquisa ativa de terceiro = 10 pts. Concessão de lavra ativa = 2 pts. Terra indígena/quilombola = 0 (bloqueador).',
  },
  {
    key: 'score_infrastructure' as const, label: 'Infraestrutura', color: '#F59E0B', Icon: TrendingUp, max: 10,
    tooltip: 'Avalia a proximidade de rodovias federais, ferrovias, portos e rede elétrica. Peso: 10%. Quanto mais próximo da infraestrutura logística, maior o score.',
  },
]

function DetailSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-48 rounded-2xl" />
      <Skeleton className="h-8 w-40" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export default function OpportunityDetailPage({ params }: { params: { filingId: string } }) {
  const filingId = Number(params.filingId)

  const { data: opp, isLoading } = useSWR(
    `opportunity-${filingId}`,
    () => fetchOpportunity(filingId),
    { refreshInterval: 120_000 },
  )

  if (isLoading) return <DetailSkeleton />

  if (!opp) {
    return (
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <nav className="flex items-center gap-2 text-xs text-navy-500 mb-6">
          <Link href="/opportunities" className="hover:text-ore-300 transition-colors">Oportunidades</Link>
          <span>/</span>
          <span className="text-navy-300">Não encontrada</span>
        </nav>
        <div className="text-center py-20">
          <p className="text-navy-400">Oportunidade #{filingId} não encontrada.</p>
          <Link href="/opportunities" className="text-gold-400 hover:text-gold-300 text-sm mt-4 inline-block">
            Voltar para oportunidades
          </Link>
        </div>
      </div>
    )
  }

  const isExceptional = opp.score_tier === 'EXCEPTIONAL'
  const location = [opp.municipality, opp.state_province].filter(Boolean).join(', ')

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <AnimatedPage>
        {/* Breadcrumb */}
        <motion.nav variants={slideUp} className="flex items-center gap-2 text-xs text-navy-500 mb-6">
          <Link href="/opportunities" className="hover:text-ore-300 transition-colors">
            Oportunidades
          </Link>
          <span className="text-navy-600">/</span>
          <span className="text-navy-300">{opp.project_name}</span>
        </motion.nav>

        {/* Hero Card */}
        <motion.div
          variants={slideUp}
          className={`relative glass rounded-2xl p-6 overflow-hidden mb-8 ${
            isExceptional
              ? 'glow-pulse'
              : ''
          }`}
        >
          {/* Accent line */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{
              background: isExceptional
                ? 'linear-gradient(90deg, transparent, #DEB550, #C89A2D, #DEB550, transparent)'
                : 'linear-gradient(90deg, transparent, rgba(200,154,45,0.3), transparent)',
            }}
          />

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <ScoreBadge score={opp.score_total} tier={opp.score_tier} size="lg" />

            <div className="flex-1 min-w-0">
              <h1 className="font-display text-3xl font-medium text-ore-100 mb-2">
                {opp.project_name}
              </h1>
              <div className="flex items-center gap-2 text-navy-400 mb-3">
                <Building2 size={14} />
                <span className="text-sm">{opp.company}</span>
              </div>

              {opp.minerals.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {opp.minerals.map((m) => (
                    <MineralTag key={m} mineral={m} size="sm" />
                  ))}
                </div>
              )}

              {location && (
                <div className="flex items-center gap-2 text-navy-400 mb-2">
                  <MapPin size={14} />
                  <span className="font-mono text-sm">{location}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-navy-500">
                <Calendar size={14} />
                <span className="font-mono text-xs">
                  {format(new Date(opp.created_at), "dd MMM yyyy", { locale: ptBR })}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 flex-shrink-0">
              {opp.alert_sent && (
                <div className="inline-flex items-center gap-1.5 bg-jade-500/10 border border-jade-500/20 text-jade-500 text-xs px-3 py-1.5 rounded-full">
                  <span className="relative">
                    <span className="w-1.5 h-1.5 rounded-full bg-jade-500 inline-block" />
                    <span className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-jade-500 animate-ping opacity-30" />
                  </span>
                  Alerta enviado
                </div>
              )}
              {opp.is_blocked && (
                <div className="inline-flex items-center gap-1.5 bg-navy-700/30 border border-navy-600/40 text-navy-300 text-xs px-3 py-1.5 rounded-full">
                  &#x26D4; {opp.block_reason?.split('\u2014')[0] ?? 'Bloqueado'}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Score Breakdown */}
        <motion.div variants={slideUp} className="mb-8">
          <SectionHeader title="Score Breakdown" subtitle="Contribuição de cada dimensão" />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {DIMENSIONS.map(({ key, label, color, Icon, max, tooltip }) => {
              const value = opp[key]
              return (
                <motion.div
                  key={key}
                  variants={staggerItem}
                  whileHover={{ y: -2, transition: { duration: 0.2 } }}
                  className="glass rounded-xl p-5 relative group/card transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Icon size={15} style={{ color }} />
                      <span className="text-sm font-medium text-ore-200">{label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xl font-bold tabular-nums" style={{ color }}>
                        {value}
                      </span>
                      <span className="font-mono text-[10px] text-navy-500 tabular-nums">/{max}</span>
                      <div className="relative">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center cursor-help text-navy-500 hover:text-navy-300 hover:bg-navy-700/40 transition-all peer">
                          <Info size={13} />
                        </div>
                        <div className="absolute right-0 bottom-full mb-2 z-[100] w-72 p-3 rounded-lg glass-strong shadow-2xl text-xs text-navy-200 leading-relaxed opacity-0 invisible peer-hover:opacity-100 peer-hover:visible transition-all duration-300 pointer-events-none transform peer-hover:translate-y-0 -translate-y-1">
                          {tooltip}
                        </div>
                      </div>
                    </div>
                  </div>
                  <ScoreBar value={Math.round((value / max) * 100)} color={color} showValue={false} />
                  <div className="flex justify-between mt-1.5">
                    <span className="font-mono text-[9px] text-navy-600">0</span>
                    <span className="font-mono text-[9px] text-navy-600">{max}</span>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </motion.div>

        {/* Regional Context */}
        {opp.buffer_context && (
          <motion.div variants={slideUp} className="mb-8">
            <SectionHeader
              title="Contexto Regional"
              subtitle={`Buffer zone de ${opp.buffer_radius_km ?? 25}km ao redor do projeto`}
            />
            <div className="glass rounded-xl p-5">
              <p className="text-sm text-ore-300 leading-relaxed mb-4">
                {opp.buffer_context}
              </p>
              <div className="flex items-center gap-8">
                {opp.buffer_deposits_count != null && (
                  <div>
                    <span className="font-display text-3xl font-bold text-ore-100">
                      <CountUp value={opp.buffer_deposits_count} />
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <p className="text-xs text-navy-400">processos ANM no buffer</p>
                      <div className="relative">
                        <Info size={11} className="text-navy-500 hover:text-navy-400 cursor-help peer transition-colors" />
                        <div className="absolute left-5 -top-2 z-50 w-56 p-2.5 rounded-lg glass-strong shadow-2xl text-[11px] text-navy-200 leading-relaxed opacity-0 invisible peer-hover:opacity-100 peer-hover:visible transition-all duration-300 pointer-events-none">
                          Quantidade de processos minerários registrados na ANM dentro de um raio de {opp.buffer_radius_km ?? 25}km. Mais processos indica uma província mineral conhecida.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {opp.buffer_mineral_density != null && (
                  <div>
                    <span className="font-display text-3xl font-bold text-ore-100">
                      {opp.buffer_mineral_density.toFixed(1)}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <p className="text-xs text-navy-400">densidade mineral (0-10)</p>
                      <div className="relative">
                        <Info size={11} className="text-navy-500 hover:text-navy-400 cursor-help peer transition-colors" />
                        <div className="absolute left-5 -top-2 z-50 w-56 p-2.5 rounded-lg glass-strong shadow-2xl text-[11px] text-navy-200 leading-relaxed opacity-0 invisible peer-hover:opacity-100 peer-hover:visible transition-all duration-300 pointer-events-none">
                          Índice de densidade de ocorrências minerais na região (0 = nenhuma, 10 = altíssima). Valores acima de 5 indicam províncias minerais consolidadas como Carajás ou Quadrilátero Ferrífero.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Location */}
        {opp.center_lat != null && opp.center_lon != null && (
          <motion.div variants={slideUp} className="mb-8">
            <SectionHeader title="Localização" />
            <div className="glass rounded-xl p-5">
              <div className="flex items-center gap-3 flex-wrap">
                <code className="font-mono text-sm text-navy-300 tabular-nums">
                  {opp.center_lat.toFixed(6)}, {opp.center_lon.toFixed(6)} &middot; WGS84
                </code>
                <a
                  href={`https://www.google.com/maps?q=${opp.center_lat},${opp.center_lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-gold-500 hover:text-gold-400 transition-colors underline underline-offset-2 group"
                >
                  <ExternalLink size={12} className="group-hover:scale-110 transition-transform" />
                  Google Maps
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatedPage>
    </div>
  )
}
