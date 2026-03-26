'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'

interface ScoreDistributionData {
  name: string
  value: number
  color: string
}

interface ScoreDistributionProps {
  data: ScoreDistributionData[]
}

export function ScoreDistribution({ data }: ScoreDistributionProps) {
  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
    >
      <h3 className="font-display text-base text-ore-100 font-medium mb-4">
        Distribuição de Scores
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="name"
            tick={{ fill: '#988E7F', fontSize: 11, fontFamily: 'var(--font-body)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: 'rgba(18, 21, 28, 0.95)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(37, 42, 54, 0.5)',
              borderRadius: '10px',
              color: '#F0ECE6',
              fontSize: 12,
              fontFamily: 'var(--font-body)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)',
            }}
            cursor={{ fill: 'rgba(255,255,255,0.02)' }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} animationDuration={1200} animationEasing="ease-out">
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
