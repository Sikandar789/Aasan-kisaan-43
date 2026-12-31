import { useState, useRef } from 'react';
import { MessageSquare, Send, Mic, MicOff, AlertTriangle } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { ChatMessage } from '../types';

interface AssistantViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  locationLabel: string;
  messages: ChatMessage[];
  onAppendMessages: (msgs: ChatMessage[]) => Promise<void> | void;
}

const SUGGESTED_QUESTIONS: Record<AppLanguage, string[]> = {
  ur: [
    'گندم کی بوائی کا بہترین وقت کیا ہے؟',
    'کپاس میں پانی کی بچت کے لیے کون سے طریقے بہتر ہیں؟',
    'کھاد ڈالنے سے پہلے مٹی کا ٹیسٹ کیوں ضروری ہے؟',
  ],
  en: [
    'What is the ideal sowing window for wheat in Punjab?',
    'How can I save irrigation water on cotton?',
    'Why should I do a soil test before applying fertilizer?',
  ],
  pa: [
    'کنک بیجݨ دا ودھیا ویلا کیہڑا اے؟',
    'مٹی دا ٹیسٹ کھاد توں پہلے کیوں ضروری اے؟',
  ],
  skr: [
    'کݨک راہݨ دا چنگا ویلھا کیہڑا ہے؟',
    'کھاد پاون توں پہلے زمین دا ٹیسٹ کیوں ضروری ہے؟',
  ],
};

interface SpeechRec {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AssistantView({
  language,
  t,
  locationLabel,
  messages,
  onAppendMessages,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;
    setInput('');
    setError(null);
    setLoading(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          locationLabel,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Assistant unavailable.');
      }
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        guidanceType: data.guidanceType || 'general',
        caveats: Array.isArray(data.caveats) ? data.caveats : [],
        suggestExpert: Boolean(data.suggestExpert),
        createdAt: data.createdAt || new Date().toISOString(),
      };
      await onAppendMessages([userMsg, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach AI Kisaan Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setError(language === 'en' ? 'Voice input is not supported in this browser.' : 'یہ براؤزر وائس ان پٹ کو سپورٹ نہیں کرتا۔');
      return;
    }
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new Ctor();
    rec.lang = language === 'en' ? 'en-PK' : 'ur-PK';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const guidanceLabel = (type?: string) => {
    if (type === 'verified') return t.guidanceVerified;
    if (type === 'uncertain') return t.guidanceUncertain;
    return t.guidanceGeneral;
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <MessageSquare className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.assistantTitle}</span>
        </h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">{t.assistantSubtitle}</p>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS[language].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="min-h-[38px] px-3.5 py-2 rounded-xl ak-surface border text-xs sm:text-sm hover:border-[#176B3A] dark:hover:border-[#A5C957] transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <section className="ak-surface border rounded-2xl p-5 min-h-[360px] max-h-[520px] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#526157] dark:text-[#9CB0A2]">
            {language === 'en'
              ? 'Ask a question above or type below to start chatting with Aasan Kisaan Assistant.'
              : 'بات چیت شروع کرنے کے لیے اوپر موجود کوئی سوال منتخب کریں یا نیچے لکھیں۔'}
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#176B3A] text-white'
                    : 'bg-[#EFF2E6] dark:bg-[#1E2C23] text-[#202B23] dark:text-[#ECF2ED]'
                }`}
              >
                {m.role === 'assistant' && m.guidanceType && (
                  <div className="text-xs font-medium text-[#176B3A] dark:text-[#A5C957] mb-1">
                    {guidanceLabel(m.guidanceType)}
                    {m.suggestExpert
                      ? ` · ${language === 'en' ? 'Consult local expert recommended' : 'مقامی زرعی ماہر سے مشورہ ضروری'}`
                      : ''}
                  </div>
                )}
                <p>{m.text}</p>
                {m.caveats && m.caveats.length > 0 && (
                  <ul className="mt-2 pt-2 border-t border-[#DCE2D3] dark:border-[#283A2F] text-xs text-[#526157] dark:text-[#9CB0A2] list-disc list-inside space-y-0.5">
                    {m.caveats.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                )}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="text-sm text-[#526157] dark:text-[#9CB0A2]">{t.loading}</div>
        )}
      </section>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={t.voiceInput}
          className={`min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
            listening
              ? 'bg-red-600 text-white border-red-600'
              : 'ak-surface hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]'
          }`}
        >
          {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.askPlaceholder}
          className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl ak-surface border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B3A]"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>{t.send}</span>
        </button>
      </form>
    </div>
  );
}
