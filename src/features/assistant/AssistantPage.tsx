import { MessageSquare, Send, ShieldAlert, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import type { DataSource } from '../../lib/schemas';
import { chatRepo, type ChatHistoryItem } from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

export function AssistantPage() {
  const { t, i18n } = useTranslation();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const [messages, setMessages] = useState<ChatHistoryItem[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRepo.getMessages().then(setMessages);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || streaming) return;

    setErrorMsg(null);
    setLastPrompt(trimmed);

    const userMsg: ChatHistoryItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setStreaming(true);

    const assistantId = `a-${Date.now()}`;
    let accumulated = '';
    let activeSource: DataSource = 'ai';

    try {
      const response = await fetch('/api/chat?stream=1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          language,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Assistant request failed.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          source: activeSource,
          createdAt: new Date().toISOString(),
        },
      ]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const payload = JSON.parse(jsonStr) as {
              type: string;
              text?: string;
              source?: DataSource;
            };
            if (payload.source) {
              activeSource = payload.source;
            }
            if (payload.type === 'chunk' && payload.text) {
              accumulated += payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: accumulated, source: activeSource }
                    : m,
                ),
              );
            }
          } catch {
            // ignore partial SSE chunks
          }
        }
      }

      const finalMessages: ChatHistoryItem[] = [
        ...nextHistory,
        {
          id: assistantId,
          role: 'assistant',
          content: accumulated || '...',
          source: activeSource,
          createdAt: new Date().toISOString(),
        },
      ];
      setMessages(finalMessages);
      await chatRepo.saveMessages(finalMessages);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach assistant.');
    } finally {
      setStreaming(false);
    }
  };

  const handleClear = async () => {
    await chatRepo.clear();
    setMessages([]);
    setErrorMsg(null);
  };

  const suggestedChips = [t('assistant.chip1'), t('assistant.chip2'), t('assistant.chip3')];

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('assistant.title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{t('assistant.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#D1D9CE] bg-white p-0.5">
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                i18n.changeLanguage('en');
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                language === 'en' ? 'bg-[#14532D] text-white' : 'text-[#4B5563]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('bn');
                i18n.changeLanguage('bn');
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                language === 'bn' ? 'bg-[#14532D] text-white' : 'text-[#4B5563]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={handleClear}
            disabled={messages.length === 0 || streaming}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#DC2626] disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('assistant.clearChat')}</span>
          </button>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="rounded-xl border border-[#D1D9CE] bg-[#F1F5EE] px-4 py-2.5 text-xs text-[#1F2937] flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-[#14532D] shrink-0" aria-hidden="true" />
        <span>{t('assistant.safetyNote')}</span>
      </div>

      {/* Chat Transcript Card */}
      <div className="agri-card flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-6">
              <div className="h-12 w-12 rounded-full bg-[#F1F5EE] text-[#14532D] flex items-center justify-center">
                <MessageSquare className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-md">
                <h2 className="font-display text-base font-semibold text-[#1F2937]">
                  {language === 'bn'
                    ? 'কৃষি বিষয়ে যেকোনো প্রশ্ন করুন'
                    : 'Ask a Bangladesh farming question'}
                </h2>
                <p className="text-xs text-[#4B5563]">
                  {language === 'bn'
                    ? 'নিচের নমুনা প্রশ্নগুলোর যেকোনোটিতে ক্লিক করুন অথবা আপনার প্রশ্ন লিখুন।'
                    : 'Choose a suggested topic below or type your own seasonal, soil, or irrigation question.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                {suggestedChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="rounded-lg border border-[#D1D9CE] bg-[#F8FAF5] px-3 py-2 text-xs text-left font-medium text-[#14532D] hover:bg-[#DCFCE7] transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#14532D] text-white'
                      : 'bg-[#F8FAF5] border border-[#E2E8DF] text-[#1F2937]'
                  }`}
                >
                  {msg.role === 'assistant' && msg.source && (
                    <div className="mb-1.5">
                      <DataSourceBadge source={msg.source} />
                    </div>
                  )}
                  {msg.content || (streaming ? '...' : '')}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {errorMsg && (
          <div className="px-4 pb-2">
            <ErrorState
              message={errorMsg}
              onRetry={() => lastPrompt && sendMessage(lastPrompt)}
            />
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-[#E2E8DF] p-3 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('assistant.placeholder')}
            aria-label={t('assistant.placeholder')}
            disabled={streaming}
            className="flex-1 rounded-lg border border-[#D1D9CE] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          />
          <button
            type="submit"
            disabled={!input.trim() || streaming}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4223] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t('assistant.send')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
