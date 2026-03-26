'use client'

import { useState } from 'react'
import { Save, Trash2, UserPlus, Check } from 'lucide-react'
import clsx from 'clsx'
import { MINERAL_CONFIG } from '@/types'
import { SectionHeader } from '@/components/ui/primitives'
import {
  AnimatedPage,
  motion,
  staggerContainer,
  staggerItem,
  slideUp,
} from '@/components/ui/motion'

/* ─── Types ─── */

interface WeightConfig {
  grade: number
  resource: number
  regulatory: number
  infrastructure: number
  projectStage: number
}

interface RecipientForm {
  name: string
  email: string
  whatsapp: string
  min_score: number
  channels: ('email' | 'whatsapp')[]
  minerals_filter: string[]
}

/* ─── Constants ─── */

const WEIGHT_META = [
  {
    key: 'grade' as const,
    label: 'Teor Mineral',
    icon: '\u2697\uFE0F',
    color: '#C89A2D',
    desc: 'Au, Cu, Fe, Li conforme thresholds econômicos por mineral',
  },
  {
    key: 'regulatory' as const,
    label: 'Status ANM',
    icon: '\u{1F3DB}\uFE0F',
    color: '#1D8080',
    desc: 'Área livre, pesquisa ativa, concessão de lavra, caducidade',
  },
  {
    key: 'resource' as const,
    label: 'Recurso Total',
    icon: '\u26F0\uFE0F',
    color: '#7B5DBF',
    desc: 'Tonelagem x confiança geológica (Medido > Indicado > Inferido)',
  },
  {
    key: 'infrastructure' as const,
    label: 'Infraestrutura',
    icon: '\u{1F6E3}\uFE0F',
    color: '#A04228',
    desc: 'Distância de rodovias federais, ferrovias e portos',
  },
  {
    key: 'projectStage' as const,
    label: 'Fase do Projeto',
    icon: '\u{1F4D0}',
    color: '#1F804A',
    desc: 'Exploração > PEA > Pré-Viabilidade > Estudo de Viabilidade',
  },
]

const DEFAULT_RECIPIENT: RecipientForm = {
  name: '',
  email: '',
  whatsapp: '',
  min_score: 60,
  channels: ['email'],
  minerals_filter: [],
}

/* ─── Component ─── */

export default function SettingsPage() {
  // Weights
  const [weights, setWeights] = useState<WeightConfig>({
    grade: 35, resource: 20, regulatory: 25, infrastructure: 10, projectStage: 10,
  })
  const [saved, setSaved] = useState(false)

  const total = Object.values(weights).reduce((a, b) => a + b, 0)
  const isValid = total === 100

  const handleSaveWeights = async () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  // Recipients
  const [recipients, setRecipients] = useState<RecipientForm[]>([
    {
      name: 'Admin GMIS',
      email: 'admin@holding.com.br',
      whatsapp: '+5511999999999',
      min_score: 60,
      channels: ['email', 'whatsapp'],
      minerals_filter: [],
    },
    {
      name: 'Geólogo Sênior',
      email: 'geologo@holding.com.br',
      whatsapp: '',
      min_score: 70,
      channels: ['email'],
      minerals_filter: ['Au', 'Cu'],
    },
  ])

  const updateRecipient = (i: number, field: string, value: string | number | string[]) =>
    setRecipients((r) =>
      r.map((rec, j) => (j === i ? { ...rec, [field]: value } : rec)),
    )

  const removeRecipient = (i: number) =>
    setRecipients((r) => r.filter((_, j) => j !== i))

  const toggleChannel = (i: number, ch: 'email' | 'whatsapp') =>
    setRecipients((r) =>
      r.map((rec, j) => {
        if (j !== i) return rec
        const has = rec.channels.includes(ch)
        return { ...rec, channels: has ? rec.channels.filter((c) => c !== ch) : [...rec.channels, ch] }
      }),
    )

  const toggleMineralFilter = (i: number, mineral: string) =>
    setRecipients((r) =>
      r.map((rec, j) => {
        if (j !== i) return rec
        const has = rec.minerals_filter.includes(mineral)
        return {
          ...rec,
          minerals_filter: has
            ? rec.minerals_filter.filter((m) => m !== mineral)
            : [...rec.minerals_filter, mineral],
        }
      }),
    )

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      <AnimatedPage>
        {/* Header */}
        <motion.div variants={slideUp}>
          <p className="font-mono text-[10px] tracking-[3px] uppercase text-gold-500 mb-1.5">
            Parâmetros
          </p>
          <h1 className="font-display text-3xl text-ore-100 font-medium">
            Configurações
          </h1>
        </motion.div>

        {/* Accent line */}
        <motion.div variants={slideUp} className="accent-line" />

        {/* Panel 1 — Weights */}
        <motion.div variants={slideUp}>
          <SectionHeader title="Pesos do Score" subtitle="Ajuste as dimensoes do score composto" />
          <div className="glass rounded-xl p-6 space-y-6">
            {/* Validation indicator */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ore-200">Pesos do Score Composto</h3>
                <p className="text-xs text-navy-400 mt-0.5">Devem somar exatamente 100</p>
              </div>
              <div
                className={clsx(
                  'font-mono text-sm font-bold px-3 py-1 rounded-lg border tabular-nums transition-all duration-300',
                  isValid
                    ? 'text-jade-500 border-jade-500/25 bg-jade-500/10 shadow-[0_0_12px_rgba(34,197,94,0.1)]'
                    : 'text-red-400 border-red-500/25 bg-red-500/10',
                )}
              >
                {total}/100
              </div>
            </div>

            {/* Sliders */}
            {WEIGHT_META.map(({ key, label, icon, color, desc }) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{icon}</span>
                    <span className="text-sm font-medium text-ore-200">{label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={weights[key]}
                      onChange={(e) => setWeights((w) => ({ ...w, [key]: Number(e.target.value) }))}
                      className="w-14 text-center bg-navy-700/50 border border-navy-600/50 text-ore-100 text-sm rounded-lg px-2 py-1 font-mono tabular-nums focus:outline-none focus:border-gold-500/40 transition-colors"
                    />
                    <span className="text-xs text-navy-500">%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-navy-700/40 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    animate={{ width: `${weights[key]}%` }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <p className="text-[11px] text-navy-500">{desc}</p>
              </div>
            ))}

            {/* Save button */}
            <motion.button
              whileHover={isValid ? { scale: 1.01 } : undefined}
              whileTap={isValid ? { scale: 0.98 } : undefined}
              onClick={handleSaveWeights}
              disabled={!isValid}
              className={clsx(
                'w-full flex items-center justify-center gap-2 py-2.5 rounded-lg',
                'text-sm font-medium transition-all duration-300',
                isValid
                  ? 'bg-gold-500/15 hover:bg-gold-500/25 text-gold-400 border border-gold-500/25 hover:shadow-[0_0_20px_rgba(200,154,45,0.1)]'
                  : 'bg-navy-700/30 text-navy-500 border border-navy-600/30 cursor-not-allowed',
              )}
            >
              {saved ? <Check size={14} /> : <Save size={14} />}
              {saved ? 'Configuração salva' : 'Salvar Pesos'}
            </motion.button>
          </div>
        </motion.div>

        {/* Panel 2 — Recipients */}
        <motion.div variants={slideUp}>
          <SectionHeader
            title="Destinatários de Alertas"
            subtitle="Gerencie quem recebe notificações"
            action={
              <button
                onClick={() => setRecipients((r) => [...r, { ...DEFAULT_RECIPIENT }])}
                className="flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-300 transition-colors group"
              >
                <UserPlus size={13} className="group-hover:scale-110 transition-transform" />
                Adicionar
              </button>
            }
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {recipients.map((r, i) => (
              <motion.div
                key={i}
                variants={staggerItem}
                className="glass rounded-xl p-4 space-y-4"
              >
                {/* Name + remove */}
                <div className="flex items-center justify-between">
                  <input
                    value={r.name}
                    onChange={(e) => updateRecipient(i, 'name', e.target.value)}
                    placeholder="Nome do destinatário"
                    className="bg-transparent text-sm font-semibold text-ore-200 focus:outline-none placeholder:text-navy-600 w-full"
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeRecipient(i)}
                    className="text-navy-500 hover:text-red-400 transition-colors ml-2"
                  >
                    <Trash2 size={13} />
                  </motion.button>
                </div>

                {/* Email + WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-navy-500 uppercase tracking-wider">
                      Email
                    </label>
                    <input
                      type="email"
                      value={r.email}
                      onChange={(e) => updateRecipient(i, 'email', e.target.value)}
                      placeholder="email@holding.com"
                      className="mt-1 w-full bg-navy-800/50 border border-navy-600/40 text-ore-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-gold-500/40 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-navy-500 uppercase tracking-wider">
                      WhatsApp
                    </label>
                    <input
                      value={r.whatsapp}
                      onChange={(e) => updateRecipient(i, 'whatsapp', e.target.value)}
                      placeholder="+5511..."
                      className="mt-1 w-full bg-navy-800/50 border border-navy-600/40 text-ore-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-gold-500/40 transition-colors"
                    />
                  </div>
                </div>

                {/* Score + channels */}
                <div className="flex items-center gap-6">
                  <div className="flex-1">
                    <label className="text-[10px] font-mono text-navy-500 uppercase tracking-wider">
                      Score mínimo:{' '}
                      <span className="text-gold-400 font-medium">{r.min_score}</span>
                    </label>
                    <input
                      type="range"
                      min={40}
                      max={95}
                      step={5}
                      value={r.min_score}
                      onChange={(e) => updateRecipient(i, 'min_score', Number(e.target.value))}
                      className="mt-1.5 w-full"
                      style={{
                        background: `linear-gradient(to right, #C89A2D ${((r.min_score - 40) / 55) * 100}%, #1A1E27 ${((r.min_score - 40) / 55) * 100}%)`,
                      }}
                    />
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {(['email', 'whatsapp'] as const).map((ch) => (
                      <button
                        key={ch}
                        onClick={() => toggleChannel(i, ch)}
                        className={clsx(
                          'text-[10px] font-mono px-2 py-1 rounded border transition-all duration-200 uppercase tracking-wide btn-press',
                          r.channels.includes(ch)
                            ? 'bg-gold-500/15 text-gold-400 border-gold-500/25 shadow-[0_0_8px_rgba(200,154,45,0.08)]'
                            : 'text-navy-500 border-navy-600/40 hover:border-navy-500',
                        )}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mineral filter */}
                <div>
                  <label className="text-[10px] font-mono text-navy-500 uppercase tracking-wider block mb-2">
                    Minerais (vazio = todos)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.keys(MINERAL_CONFIG).map((m) => (
                      <button
                        key={m}
                        onClick={() => toggleMineralFilter(i, m)}
                        className={clsx(
                          'text-[10px] font-mono px-2 py-0.5 rounded border transition-all duration-200 btn-press',
                          r.minerals_filter.includes(m)
                            ? 'border-current'
                            : 'text-navy-500 border-navy-700/50 hover:border-navy-600',
                        )}
                        style={
                          r.minerals_filter.includes(m)
                            ? {
                                background: `${MINERAL_CONFIG[m].color}14`,
                                borderColor: `${MINERAL_CONFIG[m].color}40`,
                                color: MINERAL_CONFIG[m].color,
                              }
                            : undefined
                        }
                      >
                        {MINERAL_CONFIG[m].icon} {m}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </AnimatedPage>
    </div>
  )
}
