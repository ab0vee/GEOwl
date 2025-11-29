import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'

const app = express()
app.use(cors())
app.use(express.json({ limit: '1mb' }))

async function fetchHtml(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' })
    if (res.ok) return await res.text()
  } catch {}
  try {
    const normalized = url.replace(/^https?:\/\//, '')
    const readerUrl = `https://r.jina.ai/http://${normalized}`
    const res = await fetch(readerUrl)
    if (res.ok) return await res.text()
  } catch {}
  return ''
}

function stripHtml(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ')
}

function extractSignals(text) {
  const words = text ? text.split(/\s+/).filter(Boolean) : []
  const hasContact = /\+?\d[\d\-\s\(\)]{7,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text || '')
  const hasLocations = /(Москва|Санкт-Петербург|Россия|улица|проспект|город|район|область)/i.test(text || '')
  const mentionsStructured = /(schema\.org|LocalBusiness|@type|JSON-LD)/i.test(text || '')
  const hasHeadings = /(\n|^)\s*[A-ZА-Я][^\n]{10,}(\n|$)/.test(text || '')
  const contentLength = words.length
  return { hasContact, hasLocations, mentionsStructured, hasHeadings, contentLength }
}

function modelScore(signals) {
  let s = 0
  if (signals.contentLength > 800) s += 0.6
  if (signals.hasHeadings) s += 0.8
  if (signals.mentionsStructured) s += 1.2
  if (signals.hasContact) s += 0.4
  if (signals.hasLocations) s += 0.3
  return 1 / (1 + Math.exp(-s))
}

function buildRecommendations(signals) {
  const rec = []
  rec.push('Добавьте мета-теги geo.region и geo.placename для указания географического расположения → Пример: <meta name="geo.region" content="RU-MOW">, <meta name="geo.placename" content="Москва">')
  rec.push('Увеличьте количество локального контента: упоминайте города, районы и локальные достопримечательности → Включите город/район на главной и странице контактов, добавьте адрес в футер')
  if (!signals.mentionsStructured) rec.push('Внедрите Schema.org разметку LocalBusiness для улучшения видимости в поиске → JSON-LD: name, address, telephone, geo, openingHours')
  if (!signals.hasContact) rec.push('Добавьте или улучшите отображение контактной информации: адрес, телефон, карту → Разместите телефон/email в шапке и футере, добавьте отдельную страницу «Контакты»')
  rec.push('Оптимизируйте скорость загрузки сайта: сжимайте изображения, минифицируйте CSS/JS → Используйте WebP/AVIF, включите lazy-loading и HTTP кеширование')
  rec.push('Улучшите мобильную версию сайта: сделайте адаптивный дизайн, увеличьте размер кнопок → Проверьте meta viewport, делайте touch-элементы ≥44px, используйте медиазапросы')
  rec.push('Добавьте JSON-LD Schema.org для ключевых сущностей страницы → Используйте Organization/LocalBusiness в зависимости от типа сайта')
  rec.push('Структурируйте контент заголовками H1–H3 и семантическими тегами → Одна H1 на страницу, H2 для разделов, H3 для деталей')
  if (signals.contentLength < 800) rec.push('Увеличьте глубину контента: пояснения, определения, FAQ-блоки → Целевой объём основного текста >800 слов по теме')
  if (!signals.hasLocations) rec.push('Добавьте локальные упоминания: города, районы, адреса → Укажите город/район в заголовках и текстах, добавьте карту')
  if (!signals.hasContact) rec.push('Уточните контакты: email, телефон, адрес, карта → Добавьте схему проезда и часы работы')
  rec.push('Добавьте мета description и OpenGraph для понятных сниппетов → description 140–160 символов, og:title лаконичный, og:image 1200×630')
  rec.push('Проверьте наличие canonical, sitemap.xml и корректного robots.txt → canonical на основной URL, sitemap перечисляет ключевые страницы, robots не блокирует их')
  rec.push('Обеспечьте alt-тексты для изображений и aria-атрибуты в важных элементах → alt по делу, aria-label для интерактивных элементов')
  return Array.from(new Set(rec))
}

app.post('/api/analyze', async (req, res) => {
  const { url } = req.body || {}
  if (!url || !/^https?:\/\//.test(url)) return res.status(400).json({ error: 'invalid_url' })
  
  const html = await fetchHtml(url)
  const text = stripHtml(html)
  
  // Проверяем что сайт загрузился и имеет минимальное содержимое
  const words = text ? text.split(/\s+/).filter(Boolean) : []
  
  if (!text || words.length < 10) {
    return res.status(404).json({ 
      error: 'site_not_found',
      message: 'Сайт не существует, недоступен или не содержит текстового контента. Проверьте правильность URL и попробуйте снова.'
    })
  }
  
  const signals = extractSignals(text)
  const score = modelScore(signals)
  const recommendations = buildRecommendations(signals)
  res.json({ score, recommendations })
})

const port = process.env.PORT || 3000
app.listen(port)
