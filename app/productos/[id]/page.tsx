import { adminDb } from '@/lib/firebase-admin'
import { Product, Category } from '@/types'
import { notFound } from 'next/navigation'
import PurchaseForm from './PurchaseForm'

export default async function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const doc = await adminDb.collection('products').doc(id).get()
  if (!doc.exists) notFound()

  const product = { id: doc.id, ...doc.data() } as Product

  let category: Category | null = null
  if (product.categoryId) {
    const catDoc = await adminDb.collection('categories').doc(product.categoryId).get()
    if (catDoc.exists) category = { id: catDoc.id, ...catDoc.data() } as Category
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-teal-600 text-white px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <a href="/" className="text-teal-100 hover:text-white text-sm">← Volver a la tienda</a>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Imagen */}
            <div className="relative bg-gray-50 aspect-square flex items-center justify-center p-8">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
              ) : (
                <div className="text-8xl text-gray-200">📦</div>
              )}
              {product.destacado && (
                <span className="absolute top-4 left-4 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">⭐ DESTACADO</span>
              )}
              {discount && (
                <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">-{discount}%</span>
              )}
            </div>

            {/* Info */}
            <div className="p-8 flex flex-col">
              {category && (
                <span className="text-teal-600 text-xs font-semibold uppercase tracking-wide mb-2">
                  {category.emoji} {category.name}
                </span>
              )}
              <h1 className="text-2xl font-bold text-gray-900 leading-snug mb-3">{product.name}</h1>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-1">{product.description}</p>

              <div className="mb-6">
                <div className="text-3xl font-bold text-teal-700">${product.price.toLocaleString('es-CO')}</div>
                {product.originalPrice && (
                  <div className="text-gray-400 text-sm line-through">${product.originalPrice.toLocaleString('es-CO')}</div>
                )}
                {product.availableUntil && (
                  <div className="mt-2 text-orange-600 text-xs font-semibold">
                    ⏳ Oferta válida hasta el {new Date(product.availableUntil + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                )}
              </div>

              <PurchaseForm product={product} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
