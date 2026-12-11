import { createSupabaseServerClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/ProductForm'
import type { Category } from '@/types/database'

export default async function EditProductPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()

  const [{ data: categories }, { data: product }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products')
      .select('*, product_variants(*)')
      .eq('id', id)
      .single(),
  ])

  if (!product) notFound()

  return (
    <div>
      <h1 className="text-xl font-semibold text-graphite">Edit Produk</h1>
      <p className="mt-1 text-xs text-silver-dark">Perbarui detail, gambar, dan varian produk.</p>
      <ProductForm
        mode="edit"
        categories={(categories ?? []) as Category[]}
        initial={product as any}
      />
    </div>
  )
}