'use client'
import { useState, Suspense } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

function Inner() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const sp = useSearchParams()
  const next = sp.get('next') ?? '/dashboard'
  const supabase = createSupabaseBrowserClient()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErr(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) return setErr(error.message)
    router.push(next); router.refresh()
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold text-graphite">Masuk</h1>
      <p className="mt-1 text-sm text-silver-dark">Selamat datang kembali.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input type="email" required placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} />
        <Input type="password" required placeholder="Password" value={password}
          onChange={e => setPassword(e.target.value)} />
        {err && <p className="text-xs text-red-600">{err}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Memproses...' : 'Masuk'}
        </Button>
      </form>
      <div className="mt-4 flex justify-between text-sm text-silver-dark">
        <Link href="/forgot-password" className="hover:text-emerald">Lupa password?</Link>
        <Link href="/register" className="hover:text-emerald">Daftar</Link>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return <Suspense><Inner /></Suspense>
}