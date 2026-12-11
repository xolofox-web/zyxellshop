import { createSupabaseServerClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatIDR } from '@/lib/utils'
import type { Product } from '@/types/database'

export default async function AdminProductsPage() {
  const supabase = await createSupabaseServerClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, categories(name)')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-graphite">Produk</h1>
        <Link href="/admin/products/new">
          <Button size="sm">+ Produk Baru</Button>
        </Link>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-silver/60 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase text-silver-dark">
            <tr>
              <th className="px-3 py-2">Nama</th>
              <th className="px-3 py-2">Kategori</th>
              <th className="px-3 py-2">Harga Mulai</th>
              <th className="px-3 py-2">Stok</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {(products as (Product & { categories: { name: string } | null })[])?.map((p) => (
              <tr key={p.id} className="border-t border-silver/40">
                <td className="px-3 py-2">
                  <p className="font-medium text-graphite">{p.name}</p>
                  <p className="text-xs text-silver-dark">{p.slug}</p>
                </td>
                <td className="px-3 py-2 text-silver-dark">{p.categories?.name ?? '-'}</td>
                <td className="px-3 py-2">{formatIDR(p.starting_price)}</td>
                <td className="px-3 py-2">{p.stock}</td>
                <td className="px-3 py-2">
                  <Badge tone={p.is_active ? 'emerald' : 'red'}>
                    {p.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </td>
                <td className="px-3 py-2">
                  <Link href={`/admin/products/${p.id}/edit`}
                    className="text-emerald hover:underline">Edit</Link>
                </td>
              </tr>
            ))}
            {!products?.length && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-xs text-silver-dark">
                  Belum ada produk. Klik &quot;+ Produk Baru&quot; untuk menambahkan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}