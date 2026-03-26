'use client'

import { createContext, useContext, useState, useCallback } from 'react'
import type { MiningCompany } from '@/lib/mockCompanies'
import { MOCK_COMPANIES } from '@/lib/mockCompanies'

interface MonitorContextType {
  monitored: MiningCompany[]
  toggleMonitor: (company: MiningCompany) => void
}

const MonitorContext = createContext<MonitorContextType>({
  monitored: [],
  toggleMonitor: () => {},
})

export function MonitorProvider({ children }: { children: React.ReactNode }) {
  // Start with Vale and Sigma Lithium pre-monitored for demo purposes
  const [monitored, setMonitored] = useState<MiningCompany[]>(() =>
    MOCK_COMPANIES.filter((c) => [1, 4, 6].includes(c.id)),
  )

  const toggleMonitor = useCallback((company: MiningCompany) => {
    setMonitored((prev) => {
      const exists = prev.find((c) => c.id === company.id)
      if (exists) return prev.filter((c) => c.id !== company.id)
      return [...prev, company]
    })
  }, [])

  return (
    <MonitorContext.Provider value={{ monitored, toggleMonitor }}>
      {children}
    </MonitorContext.Provider>
  )
}

export function useMonitor() {
  return useContext(MonitorContext)
}
