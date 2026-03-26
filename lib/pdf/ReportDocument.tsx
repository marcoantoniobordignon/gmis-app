import React from 'react'
import {
  Document, Page, View, Text, StyleSheet, Font, Svg, Rect, Path, G, Circle,
} from '@react-pdf/renderer'
import type { Opportunity } from '@/types'
import { MINERAL_CONFIG, TIER_CONFIG } from '@/types'
import { generateMockAnalysis } from './mockAnalysis'

/* ─── Fonts ─── */

Font.register({
  family: 'Playfair',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/fontsource/fonts/playfair-display@latest/latin-400-normal.ttf', fontWeight: 400 },
    { src: 'https://cdn.jsdelivr.net/fontsource/fonts/playfair-display@latest/latin-700-normal.ttf', fontWeight: 700 },
  ],
})

Font.register({
  family: 'Jakarta',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/fontsource/fonts/plus-jakarta-sans@latest/latin-400-normal.ttf', fontWeight: 400 },
    { src: 'https://cdn.jsdelivr.net/fontsource/fonts/plus-jakarta-sans@latest/latin-600-normal.ttf', fontWeight: 600 },
    { src: 'https://cdn.jsdelivr.net/fontsource/fonts/plus-jakarta-sans@latest/latin-700-normal.ttf', fontWeight: 700 },
  ],
})

Font.register({
  family: 'JetBrains',
  src: 'https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@latest/latin-400-normal.ttf',
})

Font.registerHyphenationCallback((word) => [word])

/* ─── Colors ─── */

const C = {
  bg: '#FAFAF8',
  white: '#FFFFFF',
  navy: '#0B0D13',
  navyLight: '#1A1E27',
  navyMuted: '#505A6B',
  navySubtle: '#727E91',
  border: '#E5E5E0',
  borderDark: '#D0CFC8',
  gold: '#C89A2D',
  goldLight: '#F9F3E3',
  goldDark: '#7D5F1B',
  green: '#22C55E',
  amber: '#F59E0B',
  red: '#EF4444',
  gray: '#6B7280',
  blue: '#3B82F6',
}

const TIER_COLORS: Record<string, string> = {
  EXCEPTIONAL: C.gold,
  HIGH: C.green,
  MODERATE: C.amber,
  LOW: C.red,
  CRITICAL: C.gray,
}

const TIER_LABELS: Record<string, string> = {
  EXCEPTIONAL: 'Excepcional',
  HIGH: 'Alto',
  MODERATE: 'Moderado',
  LOW: 'Baixo',
  CRITICAL: 'Crítico',
}

/* ─── Styles ─── */

const s = StyleSheet.create({
  page: {
    backgroundColor: C.bg,
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 40,
    fontFamily: 'Jakarta',
    fontSize: 9,
    color: C.navyLight,
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 8,
  },
  footerText: { fontSize: 7, color: C.navySubtle, fontFamily: 'Jakarta' },
  footerConfidential: { fontSize: 7, color: C.gold, fontFamily: 'JetBrains', letterSpacing: 2 },
  // Cover
  coverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },
  coverLogo: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: C.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverLogoText: { fontFamily: 'Playfair', fontSize: 20, fontWeight: 700, color: C.white },
  coverBrand: { fontFamily: 'Playfair', fontSize: 18, fontWeight: 700, color: C.navy },
  coverSub: { fontSize: 8, color: C.navySubtle, marginTop: 2, letterSpacing: 1.5, textTransform: 'uppercase', fontFamily: 'JetBrains' },
  coverTitle: {
    fontFamily: 'Playfair',
    fontSize: 28,
    fontWeight: 700,
    color: C.navy,
    marginBottom: 6,
  },
  coverPeriod: { fontSize: 12, color: C.navyMuted, marginBottom: 4 },
  coverDate: { fontSize: 9, color: C.navySubtle, fontFamily: 'JetBrains' },
  goldLine: { height: 2, backgroundColor: C.gold, marginVertical: 20, borderRadius: 1 },
  goldLineSlim: { height: 1, backgroundColor: C.gold, opacity: 0.4, marginVertical: 12, borderRadius: 1 },
  // Stats
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statBox: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  statLabel: { fontSize: 7, color: C.navySubtle, textTransform: 'uppercase', letterSpacing: 1.2, fontFamily: 'JetBrains', marginBottom: 4 },
  statValue: { fontFamily: 'Playfair', fontSize: 24, fontWeight: 700, color: C.navy },
  statSub: { fontSize: 7, color: C.navySubtle, marginTop: 2 },
  // Tier row
  tierRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tierDot: { width: 6, height: 6, borderRadius: 3 },
  tierText: { fontSize: 8, fontWeight: 600 },
  // Section
  sectionTitle: {
    fontFamily: 'Playfair',
    fontSize: 16,
    fontWeight: 700,
    color: C.navy,
    marginBottom: 4,
  },
  sectionSub: { fontSize: 8, color: C.navySubtle, marginBottom: 14 },
  // Chart card
  chartCard: {
    backgroundColor: C.white,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 14,
  },
  chartTitle: { fontFamily: 'Playfair', fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 12 },
  // Table
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: C.navyLight,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderText: { fontSize: 7, color: C.white, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontFamily: 'JetBrains' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tableRowAlt: { backgroundColor: '#F5F5F2' },
  tableCell: { fontSize: 8, color: C.navyLight },
  tableCellMono: { fontSize: 8, color: C.navyMuted, fontFamily: 'JetBrains' },
  // Analysis
  analysisCard: {
    backgroundColor: C.white,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
  },
  analysisTitle: {
    fontFamily: 'Playfair',
    fontSize: 11,
    fontWeight: 700,
    color: C.navy,
    marginBottom: 6,
  },
  analysisText: {
    fontSize: 9,
    color: C.navyMuted,
    lineHeight: 1.6,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.goldLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  aiBadgeText: { fontSize: 8, color: C.goldDark, fontWeight: 700 },
})

/* ─── Chart helpers ─── */

function BarChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1)
  const barW = 36
  const gap = 16
  const chartH = 100
  const totalW = data.length * barW + (data.length - 1) * gap
  const svgW = totalW + 20
  const svgH = chartH + 30

  return (
    <View>
      <Svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`}>
        {data.map((d, i) => {
          const barH = (d.value / maxVal) * chartH
          const x = 10 + i * (barW + gap)
          const y = chartH - barH
          return (
            <G key={i}>
              <Rect x={x} y={0} width={barW} height={chartH} rx={4} fill="#F0F0EC" />
              <Rect x={x} y={y} width={barW} height={barH} rx={4} fill={d.color} opacity={0.85} />
            </G>
          )
        })}
      </Svg>
      <View style={{ flexDirection: 'row', paddingLeft: 10 }}>
        {data.map((d, i) => (
          <View key={i} style={{ width: barW, marginRight: gap, alignItems: 'center' }}>
            <Text style={{ fontSize: 7, color: C.navyMuted, textAlign: 'center' }}>{d.name}</Text>
            <Text style={{ fontSize: 8, color: C.navy, fontWeight: 600, fontFamily: 'JetBrains', marginTop: 1 }}>{d.value}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function HorizontalBarChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1)
  const barH = 14
  const gap = 6
  const maxBarW = 180

  return (
    <View>
      {data.map((d, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: gap }}>
          <Text style={{ fontSize: 8, color: C.navyMuted, width: 80, textAlign: 'right' }}>{d.name}</Text>
          <Svg width={maxBarW + 10} height={barH} viewBox={`0 0 ${maxBarW + 10} ${barH}`}>
            <Rect x={0} y={0} width={maxBarW} height={barH} rx={3} fill="#F0F0EC" />
            <Rect x={0} y={0} width={(d.value / maxVal) * maxBarW} height={barH} rx={3} fill={d.color} opacity={0.85} />
          </Svg>
          <Text style={{ fontSize: 8, color: C.navy, fontWeight: 600, fontFamily: 'JetBrains', width: 24 }}>{d.value}</Text>
        </View>
      ))}
    </View>
  )
}

function DonutChart({ data, size = 120 }: { data: { name: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null
  const cx = size / 2
  const cy = size / 2
  const outerR = size / 2 - 4
  const innerR = outerR * 0.55

  let currentAngle = -90

  function polarToCart(angle: number, r: number) {
    const rad = (angle * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const slices = data.filter((d) => d.value > 0).map((d) => {
    const sweep = (d.value / total) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + sweep
    currentAngle = endAngle

    const s1 = polarToCart(startAngle, outerR)
    const e1 = polarToCart(endAngle, outerR)
    const s2 = polarToCart(endAngle, innerR)
    const e2 = polarToCart(startAngle, innerR)
    const large = sweep > 180 ? 1 : 0

    const path = `M ${s1.x} ${s1.y} A ${outerR} ${outerR} 0 ${large} 1 ${e1.x} ${e1.y} L ${s2.x} ${s2.y} A ${innerR} ${innerR} 0 ${large} 0 ${e2.x} ${e2.y} Z`

    return { path, color: d.color, name: d.name, value: d.value }
  })

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((sl, i) => (
          <Path key={i} d={sl.path} fill={sl.color} opacity={0.85} />
        ))}
        <Circle cx={cx} cy={cy} r={innerR - 2} fill={C.white} />
      </Svg>
      <View>
        {slices.map((sl, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: sl.color }} />
            <Text style={{ fontSize: 8, color: C.navyMuted }}>{sl.name}</Text>
            <Text style={{ fontSize: 8, color: C.navy, fontWeight: 600, fontFamily: 'JetBrains' }}>{sl.value}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

/* ─── Footer Component ─── */

function PageFooter() {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>GMIS — GeoMineral Intelligence System</Text>
      <Text style={s.footerConfidential}>CONFIDENCIAL</Text>
      <Text style={s.footerText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  )
}

/* ─── Document ─── */

interface ReportDocumentProps {
  opportunities: Opportunity[]
  period: 7 | 30
}

export function ReportDocument({ opportunities, period }: ReportDocumentProps) {
  // Filter by period
  const cutoff = new Date(Date.now() - period * 24 * 60 * 60 * 1000)
  const filtered = opportunities.filter((o) => new Date(o.created_at) >= cutoff)

  // Stats
  const byTier = filtered.reduce((acc, o) => {
    acc[o.score_tier] = (acc[o.score_tier] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const mineralCounts = filtered.flatMap((o) => o.minerals)
    .reduce((acc, m) => { acc[m] = (acc[m] ?? 0) + 1; return acc }, {} as Record<string, number>)

  const stateCounts = filtered.filter((o) => o.state_province)
    .reduce((acc, o) => { acc[o.state_province!] = (acc[o.state_province!] ?? 0) + 1; return acc }, {} as Record<string, number>)

  const avgScore = filtered.length
    ? Math.round(filtered.reduce((s, o) => s + o.score_total, 0) / filtered.length)
    : 0
  const alertsSent = filtered.filter((o) => o.alert_sent).length

  const top10 = [...filtered].sort((a, b) => b.score_total - a.score_total).slice(0, 10)

  const scoreDistData = [
    { name: 'Excepc.', value: byTier['EXCEPTIONAL'] ?? 0, color: C.gold },
    { name: 'Alto', value: byTier['HIGH'] ?? 0, color: C.green },
    { name: 'Moder.', value: byTier['MODERATE'] ?? 0, color: C.amber },
    { name: 'Baixo', value: byTier['LOW'] ?? 0, color: C.red },
    { name: 'Crítico', value: byTier['CRITICAL'] ?? 0, color: C.gray },
  ]

  const mineralDistData = Object.entries(mineralCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 7)
    .map(([mineral, count]) => ({
      name: MINERAL_CONFIG[mineral]?.label ?? mineral,
      value: count,
      color: MINERAL_CONFIG[mineral]?.color ?? C.gray,
    }))

  const regionalData = Object.entries(stateCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([state, count]) => ({ name: state, value: count, color: C.navyLight }))

  const analysis = generateMockAnalysis(filtered, period)
  const now = new Date()
  const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`
  const periodLabel = period === 7 ? 'Últimos 7 dias' : 'Últimos 30 dias'

  return (
    <Document>
      {/* ═══ PAGE 1: Cover + Summary ═══ */}
      <Page size="A4" style={s.page}>
        <PageFooter />

        {/* Header */}
        <View style={s.coverHeader}>
          <View style={s.coverLogo}>
            <Text style={s.coverLogoText}>G</Text>
          </View>
          <View>
            <Text style={s.coverBrand}>GMIS</Text>
            <Text style={s.coverSub}>GeoMineral Intelligence</Text>
          </View>
        </View>

        <View style={s.goldLine} />

        <Text style={s.coverTitle}>Relatório de{'\n'}Inteligência Mineral</Text>
        <Text style={s.coverPeriod}>{periodLabel}</Text>
        <Text style={s.coverDate}>Gerado em {dateStr}</Text>

        <View style={s.goldLineSlim} />

        {/* Stats grid */}
        <View style={s.statsGrid}>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Total</Text>
            <Text style={s.statValue}>{filtered.length}</Text>
            <Text style={s.statSub}>oportunidades</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Excepcionais</Text>
            <Text style={[s.statValue, { color: C.gold }]}>{byTier['EXCEPTIONAL'] ?? 0}</Text>
            <Text style={s.statSub}>score &gt; 85</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Score Médio</Text>
            <Text style={[s.statValue, { color: C.navyMuted }]}>{avgScore}</Text>
            <Text style={s.statSub}>composto</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Alertas</Text>
            <Text style={[s.statValue, { color: C.blue }]}>{alertsSent}</Text>
            <Text style={s.statSub}>enviados</Text>
          </View>
        </View>

        {/* Tier breakdown */}
        <View style={s.tierRow}>
          {(['EXCEPTIONAL', 'HIGH', 'MODERATE', 'LOW', 'CRITICAL'] as const).map((tier) => {
            const count = byTier[tier] ?? 0
            if (count === 0) return null
            return (
              <View key={tier} style={[s.tierBadge, { backgroundColor: `${TIER_COLORS[tier]}18` }]}>
                <View style={[s.tierDot, { backgroundColor: TIER_COLORS[tier] }]} />
                <Text style={[s.tierText, { color: TIER_COLORS[tier] }]}>
                  {TIER_LABELS[tier]} {count}
                </Text>
              </View>
            )
          })}
        </View>

        <View style={s.goldLineSlim} />

        {/* Score Distribution Chart */}
        <View style={s.chartCard}>
          <Text style={s.chartTitle}>Distribuição por Tier</Text>
          <BarChart data={scoreDistData} />
        </View>
      </Page>

      {/* ═══ PAGE 2: Charts ═══ */}
      <Page size="A4" style={s.page}>
        <PageFooter />

        <Text style={s.sectionTitle}>Análise de Distribuição</Text>
        <Text style={s.sectionSub}>{periodLabel} · {filtered.length} oportunidades</Text>

        {/* Mineral Distribution */}
        {mineralDistData.length > 0 && (
          <View style={s.chartCard}>
            <Text style={s.chartTitle}>Distribuição por Mineral</Text>
            <DonutChart data={mineralDistData} />
          </View>
        )}

        {/* Regional Distribution */}
        {regionalData.length > 0 && (
          <View style={s.chartCard}>
            <Text style={s.chartTitle}>Distribuição Regional</Text>
            <HorizontalBarChart data={regionalData} />
          </View>
        )}
      </Page>

      {/* ═══ PAGE 3: Top Opportunities ═══ */}
      <Page size="A4" style={s.page}>
        <PageFooter />

        <Text style={s.sectionTitle}>Top Oportunidades</Text>
        <Text style={s.sectionSub}>Ranking por score composto</Text>

        {/* Table header */}
        <View style={s.tableHeader}>
          <Text style={[s.tableHeaderText, { width: 20 }]}>#</Text>
          <Text style={[s.tableHeaderText, { flex: 1 }]}>Projeto</Text>
          <Text style={[s.tableHeaderText, { width: 100 }]}>Empresa</Text>
          <Text style={[s.tableHeaderText, { width: 40, textAlign: 'center' }]}>Min.</Text>
          <Text style={[s.tableHeaderText, { width: 60 }]}>Estado</Text>
          <Text style={[s.tableHeaderText, { width: 36, textAlign: 'center' }]}>Score</Text>
          <Text style={[s.tableHeaderText, { width: 56, textAlign: 'center' }]}>Tier</Text>
        </View>

        {/* Table rows */}
        {top10.map((opp, i) => (
          <View key={opp.id} style={[s.tableRow, i % 2 === 1 ? s.tableRowAlt : {}]}>
            <Text style={[s.tableCellMono, { width: 20 }]}>{i + 1}</Text>
            <Text style={[s.tableCell, { flex: 1, fontWeight: 600 }]}>
              {opp.project_name}
            </Text>
            <Text style={[s.tableCell, { width: 100 }]}>
              {opp.company}
            </Text>
            <Text style={[s.tableCellMono, { width: 40, textAlign: 'center' }]}>
              {opp.minerals.join(', ')}
            </Text>
            <Text style={[s.tableCell, { width: 60, fontSize: 7 }]}>
              {opp.state_province ?? '—'}
            </Text>
            <Text style={[s.tableCellMono, { width: 36, textAlign: 'center', fontWeight: 600, color: TIER_COLORS[opp.score_tier] }]}>
              {opp.score_total}
            </Text>
            <View style={{ width: 56, alignItems: 'center' }}>
              <View style={[s.tierBadge, { backgroundColor: `${TIER_COLORS[opp.score_tier]}18`, paddingHorizontal: 6, paddingVertical: 2 }]}>
                <View style={[s.tierDot, { width: 4, height: 4, borderRadius: 2, backgroundColor: TIER_COLORS[opp.score_tier] }]} />
                <Text style={{ fontSize: 6, color: TIER_COLORS[opp.score_tier], fontWeight: 600 }}>
                  {TIER_LABELS[opp.score_tier]?.slice(0, 5)}
                </Text>
              </View>
            </View>
          </View>
        ))}

        {/* Score breakdown for top 3 */}
        <View style={[s.goldLineSlim, { marginTop: 16 }]} />
        <Text style={[s.chartTitle, { marginBottom: 8 }]}>Breakdown — Top 3</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {top10.slice(0, 3).map((opp) => (
            <View key={opp.id} style={[s.chartCard, { flex: 1, padding: 10 }]}>
              <Text style={{ fontSize: 9, fontWeight: 700, color: C.navy, marginBottom: 6 }}>
                {opp.project_name}
              </Text>
              {[
                { label: 'Teor', val: opp.score_grade, max: 35 },
                { label: 'Recurso', val: opp.score_resource, max: 20 },
                { label: 'Regulat.', val: opp.score_regulatory, max: 25 },
                { label: 'Infra.', val: opp.score_infrastructure, max: 10 },
              ].map((dim) => (
                <View key={dim.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 }}>
                  <Text style={{ fontSize: 6, color: C.navySubtle, width: 36 }}>{dim.label}</Text>
                  <Svg width={70} height={6} viewBox="0 0 70 6">
                    <Rect x={0} y={0} width={70} height={6} rx={3} fill="#F0F0EC" />
                    <Rect x={0} y={0} width={(dim.val / dim.max) * 70} height={6} rx={3} fill={TIER_COLORS[opp.score_tier]} opacity={0.8} />
                  </Svg>
                  <Text style={{ fontSize: 6, color: C.navyMuted, fontFamily: 'JetBrains', width: 20 }}>{dim.val}/{dim.max}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </Page>

      {/* ═══ PAGE 4: AI Analysis ═══ */}
      <Page size="A4" style={s.page}>
        <PageFooter />

        <Text style={s.sectionTitle}>Interpretação da IA</Text>
        <Text style={s.sectionSub}>Análise automatizada do período · Modelo GMIS Intelligence v2</Text>

        <View style={s.aiBadge}>
          <Text style={{ fontSize: 10 }}>✦</Text>
          <Text style={s.aiBadgeText}>Gerado por GMIS AI</Text>
        </View>

        {analysis.map((section, i) => (
          <View key={i} style={s.analysisCard}>
            <Text style={s.analysisTitle}>{section.title}</Text>
            <Text style={s.analysisText}>{section.content}</Text>
          </View>
        ))}

        <View style={[s.goldLineSlim, { marginTop: 8 }]} />
        <Text style={{ fontSize: 7, color: C.navySubtle, textAlign: 'center', lineHeight: 1.5 }}>
          Este relatório foi gerado automaticamente pelo GMIS — GeoMineral Intelligence System.{'\n'}
          As análises da IA são baseadas em dados públicos e devem ser validadas por geólogos qualificados antes de decisões de investimento.
        </Text>
      </Page>
    </Document>
  )
}
