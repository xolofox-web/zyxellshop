import { createSupabaseServerClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { formatIDR } from '@/lib/format'
import BuyPanel from './BuyPanel'
import type { Product, ProductVariant } from '@/types/database'

export default async function ProductDetail({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createSupabaseServerClient()

  const { data: product } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('slug', slug).eq('is_active', true).single()

  if (!product) notFound()

  const { data: variants } = await supabase
    .from('product_variants')
    .select('*').eq('product_id', (product as Product).id)
    .eq('is_active', true).order('sort_order')

  const p = product as Product

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <nav className="text-xs text-silver-dark">
        <Link href="/" className="hover:text-emerald">Beranda</Link>
        <span> / </span>
        <Link href={`/?category=${p.categories?.slug ?? 'all'}`} className="hover:text-emerald">
          {p.categories?.name ?? 'Lainnya'}
        </Link>
        <span> / </span>
        <span>{p.name}</span>
      </nav>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-silver/60 bg-surface">
          {p.image_url ? (
            <div className="relative aspect-[16/10]">
              <Image src={p.image_url} alt={p.name} fill className="object-cover" priority />
            </div>
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center text-silver-dark">
              No Image
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            {p.badge && <Badge tone={p.badge === 'HOT' ? 'red' : p.badge === 'AUTO' ? 'emerald' : 'graphite'}>{p.badge}</Badge>}
            <Badge tone={p.stock > 0 ? 'emerald' : 'red'}>
              {p.stock > 0 ? 'Tersedia' : 'Habis'}
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-graphite">{p.name}</h1>
          <p className="mt-1 text-sm text-silver-dark">{p.short_description}</p>
          <p className="mt-3 text-xs text-silver-dark">Mulai dari</p>
          <p className="text-2xl font-bold text-emerald">{formatIDR(p.starting_price)}</p>

          <BuyPanel productId={p.id} variants={(variants ?? []) as ProductVariant[]} />
        </div>
      </div>

      {p.description && (
        <section className="mt-8 rounded-2xl border border-silver/60 bg-white p-5">
          <h2 className="text-sm font-semibold text-graphite">Deskripsi</h2>
          <div className="mt-2 whitespace-pre-line text-sm text-silver-dark">{p.description}</div>
        </section>
      )}

      {p.usage_info && (
        <section className="mt-4 rounded-2xl border border-silver/60 bg-white p-5">
          <h2 className="text-sm font-semibold text-graphite">Cara Penggunaan</h2>
          <div className="mt-2 whitespace-pre-line text-sm text-silver-dark">{p.usage_info}</div>
        </section>
      )}

      {p.warranty_info && (
        <section className="mt-4 rounded-2xl border border-silver/60 bg-white p-5">
          <h2 className="text-sm font-semibold text-graphite">Ketentuan Garansi</h2>
          <div className="mt-2 whitespace-pre-line text-sm text-silver-dark">{p.warranty_info}</div>
        </section>
      )}
    </div>
  )
}