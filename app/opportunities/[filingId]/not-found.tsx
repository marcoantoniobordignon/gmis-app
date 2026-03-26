import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-32">
      <p className="font-display text-5xl font-semibold text-navy-700 mb-4">404</p>
      <h2 className="font-display text-xl text-ore-200 mb-2">
        Oportunidade não encontrada
      </h2>
      <p className="text-sm text-navy-400 mb-6">
        Este filing pode ter sido removido ou o ID é inválido.
      </p>
      <Link href="/opportunities" className="text-gold-500 hover:text-gold-400 text-sm">
        &larr; Voltar para oportunidades
      </Link>
    </div>
  )
}
