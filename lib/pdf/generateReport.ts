import type { Opportunity } from '@/types'

export async function generateReport(
  opportunities: Opportunity[],
  period: 7 | 30,
): Promise<Blob> {
  // Dynamic import to avoid loading @react-pdf/renderer until needed
  const { pdf } = await import('@react-pdf/renderer')
  const { ReportDocument } = await import('./ReportDocument')
  const React = await import('react')

  const doc = React.createElement(ReportDocument, { opportunities, period })
  // @ts-expect-error -- @react-pdf/renderer types expect DocumentProps but our wrapper is compatible
  const blob = await pdf(doc).toBlob()
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
