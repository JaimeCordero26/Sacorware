import { adminDb } from '@/lib/firebase-admin'
import Link from 'next/link'

async function getStats() {
  const [productsSnap, categoriesSnap] = await Promise.all([
    adminDb.collection('products').get(),
    adminDb.collection('categories').get(),
  ])

  const products = productsSnap.docs.map((d) => d.data())
  const activeProducts = products.filter((p) => p.active).length
  const featuredProducts = products.filter((p) => p.destacado).length
  const lowStock = products.filter((p) => p.active && p.stock > 0 && p.stock <= 5).length

  return {
    total: products.length,
    active: activeProducts,
    featured: featuredProducts,
    lowStock,
    categories: categoriesSnap.size,
  }
}

export default async function AdminDashboard() {
  const stats = await getStats().catch(() => ({
    total: 0, active: 0, featured: 0, lowStock: 0, categories: 0,
  }))

  const cards = [
    { label: 'Productos totales', value: stats.total, icon: '📦', color: 'bg-blue-50 text-blue-600' },
    { label: 'Productos activos', value: stats.active, icon: '✅', color: 'bg-green-50 text-green-600' },
    { label: 'Destacados', value: stats.featured, icon: '⭐', color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Stock bajo (≤5)', value: stats.lowStock, icon: '⚠️', color: 'bg-red-50 text-red-600' },
    { label: 'Categorías', value: stats.categories, icon: '🏷️', color: 'bg-purple-50 text-purple-600' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Resumen de tu tienda SacorWare</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${card.color} text-xl mb-3`}>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/admin/productos"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-teal-400 hover:shadow-md transition-all group">
          <div className="text-3xl mb-3">📦</div>
          <h3 className="font-semibold text-gray-900 group-hover:text-teal-600">Gestionar Productos</h3>
          <p className="text-sm text-gray-500 mt-1">Agrega, edita o elimina productos y ofertas</p>
        </Link>

        <Link href="/admin/categorias"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-teal-400 hover:shadow-md transition-all group">
          <div className="text-3xl mb-3">🏷️</div>
          <h3 className="font-semibold text-gray-900 group-hover:text-teal-600">Gestionar Categorías</h3>
          <p className="text-sm text-gray-500 mt-1">Organiza tus productos por tipo o colección</p>
        </Link>

        <Link href="/" target="_blank"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-teal-400 hover:shadow-md transition-all group">
          <div className="text-3xl mb-3">🌐</div>
          <h3 className="font-semibold text-gray-900 group-hover:text-teal-600">Ver Tienda</h3>
          <p className="text-sm text-gray-500 mt-1">Abre la tienda pública como la ven tus clientes</p>
        </Link>
      </div>
    </div>
  )
}
