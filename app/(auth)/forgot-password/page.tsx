'use client'
import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export default function ForgotPage() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErr(null); setMsg(null)
    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) return setErr(error.message)
    setMsg('Link reset password sudah dikirim ke email Anda.')
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold text-graphite">Lupa Password</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input type="email" required placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} />
        {err && <p className="text-xs text-red-600">{err}</p>}
        {msg && <p className="text-xs text-emerald-dark">{msg}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Mengirim...' : 'Kirim Link Reset'}
        </Button>
      </form>
      <div className="mt-4 text-sm text-silver-dark">
        <Link href="/login" className="hover:text-emerald">Kembali ke Login</Link>
      </div>
    </main>
  )
}