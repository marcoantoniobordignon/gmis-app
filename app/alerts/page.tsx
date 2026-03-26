'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Send, CheckCircle2, Clock, XCircle, MinusCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import clsx from 'clsx'
import { fetchDeliveries, triggerDigest } from '@/lib/api'
import type { AlertDelivery } from '@/types'
import { StatCard, SectionHeader, Skeleton, EmptyState } from '@/components/ui/primitives'
import {
  AnimatedPage,
  motion,
  staggerContainer,
  staggerItem,
  staggerContainerFast,
  slideUp,
} from '@/components/ui/motion'

const STATUS_CONFIG = {
  sent:       { color: '#22C55E', label: 'enviado',   icon: CheckCircle2 },
  pending:    { color: '#F59E0B', label: 'pendente',  icon: Clock },
  failed:     { color: '#EF4444', label: 'falhou',    icon: XCircle },
  suppressed: { color: '#6B7280', label: 'suprimido', icon: MinusCircle },
} as const

const CHANNEL_CONFIG = {
  email:    { label: 'Email',    color: '#3B82F6', icon: '\u2709' },
  whatsapp: { label: 'WhatsApp', color: '#22C55E', icon: '\u{1F4AC}' },
} as const

function DeliveryRow({ d, index }: { d: AlertDelivery; index: number }) {
  const status = STATUS_CONFIG[d.status]
  const channel = CHANNEL_CONFIG[d.channel]
  const StatusIcon = status.icon
  const timeStr = d.sent_at
    ? formatDistanceToNow(new Date(d.sent_at), { addSuffix: true, locale: ptBR })
    : formatDistanceToNow(new Date(d.created_at), { addSuffix: true, locale: ptBR })

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: [0.16, 1, 0.3, 1] }}
      className={clsx(
        'flex items-center gap-4 py-3 border-b border-navy-700/20 last:border-0',
        'hover:bg-navy-800/30 rounded-lg px-2 -mx-2 transition-colors duration-200',
        d.status === 'failed' && 'opacity-60',
      )}
    >
      {/* Channel icon */}
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
        style={{ background: `${channel.color}14`, color: channel.color }}
      >
        {channel.icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ore-200 truncate">
          {d.recipient_name} — {d.email ?? d.whatsapp_number}
        </p>
        <p className="font-mono text-xs text-navy-400 mt-0.5">
          {d.event_type.replace(/_/g, ' ')} &middot; filing #{d.filing_id}
        </p>
      </div>

      {/* Status */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <StatusIcon size={15} style={{ color: status.color }} />
        <span className="font-mono text-xs" style={{ color: status.color }}>
          {status.label}
        </span>
      </div>

      {/* Time */}
      <div className="font-mono text-xs text-navy-500 flex-shrink-0 w-20 text-right">
        {timeStr}
      </div>
    </motion.div>
  )
}

export default function AlertsPage() {
  const [sending, setSending] = useState(false)

  const { data, isLoading, mutate } = useSWR(
    'deliveries',
    () => fetchDeliveries(200),
    { refreshInterval: 30_000 },
  )

  const deliveries = data?.deliveries ?? []

  const handleDigest = async () => {
    setSending(true)
    try {
      await triggerDigest()
      await new Promise((r) => setTimeout(r, 1500))
      await mutate()
    } finally {
      setSending(false)
    }
  }

  const sentCount = deliveries.filter((d) => d.status === 'sent').length
  const failedCount = deliveries.filter((d) => d.status === 'failed').length
  const uniqueRecipients = new Set(deliveries.map((d) => d.recipient_name)).size

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <AnimatedPage>
        {/* Header */}
        <motion.div variants={slideUp} className="flex items-end justify-between mb-6">
          <div>
            <p className="font-mono text-[10px] tracking-[3px] uppercase text-gold-500 mb-1.5">
              Notificações
            </p>
            <h1 className="font-display text-3xl text-ore-100 font-medium">Alertas</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDigest}
            disabled={sending}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              'bg-gold-500/15 hover:bg-gold-500/25 text-gold-400',
              'border border-gold-500/25 hover:border-gold-500/35',
              'hover:shadow-[0_0_20px_rgba(200,154,45,0.1)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            )}
          >
            <Send size={14} className={sending ? 'animate-pulse' : ''} />
            {sending ? 'Enviando...' : 'Digest Manual'}
          </motion.button>
        </motion.div>

        {/* Accent line */}
        <motion.div variants={slideUp} className="accent-line mb-6" />

        {/* Stats row */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-3 gap-4 mb-6"
        >
          <motion.div variants={staggerItem}>
            <StatCard label="Total Enviados" value={sentCount} color="#22C55E" />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatCard label="Falhas" value={failedCount} color="#EF4444" />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatCard label="Destinatários" value={uniqueRecipients} color="#C89A2D" />
          </motion.div>
        </motion.div>

        {/* Delivery log */}
        <motion.div variants={slideUp}>
          <SectionHeader
            title="Histórico de Entregas"
            subtitle="Últimas 200 notificações · atualiza a cada 30s"
          />
        </motion.div>

        <motion.div variants={slideUp} className="glass rounded-xl p-4">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded" />
              ))}
            </div>
          ) : deliveries.length === 0 ? (
            <EmptyState
              icon="&#x1F515;"
              title="Nenhum alerta enviado"
              description="Os alertas aparecerão aqui quando novas oportunidades forem detectadas."

            />
          ) : (
            <div>
              {deliveries.map((d, i) => (
                <DeliveryRow key={d.id} d={d} index={i} />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatedPage>
    </div>
  )
}
