import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '10mb' }));

// Lightweight in-memory rate limiter for AI endpoints (prevents quota abuse)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.ip || 'local';
}

// Shared server-side Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Simple in-memory weather cache (10 min TTL)
interface CachedWeather {
  timestamp: number;
  data: unknown;
}
const weatherCache = new Map<string, CachedWeather>();
const WEATHER_TTL_MS = 10 * 60 * 1000;

function describeWmoCode(code: number): { en: string; ur: string; icon: string } {
  if (code === 0) return { en: 'Clear sky', ur: 'صاف آسمان', icon: 'sun' };
  if (code === 1 || code === 2) return { en: 'Partly cloudy', ur: 'جزوی ابر آلود', icon: 'cloud-sun' };
  if (code === 3) return { en: 'Overcast', ur: 'ابر آلود', icon: 'cloud' };
  if (code === 45 || code === 48) return { en: 'Foggy', ur: 'دھند', icon: 'fog' };
  if (code >= 51 && code <= 57) return { en: 'Drizzle', ur: 'بوندا باندی', icon: 'drizzle' };
  if (code >= 61 && code <= 67) return { en: 'Rain', ur: 'بارش', icon: 'rain' };
  if (code >= 71 && code <= 77) return { en: 'Snow', ur: 'برف باری', icon: 'snow' };
  if (code >= 80 && code <= 82) return { en: 'Rain showers', ur: 'تیز بارش کے جھکڑ', icon: 'rain' };
  if (code >= 95) return { en: 'Thunderstorm', ur: 'آندھی اور گرج چمک', icon: 'storm' };
  return { en: 'Variable', ur: 'موسم تبدیل', icon: 'cloud' };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aasan-kisaan-api' });
});

app.get('/api/weather', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 80) : '';

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    res.status(400).json({ error: 'Invalid coordinates provided.' });
    return;
  }

  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < WEATHER_TTL_MS) {
    res.json({ ...(cached.data as object), cached: true });
    return;
  }

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', lat.toFixed(4));
    url.searchParams.set('longitude', lon.toFixed(4));
    url.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m'
    );
    url.searchParams.set(
      'hourly',
      'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m'
    );
    url.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max'
    );
    url.searchParams.set('timezone', 'Asia/Karachi');
    url.searchParams.set('forecast_days', '7');

    const response = await fetch(url.toString(), {
      headers: { 'User-Agent': 'AasanKisaan/1.0' },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`Weather API responded with status ${response.status}`);
    }

    const raw = await response.json() as {
      current?: Record<string, number | string>;
      hourly?: {
        time: string[];
        temperature_2m: number[];
        relative_humidity_2m: number[];
        precipitation_probability: number[];
        weather_code: number[];
        wind_speed_10m: number[];
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        sunrise: string[];
        sunset: string[];
        precipitation_probability_max: number[];
        wind_speed_10m_max: number[];
      };
    };

    const currentCode = Number(raw.current?.weather_code ?? 0);
    const currentDesc = describeWmoCode(currentCode);

    const hourlyTimes = raw.hourly?.time ?? [];
    const currentHourIso = String(raw.current?.time ?? '').slice(0, 13);
    const startIdx = Math.max(0, hourlyTimes.findIndex((t) => t.slice(0, 13) >= currentHourIso));
    const hourly = hourlyTimes.slice(startIdx, startIdx + 24).map((time, idx) => {
      const i = startIdx + idx;
      const code = Number(raw.hourly?.weather_code?.[i] ?? 0);
      return {
        time,
        temp: Number(raw.hourly?.temperature_2m?.[i] ?? 0),
        humidity: Number(raw.hourly?.relative_humidity_2m?.[i] ?? 0),
        rainProb: Number(raw.hourly?.precipitation_probability?.[i] ?? 0),
        windSpeed: Number(raw.hourly?.wind_speed_10m?.[i] ?? 0),
        condition: describeWmoCode(code),
      };
    });

    const daily = (raw.daily?.time ?? []).map((date, i) => {
      const code = Number(raw.daily?.weather_code?.[i] ?? 0);
      return {
        date,
        tempMax: Number(raw.daily?.temperature_2m_max?.[i] ?? 0),
        tempMin: Number(raw.daily?.temperature_2m_min?.[i] ?? 0),
        sunrise: raw.daily?.sunrise?.[i] ?? '',
        sunset: raw.daily?.sunset?.[i] ?? '',
        rainProbMax: Number(raw.daily?.precipitation_probability_max?.[i] ?? 0),
        windMax: Number(raw.daily?.wind_speed_10m_max?.[i] ?? 0),
        condition: describeWmoCode(code),
      };
    });

    // Derive honest weather alerts directly from forecast thresholds
    const alerts: Array<{ severity: 'warning' | 'info'; en: string; ur: string }> = [];
    const today = daily[0];
    if (today && today.rainProbMax >= 65) {
      alerts.push({
        severity: 'warning',
        en: `High rain probability (${today.rainProbMax}%) today. Consider delaying pesticide spraying and irrigation.`,
        ur: `آج بارش کا زیادہ امکان (${today.rainProbMax}%) ہے۔ سپرے اور آبپاشی میں احتیاط کریں۔`,
      });
    }
    if (today && today.windMax >= 35) {
      alerts.push({
        severity: 'warning',
        en: `Strong winds expected (${Math.round(today.windMax)} km/h). Avoid aerial or foliar spraying.`,
        ur: `تیز ہواؤں کا امکان (${Math.round(today.windMax)} کلومیٹر/گھنٹہ) ہے۔ سپرے سے گریز کریں۔`,
      });
    }
    if (today && today.tempMax >= 42) {
      alerts.push({
        severity: 'warning',
        en: `Extreme heat advisory (${Math.round(today.tempMax)}°C). Irrigate early morning or late evening.`,
        ur: `شدید گرمی کا امکان (${Math.round(today.tempMax)}°C)۔ آبپاشی صبح سویرے یا شام کو کریں۔`,
      });
    }

    const payload = {
      location: { lat, lon, city },
      updatedAt: new Date().toISOString(),
      provider: {
        name: 'Open-Meteo',
        url: 'https://open-meteo.com/',
        licenseNote: 'Free non-commercial tier — verify commercial API licensing before monetization.',
      },
      current: {
        temp: Number(raw.current?.temperature_2m ?? 0),
        feelsLike: Number(raw.current?.apparent_temperature ?? 0),
        humidity: Number(raw.current?.relative_humidity_2m ?? 0),
        precipitation: Number(raw.current?.precipitation ?? 0),
        windSpeed: Number(raw.current?.wind_speed_10m ?? 0),
        rainProbToday: today?.rainProbMax ?? hourly[0]?.rainProb ?? 0,
        sunrise: today?.sunrise ?? '',
        sunset: today?.sunset ?? '',
        condition: currentDesc,
      },
      hourly,
      daily,
      alerts,
      cached: false,
    };

    weatherCache.set(cacheKey, { timestamp: Date.now(), data: payload });
    res.json(payload);
  } catch (err) {
    if (cached) {
      res.json({
        ...(cached.data as object),
        cached: true,
        stale: true,
        error: 'Live weather update failed; showing last cached reading.',
      });
      return;
    }
    const message = err instanceof Error ? err.message : 'Unable to fetch live weather data.';
    res.status(502).json({ error: message });
  }
});

const CropDoctorRequestSchema = z.object({
  imageBase64: z.string().min(50).max(8_000_000),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  cropType: z.string().min(1).max(80),
  language: z.enum(['ur', 'en', 'pa', 'skr']).default('ur'),
  notes: z.string().max(500).optional(),
});

const LANGUAGE_LABELS: Record<string, string> = {
  ur: 'Urdu (اردو script, natural Pakistani farmer phrasing)',
  en: 'English',
  pa: 'Punjabi (Shahmukhi script used in Punjab, Pakistan)',
  skr: 'Saraiki (Saraiki/Shahmukhi script used in South Punjab, Pakistan)',
};

app.post('/api/ai/crop-doctor', async (req, res) => {
  if (!checkRateLimit(`doctor:${getClientKey(req)}`, 15, 60_000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute before analyzing another photo.' });
    return;
  }

  const parsed = CropDoctorRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid crop doctor request payload.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Crop Doctor is currently unavailable because GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const { imageBase64, mimeType, cropType, language, notes } = parsed.data;
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const imgBuf = Buffer.from(cleanBase64.slice(0, 32), 'base64');
  const isJpeg = imgBuf[0] === 0xff && imgBuf[1] === 0xd8;
  const isPng = imgBuf[0] === 0x89 && imgBuf[1] === 0x50 && imgBuf[2] === 0x4e && imgBuf[3] === 0x47;
  const isWebp = imgBuf.subarray(0, 4).toString('ascii') === 'RIFF';
  if ((mimeType === 'image/jpeg' && !isJpeg) || (mimeType === 'image/png' && !isPng) || (mimeType === 'image/webp' && !isWebp)) {
    res.status(400).json({ error: 'Uploaded file bytes do not match the declared image format.' });
    return;
  }

  const systemInstruction = `You are Aasan Kisaan's agricultural crop inspection assistant for farmers in Pakistan.
Respond strictly in ${LANGUAGE_LABELS[language]}.
Rules:
1. Analyze ONLY visible symptoms in the provided photograph.
2. NEVER claim diagnosis is 100% guaranteed. If the photo is blurry, unclear, dark, or does not clearly show a crop/leaf, set confidence to "uncertain" and explain why honestly.
3. NEVER recommend dangerous or specific chemical pesticide/fungicide dosage rates. Always direct farmers to verify any chemical or fertilizer recommendation with their local Agriculture Extension Officer (محکمہ زراعت توسیع) or certified agronomist.
4. Return concise, practical, farmer-friendly structured JSON matching the exact schema.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: `Selected crop type: ${cropType}. Farmer notes: ${notes || 'None provided'}. Inspect this image and provide a structured agricultural observation report.`,
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            cropName: { type: 'string' },
            possibleDisease: { type: 'string' },
            confidence: { type: 'string', enum: ['low', 'medium', 'high', 'uncertain'] },
            visibleSymptoms: { type: 'array', items: { type: 'string' } },
            possibleCauses: { type: 'array', items: { type: 'string' } },
            preventiveMeasures: { type: 'array', items: { type: 'string' } },
            nextSteps: { type: 'array', items: { type: 'string' } },
            whenToConsultExpert: { type: 'string' },
            uncertaintyNote: { type: 'string' },
          },
          required: [
            'cropName',
            'possibleDisease',
            'confidence',
            'visibleSymptoms',
            'possibleCauses',
            'preventiveMeasures',
            'nextSteps',
            'whenToConsultExpert',
            'uncertaintyNote',
          ],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'No analysis returned from Gemini.' });
      return;
    }

    const result = JSON.parse(text);
    res.json({
      ...result,
      disclaimer:
        language === 'ur'
          ? 'یہ تجزیہ صرف ابتدائی مشاہدے کے لیے ہے، حتمی تشخیص نہیں۔ کسی بھی زرعی دوا یا کھاد کے استعمال سے پہلے مقامی زرعی ماہر سے مشورہ کریں۔'
          : 'This observation is preliminary guidance only and not a guaranteed diagnosis. Consult a qualified local agriculture expert before applying pesticides or fertilizer doses.',
      analyzedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Crop Doctor Gemini error:', err);
    const msg = err instanceof Error ? err.message : 'Unable to analyze crop image right now.';
    res.status(502).json({ error: msg });
  }
});

const AssistantRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  language: z.enum(['ur', 'en', 'pa', 'skr']).default('ur'),
  locationLabel: z.string().max(120).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
});

app.post('/api/ai/assistant', async (req, res) => {
  if (!checkRateLimit(`assistant:${getClientKey(req)}`, 25, 60_000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute before sending another question.' });
    return;
  }

  const parsed = AssistantRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid assistant request payload.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Kisaan Assistant is currently unavailable because GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const { message, language, locationLabel, history = [] } = parsed.data;

  const systemInstruction = `You are "Aasan Kisaan Assistant", an honest and practical agricultural advisor for Pakistani farmers.
Always reply in ${LANGUAGE_LABELS[language]}.
Your core honesty rules:
1. Classify every answer's guidanceType honestly as:
   - "verified": well-established standard agronomic facts (e.g., unit conversions, Rabi/Kharif seasons, soil testing basics).
   - "general": practical farming guidance that still varies by local soil/variety/weather.
   - "uncertain": questions requiring live data you do not have (today's mandi rates, breaking weather, government subsidy announcements, exact pesticide doses, medical emergencies).
2. NEVER fabricate live mandi prices, government subsidy notifications, scientific citations, or exact chemical dosages.
3. For chemical, pesticide, veterinary, or medical questions, always set suggestExpert=true and recommend consulting a local Agriculture Extension Officer or qualified expert.
4. Context: Farmer location is ${locationLabel || 'Pakistan'}.`;

  const conversationText = [
    ...history.map((h) => `${h.role === 'user' ? 'Farmer' : 'Assistant'}: ${h.text}`),
    `Farmer: ${message}`,
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: conversationText,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string' },
            guidanceType: { type: 'string', enum: ['verified', 'general', 'uncertain'] },
            caveats: { type: 'array', items: { type: 'string' } },
            suggestExpert: { type: 'boolean' },
          },
          required: ['answer', 'guidanceType', 'caveats', 'suggestExpert'],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'No response returned from Gemini.' });
      return;
    }

    const result = JSON.parse(text);
    res.json({
      ...result,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Assistant Gemini error:', err);
    const msg = err instanceof Error ? err.message : 'Unable to generate an answer right now.';
    res.status(502).json({ error: msg });
  }
});

async function start() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aasan Kisaan server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
