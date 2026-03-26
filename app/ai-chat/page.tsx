'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import clsx from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { AnimatedPage, slideUp } from '@/components/ui/motion'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const MOCK_RESPONSES: Record<string, string> = {
  default:
    'Entendido. Posso ajudar com análises de mercado mineral, avaliação de empresas mineradoras, regulamentações da ANM, tendências de commodities e muito mais. Qual área gostaria de explorar?',
  vale:
    'A Vale S.A. é a maior produtora de minério de ferro do mundo, com operações concentradas no Quadrilátero Ferrífero (MG) e Carajás (PA). No último trimestre, a produção atingiu 89,4 Mt de finos de minério de ferro, com custo C1 de US$ 21,4/t. A empresa também é relevante em níquel (operações no Canadá e Indonésia) e cobre. O score de relevância no GMIS é 95/100, refletindo sua posição dominante no mercado brasileiro.',
  lithium:
    'O mercado de lítio no Brasil está em forte expansão. A Sigma Lithium (SGML) no Vale do Jequitinhonha (MG) é a principal produtora, com reservas de 85,5 Mt @ 1,38% Li₂O. A AMG Brasil opera no mesmo cinturão pegmatítico. O preço do espodumênio (6% Li₂O) está em ~US$ 1.200/t CIF China, com projeção de demanda crescente para baterias EV. O GMIS monitora 3 projetos de lítio com score acima de 75.',
  iron:
    'O minério de ferro (Fe) representa 73% das oportunidades indexadas no GMIS. O preço spot (62% Fe, CFR Qingdao) está em US$ 108/t. Principais regiões: Quadrilátero Ferrífero (MG) com teores de 45-67% Fe, Serra dos Carajás (PA) com teores superiores a 65% Fe. A demanda chinesa continua sendo o principal driver, com produção de aço em 1,05 Bt/ano. Recomendamos atenção aos projetos com score acima de 80 na região Norte.',
  anm:
    'A Agência Nacional de Mineração (ANM) é o órgão regulador do setor mineral brasileiro. No GMIS, avaliamos o status regulatório de cada área: Área Livre (25 pts) — melhor cenário para aquisição. Requerimento de Pesquisa (18 pts) — processo em andamento. Concessão de Lavra ativa (2 pts) — já operacional. Terras indígenas e quilombolas recebem 0 pts e são marcadas como bloqueadoras. Atualmente, 34% das oportunidades têm status de Área Livre.',
  score:
    'O score composto do GMIS (0-100) é calculado com 5 dimensões ponderadas: Teor Mineral (35%) — concentração do mineral principal vs benchmarks da indústria. Recurso Total (20%) — tonelagem e confiança geológica (Medido > Indicado > Inferido). Regulatório ANM (25%) — status da área no SIGMINE. Infraestrutura (10%) — proximidade de rodovias, ferrovias, portos e rede elétrica. Fase do Projeto (10%) — de exploração inicial a produção. Scores acima de 85 são classificados como "Excepcionais".',
  gold:
    'O ouro (Au) é o segundo mineral mais representado no GMIS, com 18% das oportunidades. Preço spot: US$ 2.340/oz. Principais regiões produtoras: Tapajós (PA), Alta Floresta (MT) e Quadrilátero Ferrífero (MG). Teores de referência: >2 g/t Au é considerado de alto grau para operações a céu aberto. A Kinross (Paracatu-MG) e a Equinox Gold (Aurizona-MA) são as maiores operações ativas. O GMIS identificou 4 projetos com score excepcional em Au.',
}

function getMockResponse(input: string): string {
  const lower = input.toLowerCase()
  if (lower.includes('vale')) return MOCK_RESPONSES.vale
  if (lower.includes('lít') || lower.includes('lithium') || lower.includes('litio'))
    return MOCK_RESPONSES.lithium
  if (lower.includes('ferro') || lower.includes('iron') || lower.includes(' fe '))
    return MOCK_RESPONSES.iron
  if (lower.includes('anm') || lower.includes('regulat') || lower.includes('sigmine'))
    return MOCK_RESPONSES.anm
  if (lower.includes('score') || lower.includes('pontu') || lower.includes('cálculo'))
    return MOCK_RESPONSES.score
  if (lower.includes('ouro') || lower.includes('gold') || lower.includes(' au '))
    return MOCK_RESPONSES.gold
  return MOCK_RESPONSES.default
}

const SUGGESTIONS = [
  'Qual a situação da Vale no mercado?',
  'Como funciona o score do GMIS?',
  'Análise do mercado de lítio no Brasil',
  'Status regulatório ANM das oportunidades',
]

export default function AiChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = (text: string) => {
    if (!text.trim()) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    // Simulate AI response delay
    setTimeout(() => {
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: getMockResponse(text),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
      setIsTyping(false)
    }, 1200 + Math.random() * 800)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <AnimatedPage className="flex-shrink-0">
        <motion.div variants={slideUp} className="border-b border-navy-700/30 px-6 py-4">
          <div className="flex items-center gap-4 max-w-4xl mx-auto">
            <Link
              href="/"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-navy-400 hover:text-ore-200 hover:bg-navy-800/50 transition-all"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Sparkles size={18} className="text-purple-400" />
            </div>
            <div>
              <h1 className="font-display text-lg text-ore-100 font-medium">IA Mineração</h1>
              <p className="text-[10px] font-mono text-purple-400/70 tracking-wider uppercase">
                Assistente treinado em contexto mineral
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-purple-400 animate-ping opacity-30" />
              </div>
              <span className="text-[9px] font-mono text-navy-400 tracking-wider">Online</span>
            </div>
          </div>
        </motion.div>
      </AnimatedPage>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6">
                <Sparkles size={28} className="text-purple-400" />
              </div>
              <h2 className="font-display text-xl text-ore-100 font-medium mb-2">
                Assistente de Mineração
              </h2>
              <p className="text-sm text-navy-400 mb-8 max-w-md mx-auto">
                IA treinada para reflexão sobre empresas mineradoras, análise de mercado,
                regulamentações ANM e oportunidades do GMIS.
              </p>

              {/* Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                {SUGGESTIONS.map((s) => (
                  <motion.button
                    key={s}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(s)}
                    className="glass rounded-xl px-4 py-3 text-left text-sm text-navy-300 hover:text-ore-200 border border-navy-700/30 hover:border-purple-500/20 transition-all duration-200"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={clsx('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}
              >
                {/* Avatar */}
                <div
                  className={clsx(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border',
                    msg.role === 'assistant'
                      ? 'bg-purple-500/10 border-purple-500/20'
                      : 'bg-gold-500/10 border-gold-500/20',
                  )}
                >
                  {msg.role === 'assistant' ? (
                    <Bot size={14} className="text-purple-400" />
                  ) : (
                    <User size={14} className="text-gold-400" />
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={clsx(
                    'max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed',
                    msg.role === 'assistant'
                      ? 'glass text-ore-200'
                      : 'bg-gold-500/15 border border-gold-500/20 text-ore-100',
                  )}
                >
                  {msg.content}
                  <p
                    className={clsx(
                      'text-[9px] font-mono mt-2',
                      msg.role === 'assistant' ? 'text-navy-500' : 'text-gold-500/50',
                    )}
                  >
                    {msg.timestamp.toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <Bot size={14} className="text-purple-400" />
                </div>
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-purple-400/60 animate-bounce [animation-delay:0ms]" />
                  <div className="w-2 h-2 rounded-full bg-purple-400/60 animate-bounce [animation-delay:150ms]" />
                  <div className="w-2 h-2 rounded-full bg-purple-400/60 animate-bounce [animation-delay:300ms]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 border-t border-navy-700/30 px-6 py-4">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre mineração, empresas, regulamentações..."
            disabled={isTyping}
            className="flex-1 bg-navy-800/50 border border-navy-700/30 rounded-xl px-4 py-3 text-sm text-ore-100 placeholder-navy-500 focus:outline-none focus:border-purple-500/30 focus:ring-1 focus:ring-purple-500/20 transition-all disabled:opacity-50"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-400 hover:bg-purple-500/25 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Send size={16} />
          </motion.button>
        </form>
      </div>
    </div>
  )
}
