import type { Opportunity } from '@/types'

interface AnalysisStats {
  total: number
  exceptional: number
  high: number
  moderate: number
  low: number
  blocked: number
  avgScore: number
  topMineral: string
  topState: string
  topProject: string
  topScore: number
}

function computeAnalysisStats(opportunities: Opportunity[]): AnalysisStats {
  const byTier = opportunities.reduce((acc, o) => {
    acc[o.score_tier] = (acc[o.score_tier] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const minerals = opportunities.flatMap((o) => o.minerals)
    .reduce((acc, m) => { acc[m] = (acc[m] ?? 0) + 1; return acc }, {} as Record<string, number>)

  const states = opportunities
    .filter((o) => o.state_province)
    .reduce((acc, o) => { acc[o.state_province!] = (acc[o.state_province!] ?? 0) + 1; return acc }, {} as Record<string, number>)

  const topOpp = [...opportunities].sort((a, b) => b.score_total - a.score_total)[0]

  const topMineral = Object.entries(minerals).sort(([, a], [, b]) => b - a)[0]?.[0] ?? 'Au'
  const topState = Object.entries(states).sort(([, a], [, b]) => b - a)[0]?.[0] ?? 'Pará'

  return {
    total: opportunities.length,
    exceptional: byTier['EXCEPTIONAL'] ?? 0,
    high: byTier['HIGH'] ?? 0,
    moderate: byTier['MODERATE'] ?? 0,
    low: byTier['LOW'] ?? 0,
    blocked: opportunities.filter((o) => o.is_blocked).length,
    avgScore: opportunities.length
      ? Math.round(opportunities.reduce((s, o) => s + o.score_total, 0) / opportunities.length)
      : 0,
    topMineral,
    topState,
    topProject: topOpp?.project_name ?? '',
    topScore: topOpp?.score_total ?? 0,
  }
}

export interface AnalysisSection {
  title: string
  content: string
}

export function generateMockAnalysis(opportunities: Opportunity[], period: 7 | 30): AnalysisSection[] {
  const s = computeAnalysisStats(opportunities)
  const periodLabel = period === 7 ? 'última semana' : 'últimos 30 dias'

  return [
    {
      title: 'Sumário Executivo',
      content: `No período analisado (${periodLabel}), o sistema GMIS indexou ${s.total} oportunidades minerais no território brasileiro, com score médio composto de ${s.avgScore}/100. Identificamos ${s.exceptional} oportunidades excepcionais e ${s.high} de alto potencial, representando ${s.total > 0 ? Math.round(((s.exceptional + s.high) / s.total) * 100) : 0}% do portfólio ativo. O cenário indica uma janela favorável para aquisições estratégicas, especialmente em projetos de ${s.topMineral} na região de ${s.topState}.`,
    },
    {
      title: 'Destaques do Período',
      content: `O projeto "${s.topProject}" lidera o ranking com score ${s.topScore}/100, consolidando-se como a principal oportunidade identificada. A concentração de ${s.exceptional + s.high} projetos nos tiers Excepcional e Alto sugere maturidade da base de dados e eficácia dos filtros de qualidade aplicados. ${s.blocked > 0 ? `Foram identificadas ${s.blocked} área(s) bloqueada(s) por restrições regulatórias (Terra Indígena, Quilombola ou Unidade de Conservação), demonstrando a importância da verificação automática de compliance.` : 'Nenhuma área bloqueada foi identificada no período.'}`,
    },
    {
      title: 'Análise Regional',
      content: `A região de ${s.topState} mantém-se como o principal polo de oportunidades, beneficiada por províncias minerais consolidadas como Carajás e o Quadrilátero Ferrífero. A infraestrutura logística (ferrovias, portos e rodovias federais) continua sendo o principal diferencial competitivo dessas regiões. Recomenda-se atenção especial a projetos com score de infraestrutura acima de 7/10, pois o custo logístico é frequentemente o fator decisivo na viabilidade econômica.`,
    },
    {
      title: 'Perspectiva de Mercado',
      content: `O mercado global de mineração apresenta tendência positiva para metais críticos (Li, Ni, Nb) impulsionada pela transição energética e pela demanda de veículos elétricos. O ouro mantém-se como commodity de referência, porém projetos de lítio e nióbio tendem a apresentar múltiplos de valorização superiores no médio prazo. O Brasil, detentor de 90% das reservas mundiais de nióbio, posiciona-se estrategicamente neste cenário.`,
    },
    {
      title: 'Recomendações',
      content: `1. Priorizar due diligence nos ${s.exceptional} projetos excepcionais identificados, com foco em validação de teor mineral e status regulatório junto à ANM.\n2. Monitorar ativamente projetos com score entre 60-84 (tiers Alto e Moderado), pois atualizações de dados frequentemente elevam seus scores.\n3. Expandir a cobertura de monitoramento para províncias minerais emergentes no Tocantins e Bahia, onde a competição por ativos ainda é menor.\n4. Agendar visitas técnicas aos três projetos com maior score para validação in loco dos dados de exploração.`,
    },
  ]
}
