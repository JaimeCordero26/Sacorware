import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const categoryId = searchParams.get('categoryId')
  const onlyActive = searchParams.get('active') === 'true'

  let query = adminDb.collection('products').orderBy('createdAt', 'desc') as FirebaseFirestore.Query

  if (categoryId) query = query.where('categoryId', '==', categoryId)
  if (onlyActive) query = query.where('active', '==', true)

  const snap = await query.get()
  const products = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, description, price, originalPrice, categoryId, imageUrl, availableUntil, active, destacado, tags } = body

  if (!name || !price || !categoryId) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const now = Date.now()
  const ref = await adminDb.collection('products').add({
    name,
    description: description || '',
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : null,
    categoryId,
    imageUrl: imageUrl || '',
    availableUntil: availableUntil || null,
    active: active ?? true,
    destacado: destacado ?? false,
    tags: tags || [],
    createdAt: now,
    updatedAt: now,
  })

  return NextResponse.json({ id: ref.id })
}

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { id, ...data } = body

  if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

  await adminDb.collection('products').doc(id).update({
    ...data,
    updatedAt: Date.now(),
  })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

  await adminDb.collection('products').doc(id).delete()
  return NextResponse.json({ ok: true })
}
