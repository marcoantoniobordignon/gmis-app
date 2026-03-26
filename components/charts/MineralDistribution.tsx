'use client'

import { MINERAL_CONFIG } from '@/types'
import { motion } from 'framer-motion'

const MINERAL_TOOLTIPS: Record<string, string> = {
  Au: 'Ouro — commodity mais buscada. Teor econômico: acima de 1.0 g/t (subterrâneo) ou 0.5 g/t (a céu aberto). Projetos no Brasil concentrados em GO, PA e MG.',
  Cu: 'Cobre — metal essencial para eletrificação e energia renovável. Teor econômico: acima de 0.4% Cu. Depósitos brasileiros tipo IOCG na província de Carajás.',
  Fe: 'Ferro — principal commodity de volume. Teor econômico: acima de 58% Fe. Brasil é o 2º maior produtor mundial, concentrado no Quadrilátero Ferrífero (MG) e Carajás (PA).',
  Li: 'Lítio — metal crítico para baterias de veículos elétricos. Teor econômico: acima de 1.0% Li2O. Depósitos brasileiros em pegmatitos no Vale do Jequitinhonha (MG).',
  Ni: 'Níquel — essencial para aços inoxidáveis e baterias. Teor econômico: acima de 1.0% Ni (sulfeto) ou 0.8% Ni (laterita). Depósitos lateríticos em GO e PA.',
  Mn: 'Manganês — usado em aços especiais e baterias. Teor econômico: acima de 30% Mn. Depósitos no Brasil em Carajás (PA) e Urucum (MS).',
  Nb: 'Nióbio — Brasil detém 90% das reservas mundiais. Usado em superligas e aços de alta resistência. Principais depósitos em Araxá (MG) e Catalão (GO).',
}

interface MineralEntry {
  mineral: string
  count: number
}

interface MineralDistributionProps {
  minerals: MineralEntry[]
}

export function MineralDistribution({ minerals }: MineralDistributionProps) {
  const maxCount = Math.max(...minerals.map((m) => m.count), 1)

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-base text-ore-100 font-medium">
          Minerais em Destaque
        </h3>
        <div className="relative">
          <div className="w-5 h-5 rounded-full flex items-center justify-center cursor-help text-navy-500 hover:text-navy-300 hover:bg-navy-700/40 transition-all peer">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
          </div>
          <div className="absolute right-0 top-7 z-50 w-64 p-3 rounded-lg glass-strong shadow-2xl text-[11px] text-navy-200 leading-relaxed opacity-0 invisible peer-hover:opacity-100 peer-hover:visible transition-all duration-300 pointer-events-none transform peer-hover:translate-y-0 translate-y-1">
            Quantidade de oportunidades indexadas por tipo de mineral. A barra representa a proporção relativa ao mineral mais frequente. Passe o mouse sobre cada mineral para ver detalhes.
          </div>
        </div>
      </div>
      <div className="space-y-3">
        {minerals.map(({ mineral, count }, i) => {
          const cfg = MINERAL_CONFIG[mineral] ?? { icon: '\u{1F48E}', color: '#6B7280', label: mineral }
          const pct = (count / maxCount) * 100

          const tip = MINERAL_TOOLTIPS[mineral]

          return (
            <div key={mineral} className="flex items-center gap-3 group/row relative">
              <div className="w-20 flex items-center gap-1.5 flex-shrink-0">
                <span className="text-sm">{cfg.icon}</span>
                <span className="font-mono text-[11px] text-ore-300">{cfg.label}</span>
              </div>
              <div className="flex-1 h-2 bg-navy-700/40 rounded-full overflow-hidden cursor-help peer">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: cfg.color, boxShadow: `0 0 6px ${cfg.color}30` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <span className="w-8 text-right font-mono text-[11px] text-navy-300 tabular-nums">
                {count}
              </span>
              {tip && (
                <div className="absolute left-24 -top-12 z-50 w-64 p-2.5 rounded-lg glass-strong shadow-2xl text-[11px] text-navy-200 leading-relaxed opacity-0 invisible group-hover/row:opacity-100 group-hover/row:visible transition-all duration-300 pointer-events-none transform group-hover/row:translate-y-0 translate-y-1">
                  {tip}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
