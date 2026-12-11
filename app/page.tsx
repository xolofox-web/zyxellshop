import { createSupabaseServerClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ProductCard from '@/components/products/ProductCard'
import ProductFilters from '@/components/products/ProductFilters'
import ProductSort from '@/components/products/ProductSort'
import Pagination from '@/components/products/Pagination'
import EmptyState from '@/components/products/EmptyState'
import InvoiceCheck from '@/components/products/InvoiceCheck'
import type { Category, Product } from '@/types/database'

export const revalidate = 0

const PAGE_SIZE = 12

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; page?: string }>
}) {
  const sp = await searchParams
  const supabase = await createSupabaseServerClient()

  const { data: categories } = await supabase
    .from('categories').select('*').order('sort_order')

  const page = Math.max(1, Number(sp.page) || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('products')
    .select('*, categories(name, slug)', { count: 'exact' })
    .eq('is_active', true)

  if (sp.q) {
    query = query.or(`name.ilike.%${sp.q}%,short_description.ilike.%${sp.q}%`)
  }

  if (sp.category && sp.category !== 'all') {
    const { data: cat } = await supabase
      .from('categories').select('id').eq('slug', sp.category).single()
    if (cat) query = query.eq('category_id', cat.id)
  }

  switch (sp.sort) {
    case 'price-asc': query = query.order('starting_price', { ascending: true }); break
    case 'price-desc': query = query.order('starting_price', { ascending: false }); break
    case 'name-asc': query = query.order('name', { ascending: true }); break
    default: query = query.order('created_at', { ascending: false })
  }

  const { data: products, count } = await query.range(from, to)
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* HERO */}
      <section className="mt-8 rounded-3xl bg-graphite px-5 py-10 text-white md:px-10 md:py-14">
        <h1 className="text-2xl font-bold leading-tight md:text-4xl">
          Premium Apps, <span className="text-emerald">Better Experience.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-silver md:text-base">
          Temukan berbagai layanan aplikasi premium dengan harga terbaik,
          proses otomatis, dan transaksi yang praktis.
        </p>

        <form action="/" method="get" className="mt-6 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-dark" />
            <input name="q" defaultValue={sp.q ?? ''} placeholder="Cari produk..."
              className="w-full rounded-lg border border-transparent bg-white py-2.5 pl-9 pr-3 text-sm text-graphite focus:border-emerald focus:outline-none" />
          </div>
          <Button variant="emerald" type="submit">Cari</Button>
        </form>
      </section>

      {/* INVOICE CHECK */}
      <InvoiceCheck />

      {/* CATEGORY + SORT */}
      <section className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <ProductFilters categories={(categories ?? []) as Category[]} />
        <div className="flex items-center gap-2">
          <ProductSort />
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="mt-4">
        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {(products as Product[]).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1">
            <EmptyState hint="Coba kata kunci atau kategori lain." />
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} />
      </section>
    </div>
  )
}