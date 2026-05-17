import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'

export async function POST(req: NextRequest) {
  const { idToken } = await req.json()

  if (!idToken) {
    return NextResponse.json({ error: 'Token requerido' }, { status: 400 })
  }

  try {
    const { getAuth } = await import('firebase-admin/auth')
    const decoded = await getAuth().verifyIdToken(idToken)

    const allowedEmail = process.env.ADMIN_EMAIL
    if (allowedEmail && decoded.email !== allowedEmail) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const response = NextResponse.json({ ok: true })
    response.cookies.set('sacorware-session', idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete('sacorware-session')
  return response
}
