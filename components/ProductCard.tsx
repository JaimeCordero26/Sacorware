'use client'

import { Product } from '@/types'

export default function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all group overflow-hidden flex flex-col cursor-pointer"
    >
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl text-gray-200">📦</div>
        )}
        {product.destacado && (
          <span className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">⭐ DESTACADO</span>
        )}
        {discount && (
          <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
        )}
        {product.availableUntil && (
          <span className="absolute bottom-2 left-2 bg-orange-100 text-orange-700 text-[10px] font-semibold px-2 py-0.5 rounded-full">
            ⏳ Hasta {new Date(product.availableUntil + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{product.name}</h3>
        <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 flex-1">{product.description}</p>
        <div className="flex items-end justify-between mt-1">
          <div>
            <div className="text-teal-700 font-bold text-lg">${product.price.toLocaleString('es-CO')}</div>
            {product.originalPrice && (
              <div className="text-gray-400 text-xs line-through">${product.originalPrice.toLocaleString('es-CO')}</div>
            )}
          </div>
          <span className="bg-teal-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">Ver y pedir</span>
        </div>
      </div>
    </div>
  )
}
