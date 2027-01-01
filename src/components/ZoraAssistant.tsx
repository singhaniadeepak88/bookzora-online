import { FormEvent, PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, GripVertical, Send, X } from 'lucide-react';
import { RouteItem } from '../data/routes';
import { CorridorSlug } from '../data/southAsiaRoutes';
import { LanguageCode } from '../utils/i18n';
import {
  getZoraReply,
  getZoraWelcomeMessage,
  ZORA_QUICK_SUGGESTIONS,
  ZoraAction,
  ZoraMessage,
} from '../utils/zoraHelper';

interface ZoraAssistantProps {
  language?: LanguageCode;
  onSelectRoute: (route: RouteItem) => void;
  onOpenGuide: (slug: CorridorSlug) => void;
  onOpenClaims: () => void;
  onFocusSearch: () => void;
}

interface LauncherPosition {
  x: number;
  y: number;
}

const POSITION_STORAGE_KEY = 'bookzora_zora_pos';
const LAUNCHER_HEIGHT = 54;
const LAUNCHER_EST_WIDTH = 148;
const VIEWPORT_MARGIN = 10;
const DRAG_THRESHOLD_PX = 6;

const PEEK_PROMPTS = [
  'Namaste! Need flight help?',
  'Try: London to Delhi',
  'Drag me anywhere on screen',
  'Check delayed flight claims',
];

function clampPosition(pos: LauncherPosition): LauncherPosition {
  if (typeof window === 'undefined') return pos;
  const maxX = Math.max(VIEWPORT_MARGIN, window.innerWidth - LAUNCHER_EST_WIDTH - VIEWPORT_MARGIN);
  const maxY = Math.max(VIEWPORT_MARGIN, window.innerHeight - LAUNCHER_HEIGHT - VIEWPORT_MARGIN);
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN, pos.x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN, pos.y), maxY),
  };
}

function getDefaultPosition(): LauncherPosition | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = sessionStorage.getItem(POSITION_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<LauncherPosition>;
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        return clampPosition({ x: parsed.x, y: parsed.y });
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function ZoraMascot({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0 pointer-events-none"
    >
      <path
        d="M11 23C11 15.268 16.82 9 24 9C31.18 9 37 15.268 37 23"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <rect x="7" y="21" width="6" height="10" rx="3" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="35" y="21" width="6" height="10" rx="3" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="11.5" fill="#FFFFFF" />
      <rect x="16" y="19.5" width="16" height="7.5" rx="3.75" fill="#0F172A" />
      <circle cx="20.5" cy="23.2" r="1.7" fill="#38BDF8" />
      <circle cx="27.5" cy="23.2" r="1.7" fill="#38BDF8" />
      <path
        d="M21 29.8C22.2 31.1 25.8 31.1 27 29.8"
        stroke="#4F46E5"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M36 28.5C34.5 31.8 31.5 33.2 28.5 33.2"
        stroke="#E0F2FE"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="28" cy="33.2" r="1.6" fill="#FDE047" />
    </svg>
  );
}

export function ZoraAssistant({
  language = 'en',
  onSelectRoute,
  onOpenGuide,
  onOpenClaims,
  onFocusSearch,
}: ZoraAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ZoraMessage[]>(() => [
    getZoraWelcomeMessage(language),
  ]);
  const [peekVisible, setPeekVisible] = useState(false);
  const [peekIndex, setPeekIndex] = useState(0);
  const [hasOpened, setHasOpened] = useState(false);
  const [position, setPosition] = useState<LauncherPosition | null>(() =>
    getDefaultPosition()
  );
  const [isDragging, setIsDragging] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const skipNextClickRef = useRef(false);

  // Update untouched welcome greeting when site language changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [getZoraWelcomeMessage(language)];
      }
      return prev;
    });
  }, [language]);

  // Keep dragged launcher safely inside viewport on resize/rotation
  useEffect(() => {
    function handleResize() {
      setPosition((prev) => (prev ? clampPosition(prev) : null));
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Gentle peek greeting cycle while closed & not dragging
  useEffect(() => {
    if (open || hasOpened || isDragging) {
      setPeekVisible(false);
      return;
    }

    let timer: number | undefined;
    let active = true;

    const scheduleShow = (delay: number, nextIdx: number) => {
      timer = window.setTimeout(() => {
        if (!active) return;
        setPeekIndex(nextIdx);
        setPeekVisible(true);
        scheduleHide(4600, (nextIdx + 1) % PEEK_PROMPTS.length);
      }, delay);
    };

    const scheduleHide = (delay: number, nextIdx: number) => {
      timer = window.setTimeout(() => {
        if (!active) return;
        setPeekVisible(false);
        scheduleShow(8500, nextIdx);
      }, delay);
    };

    scheduleShow(2200, 0);

    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [open, hasOpened, isDragging]);

  function handlePointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = wrapperRef.current?.getBoundingClientRect();
    const currentX = position ? position.x : (rect?.left ?? window.innerWidth - LAUNCHER_EST_WIDTH - 16);
    const currentY = position ? position.y : (rect?.top ?? window.innerHeight - LAUNCHER_HEIGHT - 20);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: currentX,
      originY: currentY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

    if (!state.moved) {
      state.moved = true;
      setIsDragging(true);
      setPeekVisible(false);
    }

    const next = clampPosition({
      x: state.originX + dx,
      y: state.originY + dy,
    });
    setPosition(next);
  }

  function handlePointerEnd(e: ReactPointerEvent<HTMLButtonElement>) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragStateRef.current = null;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (state.moved) {
      skipNextClickRef.current = true;
      setIsDragging(false);
      setPosition((current) => {
        if (current) {
          try {
            sessionStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(current));
          } catch {
            // ignore storage errors
          }
        }
        return current;
      });
    }
  }

  function handleToggle() {
    if (skipNextClickRef.current) {
      skipNextClickRef.current = false;
      return;
    }
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setHasOpened(true);
        setPeekVisible(false);
      }
      return next;
    });
  }

  function sendQuery(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = getZoraReply(trimmed, language);
    const stamp = Date.now();

    setMessages((prev) => [
      ...prev,
      { id: `u-${stamp}`, sender: 'user', text: trimmed },
      {
        id: `z-${stamp + 1}`,
        sender: 'zora',
        text: reply.text,
        actions: reply.actions,
      },
    ]);
    setInput('');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendQuery(input);
  }

  function handleAction(action: ZoraAction) {
    setOpen(false);
    if (action.type === 'route') {
      onSelectRoute(action.route);
    } else if (action.type === 'guide') {
      onOpenGuide(action.slug);
    } else if (action.type === 'claims') {
      onOpenClaims();
    } else if (action.type === 'search') {
      onFocusSearch();
    }
  }

  // Flip chat dialog & peek bubble smartly based on where the user dragged Zora
  const isNearLeft =
    typeof window !== 'undefined' && position
      ? position.x + LAUNCHER_EST_WIDTH / 2 < window.innerWidth / 2
      : false;
  const isNearTop =
    typeof window !== 'undefined' && position
      ? position.y < window.innerHeight * 0.42
      : false;

  const wrapperStyle = position
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : undefined;

  return (
    <div
      ref={wrapperRef}
      style={wrapperStyle}
      className={`fixed z-40 ${position ? '' : 'end-4 bottom-5'}`}
    >
      {/* Chat dialog anchored smartly around the launcher position */}
      {open && (
        <section
          role="dialog"
          aria-label="Zora travel assistant"
          className={`absolute ${isNearTop ? 'top-[calc(100%+12px)]' : 'bottom-[calc(100%+12px)]'} ${
            isNearLeft ? 'left-0' : 'right-0'
          } flex h-[min(460px,68dvh)] w-[calc(100vw-1.5rem)] max-w-[360px] flex-col overflow-hidden rounded-[22px] border border-[#CBD5E1] bg-white shadow-[0_18px_48px_rgba(15,23,42,0.22)]`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#312E81] via-[#4F46E5] to-[#0891B2] px-4 py-3 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                <ZoraMascot size={32} />
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold leading-tight tracking-[-0.01em] text-white">
                  Zora
                </p>
                <p className="text-[11px] font-medium text-white/85 leading-tight truncate">
                  bookzora.online Travel Assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Zora assistant"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4.5 w-4.5" strokeWidth={2.2} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-[#F8FAFC]"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-[1.5] ${
                      isUser
                        ? 'rounded-br-md bg-gradient-to-r from-[#4F46E5] to-[#0B5ED7] text-white font-medium'
                        : 'rounded-bl-md bg-white text-[#1E293B] border border-[#E2E8F0] shadow-[0_1px_4px_rgba(15,23,42,0.04)]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.actions.map((action) => (
                        <button
                          key={action.label}
                          type="button"
                          onClick={() => handleAction(action)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1.5 text-[12px] font-semibold text-[#4338CA] hover:bg-[#4F46E5] hover:text-white hover:border-[#4F46E5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                        >
                          <span>{action.label}</span>
                          <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.3} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {messages.length === 1 && (
              <div className="pt-1">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">
                  Quick help
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ZORA_QUICK_SUGGESTIONS.map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => sendQuery(label)}
                      className="rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#334155] hover:border-[#4F46E5] hover:text-[#4338CA] transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white px-3 py-2.5 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in any language..."
              aria-label="Ask Zora a travel question"
              className="h-9 flex-1 min-w-0 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0891B2] text-white hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <Send className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </form>
        </section>
      )}

      {/* Peek greeting speech bubble */}
      {!open && peekVisible && (
        <button
          type="button"
          onClick={handleToggle}
          className={`bookzora-zora-peek absolute ${
            isNearTop ? 'top-[calc(100%+10px)]' : 'bottom-[calc(100%+10px)]'
          } ${
            isNearLeft ? 'left-0 rounded-bl-sm' : 'right-0 rounded-br-sm'
          } flex items-center gap-2 rounded-2xl border border-[#C7D2FE] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#1E293B] shadow-[0_10px_28px_rgba(79,70,229,0.22)] hover:border-[#4F46E5] transition-colors cursor-pointer`}
        >
          <span
            aria-hidden="true"
            className="inline-block text-[15px] leading-none bookzora-zora-wave"
          >
            👋
          </span>
          <span className="whitespace-nowrap">{PEEK_PROMPTS[peekIndex]}</span>
        </button>
      )}

      {/* Floating draggable Zora mascot launcher */}
      <div className={`relative ${isDragging ? '' : 'bookzora-zora-launcher'}`}>
        {!open && !isDragging && (
          <span
            aria-hidden="true"
            className="bookzora-zora-ring pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4]"
          />
        )}
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={handleToggle}
          aria-expanded={open}
          aria-label={open ? 'Close Zora travel assistant' : 'Ask or drag Zora travel assistant'}
          className={`relative inline-flex h-[54px] items-center gap-1.5 rounded-full border-2 border-white/90 bg-gradient-to-r from-[#4338CA] via-[#4F46E5] to-[#06B6D4] ps-2 pe-3.5 text-white shadow-[0_10px_30px_rgba(79,70,229,0.45)] hover:brightness-110 transition-all select-none touch-none ${
            isDragging ? 'cursor-grabbing scale-[1.04]' : 'cursor-grab active:cursor-grabbing'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2`}
        >
          {open ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
              <X className="h-5 w-5" strokeWidth={2.3} />
            </span>
          ) : (
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
              <ZoraMascot size={32} />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-[#4ADE80] ring-2 ring-[#4F46E5]"
              />
            </span>
          )}
          <span className="flex flex-col items-start leading-none">
            <span className="text-[13.5px] font-extrabold tracking-[-0.01em] whitespace-nowrap">
              {open ? 'Close' : 'Ask Zora'}
            </span>
            {!open && (
              <span className="mt-0.5 text-[10px] font-medium text-white/85 whitespace-nowrap">
                Travel Help
              </span>
            )}
          </span>
          {!open && (
            <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-60" strokeWidth={2.2} />
          )}
        </button>
      </div>
    </div>
  );
}
