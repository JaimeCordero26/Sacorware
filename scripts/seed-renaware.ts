/**
 * Scraper de productos Rena Ware → Firebase
 * Uso: npx tsx scripts/seed-renaware.ts
 *
 * Lee el sitemap de renaware.com, extrae productos y los carga a Firestore.
 * Solo carga productos que NO existan ya (por nombre).
 */

import * as cheerio from 'cheerio'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  })
}

const db = getFirestore()

const SITEMAP_URL = 'https://www.renaware.com/sitemap/product-0.xml'
const DELAY_MS = 800

const CATEGORY_MAP: Record<string, string> = {
  cookware: 'Utensilios de cocina',
  'water-filter': 'Filtración de agua',
  filtration: 'Filtración de agua',
  health: 'Salud y bienestar',
  storage: 'Almacenamiento',
  accessory: 'Accesorios',
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SacorWareScraper/1.0)' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`)
  return res.text()
}

function guessCategoryName(url: string, name: string): string {
  const slug = url.toLowerCase()
  for (const [key, cat] of Object.entries(CATEGORY_MAP)) {
    if (slug.includes(key) || name.toLowerCase().includes(key)) return cat
  }
  return 'Utensilios de cocina'
}

async function getOrCreateCategory(name: string): Promise<string> {
  const snap = await db.collection('categories').where('name', '==', name).limit(1).get()
  if (!snap.empty) return snap.docs[0].id

  const emoji =
    name.includes('cocina') ? '🍳' :
    name.includes('agua') || name.includes('Filtr') ? '💧' :
    name.includes('Salud') ? '❤️' :
    name.includes('Almacen') ? '📦' : '🏠'

  const ref = await db.collection('categories').add({
    name,
    description: `Productos Rena Ware — ${name}`,
    emoji,
    orden: 99,
    createdAt: Date.now(),
  })
  console.log(`  📁 Categoría creada: ${name}`)
  return ref.id
}

async function scrapeProduct(url: string): Promise<{ name: string; description: string; price: number; imageUrl: string } | null> {
  try {
    const html = await fetchText(url)
    const $ = cheerio.load(html)

    const name = $('h1').first().text().trim() ||
      $('[class*="productName"]').first().text().trim() ||
      $('title').text().split('|')[0].trim()

    if (!name) return null

    const priceText = $('[class*="price"]').first().text().replace(/[^0-9.]/g, '')
    const price = parseFloat(priceText) || 0

    const description = $('[class*="description"]').first().text().trim() ||
      $('meta[name="description"]').attr('content') || ''

    const imageUrl = $('img[class*="product"]').first().attr('src') ||
      $('img[class*="Product"]').first().attr('src') ||
      $('meta[property="og:image"]').attr('content') || ''

    return { name, description: description.slice(0, 400), price, imageUrl }
  } catch {
    return null
  }
}

async function getProductUrls(): Promise<string[]> {
  console.log('📥 Leyendo sitemap de Rena Ware...')
  const xml = await fetchText(SITEMAP_URL)
  const $ = cheerio.load(xml, { xmlMode: true })
  const urls: string[] = []
  $('loc').each((_, el) => {
    const url = $(el).text().trim()
    if (url.includes('/p')) urls.push(url)
  })
  console.log(`   Encontradas ${urls.length} URLs de productos`)
  return urls
}

async function getExistingNames(): Promise<Set<string>> {
  const snap = await db.collection('products').get()
  return new Set(snap.docs.map((d) => (d.data().name as string).toLowerCase()))
}

async function main() {
  console.log('\n🚀 Iniciando scraper de Rena Ware\n')

  const [urls, existingNames] = await Promise.all([getProductUrls(), getExistingNames()])
  const toProcess = urls.slice(0, 50)

  let loaded = 0
  let skipped = 0

  for (const url of toProcess) {
    await sleep(DELAY_MS)
    const data = await scrapeProduct(url)

    if (!data || !data.name) { skipped++; continue }
    if (existingNames.has(data.name.toLowerCase())) {
      console.log(`  ⏭  Ya existe: ${data.name}`)
      skipped++
      continue
    }

    const categoryName = guessCategoryName(url, data.name)
    const categoryId = await getOrCreateCategory(categoryName)
    const now = Date.now()

    await db.collection('products').add({
      name: data.name,
      description: data.description,
      price: data.price || 0,
      originalPrice: null,
      categoryId,
      imageUrl: data.imageUrl,
      stock: 10,
      active: true,
      destacado: false,
      tags: [],
      createdAt: now,
      updatedAt: now,
    })

    console.log(`  ✅ ${data.name} — $${data.price}`)
    existingNames.add(data.name.toLowerCase())
    loaded++
  }

  console.log(`\n✨ Listo: ${loaded} productos cargados, ${skipped} omitidos\n`)
}

main().catch(console.error)
