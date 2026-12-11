import Link from 'next/link'
import { XCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default async function FailedPage({
  searchParams,
}: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <XCircle className="h-16 w-16 text-red-500" />
      <h1 className="mt-4 text-2xl font-semibold text-graphite">Pembayaran Gagal / Kedaluwarsa</h1>
      <p className="mt-2 text-sm text-silver-dark">
        Silakan coba lagi atau hubungi admin jika dana Anda sudah terpotong.
      </p>
      {order && <p className="mt-1 text-xs text-silver-dark">Order: {order}</p>}
      <div className="mt-6 flex gap-2">
        <Link href="/dashboard"><Button>Dashboard</Button></Link>
        <Link href="/"><Button variant="secondary">Beranda</Button></Link>
      </div>
    </div>
  )
}