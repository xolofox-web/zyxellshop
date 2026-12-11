'use client'
import { useState, useEffect } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function ResetPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const supabase = createSupabaseBrowserClient()
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true)
    })
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true)
    })
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null)
    if (password.length < 6) return setErr('Password minimal 6 karakter')
    if (password !== confirm) return setErr('Konfirmasi password tidak sama')
    setLoading(true)
    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) return setErr(error.message)
    router.push('/login')
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold text-graphite">Reset Password</h1>
      {!ready ? (
        <p className="mt-4 text-sm text-silver-dark">Memuat sesi reset...</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-3">
          <Input type="password" required placeholder="Password baru"
            value={password} onChange={e => setPassword(e.target.value)} />
          <Input type="password" required placeholder="Ulangi password"
            value={confirm} onChange={e => setConfirm(e.target.value)} />
          {err && <p className="text-xs text-red-600">{err}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </Button>
        </form>
      )}
    </main>
  )
}