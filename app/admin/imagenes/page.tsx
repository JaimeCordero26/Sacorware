'use client'

import { useState, useEffect, useRef } from 'react'
import { Product } from '@/types'

interface UploadedImage {
  id: string
  file: File
  preview: string
  url: string | null
  uploading: boolean
  error: string | null
  productId: string
  saved: boolean
}

export default function ImagenesPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [images, setImages] = useState<UploadedImage[]>([])
  const [dragging, setDragging] = useState(false)
  const [savingAll, setSavingAll] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/productos').then((r) => r.json()).then(setProducts)
  }, [])

  function updateImage(id: string, patch: Partial<UploadedImage>) {
    setImages((prev) => prev.map((img) => img.id === id ? { ...img, ...patch } : img))
  }

  async function uploadOne(img: UploadedImage) {
    updateImage(img.id, { uploading: true, error: null })
    try {
      const fd = new FormData()
      fd.append('file', img.file)
      const res = await fetch('/api/productos/upload', { method: 'POST', body: fd })
      const text = await res.text()
      if (!text) throw new Error('Respuesta vacía del servidor')
      const data = JSON.parse(text)
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      updateImage(img.id, { uploading: false, url: data.url })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al subir'
      updateImage(img.id, { uploading: false, error: msg })
    }
  }

  function addFiles(files: FileList | File[]) {
    const newImages: UploadedImage[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
        url: null,
        uploading: false,
        error: null,
        productId: '',
        saved: false,
      }))

    setImages((prev) => [...prev, ...newImages])
    // Upload one at a time to avoid overwhelming the server
    newImages.reduce((chain, img) => chain.then(() => uploadOne(img)), Promise.resolve())
  }

  async function saveAll() {
    const toSave = images.filter((img) => img.url && img.productId && !img.saved)
    if (!toSave.length) return
    setSavingAll(true)
    await Promise.all(
      toSave.map((img) =>
        fetch('/api/productos', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: img.productId, imageUrl: img.url }),
        })
      )
    )
    setImages((prev) =>
      prev.map((img) => img.url && img.productId && !img.saved ? { ...img, saved: true } : img)
    )
    setSavingAll(false)
  }

  const pendingSave = images.filter((img) => img.url && img.productId && !img.saved).length

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Carga masiva de imágenes</h2>
          <p className="text-gray-500 text-sm mt-1">Sube varias fotos a la vez y asígnalas a productos</p>
        </div>
        {pendingSave > 0 && (
          <button onClick={saveAll} disabled={savingAll}
            className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-300 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
            {savingAll ? 'Guardando...' : `Guardar ${pendingSave} imagen${pendingSave > 1 ? 'es' : ''}`}
          </button>
        )}
      </div>

      {/* Zona de arrastre */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all mb-8 ${
          dragging ? 'border-teal-500 bg-teal-50' : 'border-gray-200 hover:border-teal-300 hover:bg-gray-50'
        }`}
      >
        <div className="text-5xl mb-3">📸</div>
        <p className="text-gray-700 font-medium">Arrastra las fotos aquí o haz clic para seleccionar</p>
        <p className="text-gray-400 text-sm mt-1">Puedes seleccionar múltiples archivos a la vez</p>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)} />
      </div>

      {/* Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className={`bg-white rounded-xl border-2 overflow-hidden transition-all ${
              img.saved ? 'border-green-300' : img.error ? 'border-red-300' : img.productId ? 'border-teal-300' : 'border-gray-100'
            }`}>
              <div className="relative aspect-square bg-gray-50">
                <img src={img.preview} alt="" className="w-full h-full object-contain p-2" />
                {img.uploading && (
                  <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-2">
                    <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-teal-600 font-medium">Subiendo...</span>
                  </div>
                )}
                {img.saved && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">✓ Guardado</div>
                )}
                <button onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                  className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center">
                  ✕
                </button>
              </div>

              <div className="p-3">
                <p className="text-xs text-gray-400 truncate mb-1.5">{img.file.name}</p>
                {img.error ? (
                  <div className="text-xs text-red-500">{img.error}</div>
                ) : img.saved ? (
                  <p className="text-xs text-green-600 font-medium">✓ {products.find((p) => p.id === img.productId)?.name}</p>
                ) : (
                  <select
                    value={img.productId}
                    onChange={(e) => updateImage(img.id, { productId: e.target.value })}
                    disabled={img.uploading || !img.url}
                    className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:text-gray-400"
                  >
                    <option value="">— Asignar producto —</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
