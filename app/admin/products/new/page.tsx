import { createSupabaseServerClient } from '@/lib/supabase/server'
import ProductForm from '@/components/admin/ProductForm'
import type { Category } from '@/types/database'

export default async function NewProductPage() {
  const supabase = await createSupabaseServerClient()
  const { data: categories } = await supabase
    .from('categories').select('*').order('sort_order')

  return (
    <div>
      <h1 className="text-xl font-semibold text-graphite">Produk Baru</h1>
      <p className="mt-1 text-xs text-silver-dark">Tambahkan produk ke katalog toko.</p>
      <ProductForm mode="create" categories={(categories ?? []) as Category[]} />
    </div>
  )
}