'use client'
import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const supabase = createSupabaseBrowserClient()

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setEmail(user.email ?? '')
      const { data } = await supabase.from('profiles').select('full_name').eq('id', user.id).single()
      setFullName(data?.full_name ?? '')
      setLoading(false)
    })()
  }, [supabase])

  const save = async () => {
    setSaving(true); setMsg(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('profiles')
      .update({ full_name: fullName, updated_at: new Date().toISOString() })
      .eq('id', user.id)
    setSaving(false)
    setMsg(error ? `Gagal: ${error.message}` : 'Tersimpan.')
  }

  if (loading) return <p className="text-sm text-silver-dark">Memuat...</p>

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold">Profil</h1>
      <div className="mt-4 space-y-3">
        <div>
          <label className="text-xs text-silver-dark">Email</label>
          <Input value={email} disabled />
        </div>
        <div>
          <label className="text-xs text-silver-dark">Nama Lengkap</label>
          <Input value={fullName} onChange={e => setFullName(e.target.value)} />
        </div>
        {msg && <p className="text-xs text-emerald-dark">{msg}</p>}
        <Button onClick={save} disabled={saving} className="w-full">
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>
    </div>
  )
}