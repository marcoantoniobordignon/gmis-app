'use client'

import { MonitorProvider, useMonitor } from '@/lib/monitorContext'
import { Sidebar } from '@/components/ui/Sidebar'

function ShellInner({ children }: { children: React.ReactNode }) {
  const { monitored } = useMonitor()

  return (
    <div className="flex h-screen overflow-hidden relative z-10">
      <Sidebar monitoredCompanies={monitored} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

export function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <MonitorProvider>
      <ShellInner>{children}</ShellInner>
    </MonitorProvider>
  )
}
