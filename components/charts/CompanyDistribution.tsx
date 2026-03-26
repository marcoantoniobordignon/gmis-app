'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { motion } from 'framer-motion'

interface CompanyEntry {
  name: string
  value: number
  color: string
}

interface CompanyDistributionProps {
  data: CompanyEntry[]
}

const TOOLTIP_STYLE = {
  background: 'rgba(18, 21, 28, 0.95)',
  backdropFilter: 'blur(16px)',
  border: '1px solid rgba(37, 42, 54, 0.5)',
  borderRadius: '10px',
  color: '#F0ECE6',
  fontSize: 12,
  fontFamily: 'var(--font-body)',
  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)',
}

export function CompanyDistribution({ data }: CompanyDistributionProps) {
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
    >
      <h3 className="font-display text-base text-ore-100 font-medium mb-4">
        Empresas
      </h3>
      <div className="flex items-center gap-4">
        {/* Donut */}
        <div className="w-[160px] h-[160px] flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={72}
                paddingAngle={2}
                dataKey="value"
                animationDuration={1000}
                animationEasing="ease-out"
                stroke="none"
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(value, name) => [`${value} oportunidades`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-2 overflow-hidden">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: entry.color, boxShadow: `0 0 4px ${entry.color}40` }}
              />
              <span className="text-[11px] text-ore-300 flex-1 truncate">{entry.name}</span>
              <span className="font-mono text-[11px] text-navy-300 tabular-nums">{entry.value}</span>
              <span className="font-mono text-[9px] text-navy-500 tabular-nums w-8 text-right">
                {total > 0 ? Math.round((entry.value / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
