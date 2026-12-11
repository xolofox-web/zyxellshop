'use client'
import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErr(null); setOk(null)
    if (password.length < 6) {
      setErr('Password minimal 6 karakter'); setLoading(false); return
    }
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })
    setLoading(false)
    if (error) return setErr(error.message)
    setOk('Registrasi berhasil. Silakan cek email untuk verifikasi lalu login.')
    setTimeout(() => router.push('/login'), 2500)
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold text-graphite">Daftar</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input placeholder="Nama lengkap" value={fullName}
          onChange={e => setFullName(e.target.value)} required />
        <Input type="email" required placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} />
        <Input type="password" required placeholder="Password (min. 6)" value={password}
          onChange={e => setPassword(e.target.value)} />
        {err && <p className="text-xs text-red-600">{err}</p>}
        {ok && <p className="text-xs text-emerald-dark">{ok}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Memproses...' : 'Daftar'}
        </Button>
      </form>
      <div className="mt-4 text-sm text-silver-dark">
        Sudah punya akun? <Link href="/login" className="text-emerald hover:underline">Masuk</Link>
      </div>
    </main>
  )
}