import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { FieldValue } from 'firebase-admin/firestore'

export async function GET() {
  const snap = await adminDb.collection('categories').orderBy('orden').get()
  const categories = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, description, emoji, orden } = body

  if (!name) return NextResponse.json({ error: 'Nombre requerido' }, { status: 400 })

  const ref = await adminDb.collection('categories').add({
    name,
    description: description || '',
    emoji: emoji || '📦',
    orden: orden ?? 0,
    createdAt: Date.now(),
  })

  return NextResponse.json({ id: ref.id })
}

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { id, ...data } = body

  if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

  await adminDb.collection('categories').doc(id).update(data)
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

  await adminDb.collection('categories').doc(id).delete()
  return NextResponse.json({ ok: true })
}
