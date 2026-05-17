import { adminDb } from '@/lib/firebase-admin'
import { Product, Category } from '@/types'
import StoreFront from '@/components/StoreFront'
import SaraChat from '@/components/SaraChat'

export const revalidate = 60

async function getData() {
  const [productsSnap, categoriesSnap] = await Promise.all([
    adminDb.collection('products').where('active', '==', true).get(),
    adminDb.collection('categories').get(),
  ])

  const today = new Date().toISOString().split('T')[0]
  const products = productsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() })) as Product[]
  const activeProducts = products.filter((p) => !p.availableUntil || p.availableUntil >= today)
  activeProducts.sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || b.createdAt - a.createdAt)

  const categories = categoriesSnap.docs
    .map((d) => ({ id: d.id, ...d.data() })) as Category[]
  categories.sort((a, b) => a.orden - b.orden)

  return { products: activeProducts, categories }
}

export default async function Home() {
  const { products, categories } = await getData().catch(() => ({ products: [], categories: [] }))

  return (
    <>
      <StoreFront products={products} categories={categories} />
      <SaraChat />
    </>
  )
}
