'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Map, List, Bell, Settings, Eye, ChevronDown, MessageSquare } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import clsx from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import type { MiningCompany } from '@/lib/mockCompanies'

interface NavItem {
  href: string
  icon: LucideIcon
  label: string
}

const NAV: NavItem[] = [
  { href: '/',              icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/map',           icon: Map,             label: 'Mapa' },
  { href: '/opportunities', icon: List,            label: 'Oportunidades' },
  { href: '/alerts',        icon: Bell,            label: 'Alertas' },
  { href: '/ai-chat',       icon: MessageSquare,   label: 'IA Chat' },
  { href: '/settings',      icon: Settings,        label: 'Config' },
]

interface SidebarProps {
  monitoredCompanies?: MiningCompany[]
}

export function Sidebar({ monitoredCompanies = [] }: SidebarProps) {
  const path = usePathname()
  const [showCompanies, setShowCompanies] = useState(true)

  return (
    <aside className={clsx(
      'hidden md:flex flex-shrink-0 flex-col h-full',
      'bg-navy-900/80 backdrop-blur-xl border-r border-navy-700/30',
      monitoredCompanies.length > 0 ? 'w-16 lg:w-64' : 'w-16 lg:w-56',
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-navy-700/30">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-500/20 to-gold-700/10
                        border border-gold-500/25 flex items-center justify-center text-sm flex-shrink-0
                        shadow-[0_0_12px_rgba(200,154,45,0.1)]">
          <span className="text-gold-400 font-display font-bold text-xs">G</span>
        </div>
        <div className="hidden lg:block">
          <span className="font-display text-sm font-medium text-ore-100 tracking-wide">
            GMIS
          </span>
          <p className="text-[9px] font-mono text-navy-400 tracking-wider -mt-0.5">
            Intelligence
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="py-4 px-2 space-y-1">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={clsx(
                'relative flex items-center gap-3 px-2.5 py-2.5 rounded-lg transition-all duration-200 group',
                active
                  ? 'text-gold-400'
                  : 'text-navy-400 hover:text-ore-200 hover:bg-navy-800/50'
              )}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-lg bg-gold-500/10 border border-gold-500/20"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <Icon
                size={17}
                className={clsx(
                  'flex-shrink-0 relative z-10 transition-colors duration-200',
                  active ? 'text-gold-400' : 'text-navy-400 group-hover:text-ore-200'
                )}
              />
              <span
                className={clsx(
                  'hidden lg:block text-[13px] font-medium relative z-10 transition-colors duration-200',
                  active ? 'text-gold-400' : 'text-navy-400 group-hover:text-ore-200'
                )}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </nav>

      {/* Monitored Companies Section */}
      {monitoredCompanies.length > 0 && (
        <div className="hidden lg:flex flex-col flex-1 overflow-hidden border-t border-navy-700/30">
          {/* Section header */}
          <button
            onClick={() => setShowCompanies(!showCompanies)}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-navy-800/30 transition-colors flex-shrink-0"
          >
            <div className="flex items-center gap-2">
              <Eye size={13} className="text-jade-500" />
              <span className="text-[10px] font-mono text-jade-500 uppercase tracking-wider font-medium">
                Monitoradas
              </span>
              <span className="text-[9px] font-mono text-navy-500 bg-navy-800/50 px-1.5 py-0.5 rounded">
                {monitoredCompanies.length}
              </span>
            </div>
            <ChevronDown
              size={12}
              className={clsx(
                'text-navy-500 transition-transform duration-200',
                !showCompanies && '-rotate-90',
              )}
            />
          </button>

          {/* Company list */}
          <AnimatePresence>
            {showCompanies && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-y-auto scrollbar-none flex-1"
              >
                <div className="px-2 pb-2 space-y-0.5">
                  {monitoredCompanies.map((company) => {
                    const isActive = path === `/companies/${company.id}`
                    return (
                      <Link
                        key={company.id}
                        href={`/companies/${company.id}`}
                        className={clsx(
                          'flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-200 group relative',
                          isActive
                            ? 'text-ore-100'
                            : 'text-navy-300 hover:text-ore-200 hover:bg-navy-800/30',
                        )}
                      >
                        {/* Active highlight */}
                        {isActive && (
                          <motion.div
                            layoutId="company-active"
                            className="absolute inset-0 rounded-lg bg-jade-500/8 border border-jade-500/15"
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          />
                        )}

                        {/* Company initial */}
                        <div className={clsx(
                          'w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 relative z-10 text-[10px] font-display font-bold border transition-all duration-200',
                          isActive
                            ? 'bg-jade-500/15 border-jade-500/25 text-jade-500'
                            : 'bg-navy-800/40 border-navy-700/30 text-navy-400 group-hover:text-ore-200 group-hover:border-navy-600/40',
                        )}>
                          {company.name.charAt(0)}
                        </div>

                        {/* Name */}
                        <span className={clsx(
                          'text-[12px] font-medium truncate flex-1 relative z-10 transition-colors duration-200',
                          isActive ? 'text-ore-100' : '',
                        )}>
                          {company.name.length > 16 ? company.name.slice(0, 16) + '…' : company.name}
                        </span>

                        {/* Relevance dot */}
                        <div className={clsx(
                          'w-1.5 h-1.5 rounded-full flex-shrink-0 relative z-10',
                          company.relevance >= 80 ? 'bg-gold-400' :
                          company.relevance >= 60 ? 'bg-jade-500' : 'bg-navy-500',
                        )} />
                      </Link>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Live indicator */}
      <div className="p-3 border-t border-navy-700/30 mt-auto">
        <div className="hidden lg:flex items-center gap-2.5 px-2.5 py-2">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-jade-500 live-pulse flex-shrink-0" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-jade-500 animate-ping opacity-30" />
          </div>
          <span className="text-[10px] font-mono text-navy-400 tracking-wider">
            Sistema ativo
          </span>
        </div>
        <div className="lg:hidden flex justify-center py-1">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-jade-500 live-pulse" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-jade-500 animate-ping opacity-30" />
          </div>
        </div>
      </div>
    </aside>
  )
}
