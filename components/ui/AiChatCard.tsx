'use client'

import Link from 'next/link'
import { MessageSquare } from 'lucide-react'
import { motion } from 'framer-motion'

export function AiChatCard() {
  return (
    <Link href="/ai-chat">
      <motion.div
        whileHover={{ y: -2, transition: { duration: 0.2 } }}
        className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)] relative overflow-hidden cursor-pointer h-full"
      >
        {/* Purple accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-50"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)' }}
        />

        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
            <MessageSquare size={18} className="text-purple-400" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-base text-ore-100 font-medium mb-0.5">
              IA Mineração
            </h3>
            <p className="text-[11px] text-navy-400 mb-3">
              Chat com IA treinada em contexto de mineração e suas empresas
            </p>

            {/* Status */}
            <div className="flex items-center gap-2 mb-3">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-purple-400 animate-ping opacity-30" />
              </div>
              <span className="text-[9px] font-mono text-purple-400/70 uppercase tracking-wider">
                Modelo ativo
              </span>
            </div>

            {/* CTA button */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-300
                bg-purple-500/15 hover:bg-purple-500/25 text-purple-400 border border-purple-500/25
                hover:shadow-[0_0_20px_rgba(139,92,246,0.1)]"
            >
              <MessageSquare size={14} />
              Iniciar Chat
            </motion.div>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
