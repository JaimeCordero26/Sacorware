'use client'

import { useState } from 'react'
import { Product, Category } from '@/types'
import ProductCard from './ProductCard'
import ProductModal from './ProductModal'

export default function StoreFront({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Product | null>(null)

  const filtered = products.filter((p) => {
    const matchCat = activeCategory ? p.categoryId === activeCategory : true
    const matchSearch = search
      ? p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      : true
    return matchCat && matchSearch
  })

  const featured = products.filter((p) => p.destacado)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-teal-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">SacorWare</h1>
            <p className="text-teal-100 text-xs mt-0.5">Distribuidores oficiales Rena Ware</p>
          </div>
          <a
            href={`https://wa.me/50660722762`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors flex items-center gap-2"
          >
            <span>📲</span> WhatsApp
          </a>
        </div>

        <div className="max-w-6xl mx-auto px-4 pb-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full bg-white/10 border border-white/20 placeholder-teal-200 text-white rounded-full px-5 py-2.5 text-sm focus:outline-none focus:bg-white/20 transition-colors"
          />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {!activeCategory && !search && featured.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">⭐ Productos destacados</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {featured.map((p) => <ProductCard key={p.id} product={p} onClick={() => setSelected(p)} />)}
            </div>
          </section>
        )}

        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6">
          <button
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !activeCategory ? 'bg-teal-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-teal-300'
            }`}
          >
            Todos
          </button>
          {categories.sort((a, b) => a.orden - b.orden).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.id ? 'bg-teal-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-teal-300'
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-3">🔍</div>
            <p>No encontramos productos con esa búsqueda.</p>
            <p className="text-sm mt-1">Chatea con Sara y ella te ayuda a encontrar lo que necesitas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((p) => <ProductCard key={p.id} product={p} onClick={() => setSelected(p)} />)}
          </div>
        )}
      </div>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
