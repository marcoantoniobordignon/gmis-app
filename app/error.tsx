'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error)
  }, [error])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center h-full py-32 px-6 text-center"
    >
      <p className="font-mono text-[10px] tracking-[3px] uppercase text-red-500 mb-4">
        Erro do sistema
      </p>
      <h2 className="font-display text-2xl text-ore-100 font-medium mb-2">
        Algo deu errado
      </h2>
      <p className="text-sm text-navy-400 mb-8 max-w-xs">
        Não foi possível carregar os dados. Verifique se os serviços M4 e M5 estão ativos.
      </p>
      <div className="flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={reset}
          className="px-4 py-2 bg-gold-500/15 hover:bg-gold-500/25 text-gold-400 border border-gold-500/25 rounded-lg text-sm font-medium transition-all hover:shadow-[0_0_20px_rgba(200,154,45,0.1)]"
        >
          Tentar novamente
        </motion.button>
        <Link href="/" className="text-sm text-navy-400 hover:text-ore-200 transition-colors">
          Voltar ao inicio
        </Link>
      </div>
    </motion.div>
  )
}
