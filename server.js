const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const fs = require('fs')
const fsp = require('fs/promises')
const path = require('path')
const crypto = require('crypto')
const { GoogleGenerativeAI } = require('@google/generative-ai')

dotenv.config({ override: true })

const app = express()

// GLOBAL LOGGING - DO NOT REMOVE
app.use((req, res, next) => {
  console.log(`>>> [SERVER] Incoming: ${req.method} ${req.url}`);
  next();
});

app.use(cors({ origin: true }))
app.use(express.json({ limit: '20mb' }))

const PORT = process.env.PORT || 5000
const GEMINI_API_KEY = process.env.GEMINI_API_KEY
// Model IDs vary by API version/accounts. Allow multiple candidates (comma-separated).
const GEMINI_MODEL_CANDIDATES = (process.env.GEMINI_MODEL || 'gemini-1.5-flash-latest')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const DB_PATH = path.join(__dirname, 'data', 'consultations.json')

let db = { items: [] }
let writeLock = Promise.resolve()

function safeJsonParse(text) {
  // Gemini sometimes wraps output in ```json ... ``` or adds extra text.
  const cleaned = text
    .replace(/```json/gi, '```')
    .replace(/```/g, '')
    .trim()

  // Try direct parse first.
  try {
    return JSON.parse(cleaned)
  } catch {}

  // Fallback: extract first {...} block.
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    const preview = cleaned.replace(/\s+/g, ' ').slice(0, 120)
    throw new Error(`No JSON object found. Preview: ${preview}`)
  }
  const candidate = cleaned.slice(start, end + 1)
  try {
    return JSON.parse(candidate)
  } catch (err) {
    const preview = candidate.replace(/\s+/g, ' ').slice(0, 120)
    throw new Error(`Failed to parse Gemini JSON. Preview: ${preview}`)
  }
}

function safeJsonArrayParse(text) {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim()
  try { return JSON.parse(cleaned) } catch {}
  
  const startArr = cleaned.indexOf('[')
  const endArr = cleaned.lastIndexOf(']')
  if (startArr !== -1 && endArr !== -1 && endArr > startArr) {
    try { return JSON.parse(cleaned.slice(startArr, endArr + 1)) } catch {}
  }
  
  const startObj = cleaned.indexOf('{')
  const endObj = cleaned.lastIndexOf('}')
  if (startObj !== -1 && endObj !== -1 && endObj > startObj) {
    const candidate = cleaned.slice(startObj, endObj + 1)
    try { return [JSON.parse(candidate)] } catch {}
  }

  throw new Error(`Failed to parse Gemini JSON as array or object. Preview: ${cleaned.slice(0, 120)}`)
}

function normalizeMedicineResult(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Empty Gemini result')

  const name = String(raw.name || '').trim() || 'Unknown'
  const type = String(raw.type || raw.detail || '').trim() || 'Not specified'
  const usedFor = String(raw.usedFor || raw.summary || '').trim() || 'Not specified'
  const detailedSummary = String(raw.detailedSummary || '').trim() || 'No detailed summary provided.'
  const dosage = String(raw.dosage || '').trim() || 'Not specified'

  const sideEffects = Array.isArray(raw.sideEffects)
    ? raw.sideEffects.map(String).filter(Boolean)
    : []

  const alternatives = Array.isArray(raw.alternatives)
    ? raw.alternatives.map(String).filter(Boolean)
    : []

  let confidence = Number(raw.confidence)
  if (!Number.isFinite(confidence)) confidence = 0.5
  confidence = Math.max(0, Math.min(1, confidence))

  const precautions = Array.isArray(raw.precautions)
    ? raw.precautions.map(String).filter(Boolean)
    : []

  if (sideEffects.length === 0) sideEffects.push('Consult a healthcare professional for side-effect guidance.')
  if (alternatives.length === 0) alternatives.push('Consult a healthcare professional for alternatives.')

  return { name, type, usedFor, detailedSummary, dosage, sideEffects, alternatives, precautions, confidence }
}

async function ensureDb() {
  try {
    await fsp.mkdir(path.dirname(DB_PATH), { recursive: true })
    if (fs.existsSync(DB_PATH)) {
      const raw = await fsp.readFile(DB_PATH, 'utf8')
      const parsed = JSON.parse(raw || '{}')
      if (!parsed.items || !Array.isArray(parsed.items)) throw new Error('Bad DB shape')
      db = parsed
      return
    }
  } catch {
    // If DB is missing/corrupt, start fresh.
  }
  db = { items: [] }
  await persistDb()
}

async function persistDb() {
  const tmpPath = `${DB_PATH}.tmp-${crypto.randomBytes(6).toString('hex')}`
  await fsp.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8')
  await fsp.rename(tmpPath, DB_PATH)
}

async function withWriteLock(fn) {
  writeLock = writeLock.then(fn, fn)
  return writeLock
}

function formatLocalDateTime(iso) {
  const d = new Date(iso)
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  return { date, time }
}

function buildPrompt({ mode, inputText, fileName }) {
  const inputBlock =
    mode === 'scan'
      ? `User provided an image of a medicine package.
Image file name: ${fileName || 'unknown'}
If the medicine name is visible, identify it. If not, infer the most likely generic medicine name from text on the label.`
      : mode === 'voice'
      ? `User provided a voice message recording.
Identify the medicine mentioned or analyze the symptoms described. 
If symptoms are mentioned, suggest standard OTC medications.
If a medicine name is mentioned, provide its details.`
      : `User query: ${inputText}
If the query is a specific medicine, provide its details.
If the query is a list of symptoms (like 'fever, cough'), treat it as a symptom search:
- Set 'name' to the primary condition (e.g., 'Fever and Cough Relief')
- Set 'type' to 'Symptom Search'
- Suggest 2-3 standard over-the-counter (OTC) medicines in the 'alternatives' array (e.g., 'Paracetamol', 'Dextromethorphan')
- Set 'usedFor' to 'Managing symptoms: ${inputText}'
- Mention general advice or when to see a doctor in 'dosage' and 'sideEffects'. Do not prescribe antibiotics.`

  return `You are MediGuide AI, a medical-information assistant.
Provide safe, general information for a general audience.
Return ONLY a valid JSON object (no markdown, no extra text) with exactly these keys:
name, type, usedFor, detailedSummary, dosage, sideEffects, alternatives, precautions, confidence
Schema:
{
  "name": string,
  "type": string,
  "usedFor": string,
  "detailedSummary": string,
  "dosage": string,
  "sideEffects": string[],       // <= 3 items
  "alternatives": string[],      // <= 3 items
  "precautions": string[],       // <= 3 items
  "confidence": number           // 0..1
}
Constraints:
- detailedSummary: a 2-3 sentence comprehensive explanation of how the medicine works and its core purpose.
- Dosage must be general (not personalized). Typical adult ranges when appropriate.
- If uncertain, lower confidence and keep statements general.
- If the input is completely nonsensical, non-medicine related, or impossible to identify, set 'name' to "Unknown" and 'confidence' to 0.
- Keep strings short: usedFor <= 180 chars, dosage <= 120 chars, each sideEffect <= 6 words, each precaution <= 8 words.
- In symptom search, suggest up to 3 OTC medicines in 'alternatives'.

${inputBlock}`
}

async function generateGeminiResult({ mode, inputText, image, audio }) {
  if (!GEMINI_API_KEY) throw new Error('Missing GEMINI_API_KEY in server environment')

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
  const prompt = buildPrompt({ mode, inputText, fileName: image?.fileName })

  const parts = [{ text: prompt }]
  if (image?.base64 && image?.mimeType) {
    // Gemini expects inlineData base64 string without the data: prefix.
    parts.push({
      inlineData: {
        data: image.base64,
        mimeType: image.mimeType,
      },
    })
  }

  if (audio?.base64 && audio?.mimeType) {
    parts.push({
      inlineData: {
        data: audio.base64,
        mimeType: audio.mimeType,
      },
    })
  }

  let lastErr = null
  for (const modelName of GEMINI_MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName })
      const response = await model.generateContent({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2000,
        },
      })

      const text = response?.response?.text?.() || ''
      const parsed = safeJsonParse(text)
      return normalizeMedicineResult(parsed)
    } catch (err) {
      lastErr = err
      // Retry when the model ID is unknown for this API version.
      const msg = String(err?.message || err)
      const isRateLimited = /429|Too Many Requests|Quota exceeded/i.test(msg)
      if (isRateLimited) continue
      const isModelNotFound = /models\/.*(not found|is not found)|not found for api version/i.test(msg)
      if (isModelNotFound) continue
      console.error(`[Gemini Error] Model ${modelName}:`, msg)
      if (!isModelNotFound) throw err
    }
  }

  throw lastErr || new Error('Gemini model generation failed')
}

function getClientId(req) {
  // Frontend sends a clientId; if missing, create a server-side anonymous ID.
  if (req.body?.clientId) return String(req.body.clientId)
  if (req.query?.clientId) return String(req.query.clientId)
  return 'anonymous'
}

// Logging middleware
app.use((req, res, next) => {
  console.log(`[REQ] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.post('/api/login', (req, res) => {
  const { password } = req.body
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123'
  console.log(`[LOGIN] Attempt with password: ${password ? 'PROVIDED' : 'MISSING'}`)
  
  if (password === adminPass) {
    console.log('[LOGIN] Success')
    return res.json({ success: true, token: 'fake-admin-token' })
  } else {
    console.log('[LOGIN] Failed')
    return res.status(401).json({ success: false, error: 'Invalid password' })
  }
})

app.get('/api/login', (req, res) => {
  res.send('Login endpoint exists via POST. Use POST.')
})

app.get('/api/admin/analytics', async (req, res) => {
  try {
    await ensureDb()
    const items = db.items || []
    const totalConsultations = items.length
    const timeSavedMinutes = totalConsultations * 15
    const timeSavedHours = (timeSavedMinutes / 60).toFixed(1)
    
    const searchCounts = {}
    const modeCounts = { search: 0, voice: 0, scan: 0 }
    
    items.forEach(it => {
      const key = it.name || 'Unknown'
      searchCounts[key] = (searchCounts[key] || 0) + 1
      const m = it.mode || 'search'
      modeCounts[m] = (modeCounts[m] || 0) + 1
    })
    
    const mostSearched = Object.entries(searchCounts)
      .sort((a,b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }))
      
    const recentActivity = items.slice(-5).reverse().map(it => ({
      id: it.id,
      mode: it.mode || 'search',
      name: it.name,
      date: it.date
    }))
    
    res.json({
      totalConsultations,
      timeSavedHours,
      mostSearched,
      modeCounts,
      recentActivity
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to calc analytics' })
  }
})

app.get('/api/health', (_req, res) => {
  const k = GEMINI_API_KEY || ''
  res.json({ ok: true, models: GEMINI_MODEL_CANDIDATES, keyPreview: k.slice(0, 5) + '...' + k.slice(-5) })
})



app.post('/api/disease', async (req, res) => {
  const inputText = String(req.body?.input || '').trim()
  if (!inputText) return res.status(400).json({ error: 'Input required' })
  if (!GEMINI_API_KEY) return res.status(500).json({ error: 'Missing GEMINI_API_KEY' })

  const prompt = `You are MediGuide AI, a medical-information assistant.
The user is asking about a DISEASE or CONDITION (or multiple): "${inputText}"
Provide in-depth, accurate, general medical information.
Return ONLY a valid JSON ARRAY of objects (no markdown, no extra text). For EACH distinct disease or symptom described in the input, create one object in the array with exactly these keys:
[
  {
    "name": string,
    "category": string,
    "overview": string,
    "causes": string[],
    "symptoms": string[],
    "recommendedMedicines": [
      { "name": string, "role": string }
    ],
    "lifestyleTips": string[],
    "whenToSeeDoctor": string,
    "confidence": number
  }
]
Constraints:
- Return an ARRAY of objects, one for each distinct disease/condition/symptom mentioned.
- If only one condition is mentioned, still return an array with 1 object.
- causes: up to 4 items, each <= 8 words
- symptoms: up to 5 items, each <= 8 words
- recommendedMedicines: up to 4 OTC medicines with their role
- lifestyleTips: up to 3 items, each <= 12 words
- overview <= 300 chars
- Never diagnose personally. General guidance only.
- If input is not a disease, set name to "Unknown" and confidence to 0.`

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
    let lastErr
    for (const modelId of GEMINI_MODEL_CANDIDATES) {
      try {
        const model = genAI.getGenerativeModel({ model: modelId })
        const result = await model.generateContent([{ text: prompt }])
        const text = result.response.text()
        let parsed = safeJsonArrayParse(text)
        if (!Array.isArray(parsed)) parsed = [parsed]
        return res.json({ result: parsed })
      } catch (err) {
        lastErr = err
        const errStr = String(err)
        const shouldTryNext =
          err?.status === 404 ||
          err?.status === 429 ||
          err?.status === 400 ||
          errStr.toLowerCase().includes('not found') ||
          errStr.toLowerCase().includes('quota') ||
          errStr.toLowerCase().includes('rate limit') ||
          errStr.toLowerCase().includes('too many requests') ||
          errStr.toLowerCase().includes('expired') ||
          errStr.toLowerCase().includes('invalid')
        if (!shouldTryNext) throw err
      }
    }
    throw lastErr || new Error('Gemini model generation failed')
  } catch (err) {
    console.error('[DISEASE] Error:', err.message)
    res.status(500).json({ error: 'Failed to analyze disease', details: err.message })
  }
})

app.post('/api/consultations', async (req, res) => {
  try {
    await ensureDb()
    const mode = req.body?.mode === 'scan' ? 'scan' : req.body?.mode === 'voice' ? 'voice' : 'search'
    const clientId = getClientId(req)
    const inputText = String(req.body?.input || req.body?.inputText || '').trim()
    const fileName = req.body?.fileName || req.body?.image?.fileName
    
    console.log(`[API] Consultation Request - Mode: ${mode}, Client: ${clientId}, Input: ${inputText}`)
    if (req.body?.audio) console.log(`[API] Audio data received: ${req.body.audio.mimeType}, size: ${req.body.audio.base64.length}`)

    const image = req.body?.image
      ? {
          base64: String(req.body.image.base64 || ''),
          mimeType: String(req.body.image.mimeType || 'image/png'),
          fileName: String(fileName || 'upload'),
        }
      : null

    const audio = req.body?.audio
      ? {
          base64: String(req.body.audio.base64 || ''),
          mimeType: String(req.body.audio.mimeType || 'audio/webm'),
          fileName: String(req.body.audio.fileName || 'voice-message'),
        }
      : null

    if (!inputText && mode === 'search') {
      return res.status(400).json({ error: 'Missing input for search mode.' })
    }

    const cacheKey = mode === 'search' ? inputText.toLowerCase() : null

    if (cacheKey) {
      const cached = db.items.find(
        (it) =>
          it.mode === mode &&
          String(it.clientId || '').toLowerCase() === String(clientId).toLowerCase() &&
          String(it.input || '').trim().toLowerCase() === cacheKey,
      )
      if (cached?.result) {
        return res.json({ result: cached.result, cached: true })
      }
    }

    const result = await generateGeminiResult({ mode, inputText, image, audio })

    await withWriteLock(async () => {
      const maxId = db.items.reduce((m, it) => Math.max(m, Number(it.id) || 0), 0)
      const newId = maxId + 1

      db.items.unshift({
        id: newId,
        clientId,
        createdAt: new Date().toISOString(),
        mode,
        input: inputText === 'Voice Message' ? 'Voice Consultation' : (inputText || fileName || 'medicine'),
        fileName: fileName || null,
        status: 'Verified',
        result,
      })

      await persistDb()
    })

    return res.json({ result })
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to generate medicine details.',
      details: err?.message || String(err),
    })
  }
})

app.get('/api/history', async (req, res) => {
  try {
    await ensureDb()
    const clientId = req.query?.clientId ? String(req.query.clientId) : null
    const filtered = clientId ? db.items.filter((it) => it.clientId === clientId) : db.items

    const items = filtered.map((it) => {
      const { date, time } = formatLocalDateTime(it.createdAt)
      return {
        id: it.id,
        date,
        time,
        type: it.mode === 'scan' ? 'Scan' : it.mode === 'voice' ? 'Voice' : 'Search',
        input: it.input,
        status: it.status || 'Verified',
        result: {
          name: it.result?.name,
          detail: it.result?.type,
          summary: it.result?.usedFor,
        },
      }
    })

    return res.json({ items })
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to load history.',
      details: err?.message || String(err),
    })
  }
})

app.delete('/api/history', async (req, res) => {
  try {
    await ensureDb()
    const clientId = req.query?.clientId ? String(req.query.clientId) : null
    const id = req.query?.id ? Number(req.query.id) : null
    console.log(`[DELETE] Request to clear history for clientId: ${clientId}, id: ${id || 'all'}`)
    
    if (!clientId) {
      console.error('[DELETE] Missing clientId in request')
      return res.status(400).json({ error: 'Missing clientId' })
    }

    await withWriteLock(async () => {
      const initialCount = db.items.length
      if (id) {
        db.items = db.items.filter((it) => !(it.clientId === clientId && it.id === id))
      } else {
        db.items = db.items.filter((it) => it.clientId !== clientId)
      }
      const deletedCount = initialCount - db.items.length
      console.log(`[DELETE] Removed ${deletedCount} items for clientId: ${clientId}`)
      await persistDb()
    })

    return res.json({ success: true })
  } catch (err) {
    console.error(`[DELETE] Error clearing history: ${err.message}`)
    return res.status(500).json({
      error: 'Failed to clear history.',
      details: err?.message || String(err),
    })
  }
})

app.use((req, res) => {
  console.log(`[404] NOT FOUND: ${req.method} ${req.url}`);
  res.status(404).json({ error: 'Route not found', path: req.url });
});

app.listen(PORT, () => {
  console.log(`MediGuide backend listening on http://localhost:${PORT}`)
})
