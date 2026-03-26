'use client'

import { useState } from 'react'
import { FileText, Download, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import type { Opportunity } from '@/types'

interface ReportCardProps {
  opportunities: Opportunity[]
}

export function ReportCard({ opportunities }: ReportCardProps) {
  const [period, setPeriod] = useState<7 | 30>(7)
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const { generateReport, downloadBlob } = await import('@/lib/pdf/generateReport')
      const blob = await generateReport(opportunities, period)
      const date = new Date().toISOString().slice(0, 10)
      downloadBlob(blob, `GMIS_Relatorio_${period}d_${date}.pdf`)
    } catch (err) {
      console.error('Erro ao gerar relatório:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)] relative overflow-hidden"
    >
      {/* Gold accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-50"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(200,154,45,0.5), transparent)' }}
      />

      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center flex-shrink-0">
          <FileText size={18} className="text-gold-400" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-base text-ore-100 font-medium mb-0.5">
            Relatório de Inteligência
          </h3>
          <p className="text-[11px] text-navy-400 mb-3">
            PDF com gráficos, rankings e análise da IA
          </p>

          {/* Period selector */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[9px] font-mono text-navy-500 uppercase tracking-wider">
              Período:
            </span>
            <div className="flex bg-navy-800/50 rounded-lg p-0.5 border border-navy-700/30">
              {([7, 30] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={clsx(
                    'text-[11px] font-medium px-3 py-1 rounded-md transition-all duration-200',
                    period === p
                      ? 'bg-gold-500/15 text-gold-400 shadow-sm'
                      : 'text-navy-400 hover:text-navy-200',
                  )}
                >
                  {p} dias
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerate}
            disabled={loading || opportunities.length === 0}
            className={clsx(
              'w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-300',
              'bg-gold-500/15 hover:bg-gold-500/25 text-gold-400 border border-gold-500/25',
              'hover:shadow-[0_0_20px_rgba(200,154,45,0.1)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            )}
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Gerando relatório...
              </>
            ) : (
              <>
                <Download size={14} />
                Gerar PDF
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
