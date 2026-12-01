import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Bot,
  Calendar,
  Clock,
  Heart,
  IndianRupee,
  Loader2,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { askItineroConcierge } from '@/engines/ai/conciergeClient';
import { useAiStore, type AiChatMessage } from '@/stores/useAiStore';
import { usePlannerStore } from '@/stores/usePlannerStore';
import { useFavorites } from '@/hooks/useFavorites';
import { INDIA_REGIONS } from '@/lib/regions';
import { Button } from '@/components/ui/button';
import type { GeneratedItinerary } from '@/types/planner';

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-foreground">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return (
              <em key={pIdx} className="italic">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={pIdx}>{part}</span>;
        })}
      </p>
    );
  });
}

export function AiConciergeDrawer() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    isOpen,
    messages,
    lastMode,
    pendingPrompt,
    openDrawer,
    closeDrawer,
    consumePendingPrompt,
    appendMessage,
    setLastMode,
    clearMessages,
  } = useAiStore();

  const {
    fromCity,
    destinations,
    days,
    nights,
    budgetTier,
    pace,
    travellers,
    setFromCity,
    setDestinations,
    setDaysNights,
    setPace,
    setItinerary,
  } = usePlannerStore();

  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const routeContext = useMemo(() => {
    const stateMatch = location.pathname.match(/^\/states\/([^/]+)/);
    const placeMatch = location.pathname.match(/^\/places\/([^/]+)/);
    return {
      activeStateSlug: stateMatch?.[1],
      activePlaceSlug: placeMatch?.[1],
    };
  }, [location.pathname]);

  const starterChips = useMemo(() => {
    if (routeContext.activeStateSlug) {
      const region = INDIA_REGIONS.find((r) => r.slug === routeContext.activeStateSlug);
      const name = region?.name ?? routeContext.activeStateSlug;
      return [
        `Plan 4 days in ${name}`,
        `Best stays in ${name}`,
        `How to reach & local food in ${name}?`,
      ];
    }
    if (routeContext.activePlaceSlug) {
      const cleanName = routeContext.activePlaceSlug.replace(/-/g, ' ');
      return [
        `Save ${cleanName}`,
        `Plan a 3-day trip around ${destinations[0] || 'Jaipur'}`,
        `Recommend stays nearby`,
      ];
    }
    return [
      'Plan a 3-day Jaipur trip from Delhi',
      'Best Kerala backwaters & tea hills in December',
      'Free spiritual spots in Varanasi',
      'Recommend budget stays in Goa',
    ];
  }, [routeContext, destinations]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    appendMessage(userMsg);
    setInput('');
    setIsThinking(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await askItineroConcierge(
        trimmed,
        history,
        {
          currentPath: location.pathname,
          activeStateSlug: routeContext.activeStateSlug,
          activePlaceSlug: routeContext.activePlaceSlug,
          fromCity,
          destinations,
          days,
          nights,
          budgetTier,
          pace,
          travellers,
          favoriteIds,
        },
        toggleFavorite
      );

      setLastMode(res.mode);
      appendMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        payload: res,
      });
    } finally {
      setIsThinking(false);
    }
  };

  const sendMessageRef = useRef(sendMessage);
  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const prompt = consumePendingPrompt();
      if (prompt) {
        void sendMessageRef.current(prompt);
      }
    }
  }, [isOpen, pendingPrompt, consumePendingPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking, isOpen]);

  const handleLoadIntoPlanner = (itinerary: GeneratedItinerary) => {
    setFromCity(itinerary.fromCity);
    setDestinations(itinerary.destinations);
    setDaysNights(itinerary.daysCount, itinerary.nightsCount);
    setPace(itinerary.pace);
    setItinerary(itinerary);
    closeDrawer();
    navigate('/planner');
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating Concierge Trigger Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => openDrawer()}
          aria-label="Open Itinero AI Travel Concierge"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-paper shadow-[0_14px_34px_-10px_rgba(14,23,38,0.55)] ring-1 ring-white/15 transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-saffron text-ink">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>Ask Itinero AI</span>
        </button>
      )}

      {/* Slide-over Agentic RAG Concierge Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-sm"
          onClick={closeDrawer}
        >
          <aside
            role="dialog"
            aria-label="Itinero AI Travel Concierge"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-full sm:max-w-[460px] flex-col border-l border-border bg-background text-foreground shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron text-ink shadow-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-semibold truncate">
                      Itinero AI Concierge
                    </h2>
                    <span className="rounded-full bg-teal/15 px-2 py-0.5 text-[10px] font-semibold text-teal shrink-0">
                      {lastMode === 'gemini' ? 'Gemini + RAG' : 'Agentic RAG'}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-ink truncate">
                    Grounded across 551 places, 36 states &amp; live route tools
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearMessages}
                    aria-label="Clear conversation"
                    title="Reset conversation"
                    className="rounded-lg p-2 text-muted-ink hover:bg-muted hover:text-foreground"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close AI Concierge"
                  className="rounded-lg p-2 text-muted-ink hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-background"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
                      Agentic Travel Copilot
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      Ask me to discover places, check best months &amp; entry fees, find inns or
                      heritage stays, bookmark spots, or build a full timed itinerary straight into
                      your Trip Planner.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-ink">Try asking:</p>
                    <div className="flex flex-wrap gap-2">
                      {starterChips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => void sendMessage(chip)}
                          className="rounded-full border border-border bg-surface px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-saffron hover:bg-saffron/10"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    } space-y-2`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-ink text-paper rounded-br-sm'
                          : 'border border-border bg-surface text-muted-ink rounded-bl-sm'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p>{msg.text}</p>
                      ) : (
                        <div className="space-y-1">{renderFormattedText(msg.text)}</div>
                      )}
                    </div>

                    {/* Tool Traces */}
                    {msg.payload && msg.payload.toolTraces.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 max-w-[95%]">
                        {msg.payload.toolTraces.map((trace, idx) => (
                          <span
                            key={`${trace.tool}-${idx}`}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[10px] font-medium text-muted-ink"
                          >
                            <Wrench className="h-2.5 w-2.5 text-saffron" />
                            <span>{trace.label}:</span>
                            <span className="text-foreground">{trace.summary}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Generated Live Itinerary Card */}
                    {msg.payload?.generatedItinerary && (
                      <div className="w-full rounded-2xl border border-saffron/50 bg-surface p-3.5 shadow-sm space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                              Generated Itinerary
                            </p>
                            <h3 className="font-display text-base font-semibold text-foreground">
                              {msg.payload.generatedItinerary.title}
                            </h3>
                            <p className="text-xs text-muted-ink">
                              From {msg.payload.generatedItinerary.fromCity} ·{' '}
                              {msg.payload.generatedItinerary.daysCount}D /{' '}
                              {msg.payload.generatedItinerary.nightsCount}N
                            </p>
                          </div>
                          {msg.payload.budgetEstimate && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-saffron/20 px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums">
                              <IndianRupee className="h-3 w-3" />
                              {msg.payload.budgetEstimate.totalInr.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleLoadIntoPlanner(msg.payload!.generatedItinerary!)}
                          className="w-full rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90"
                        >
                          Load into Trip Planner
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}

                    {/* Grounded Catalog Place Cards */}
                    {msg.payload && msg.payload.places.length > 0 && (
                      <div className="w-full space-y-2">
                        {msg.payload.places.slice(0, 4).map((place) => {
                          const saved = isFavorite(place.id);
                          return (
                            <div
                              key={place.id}
                              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5 transition-colors hover:border-saffron/60"
                            >
                              <Link
                                to={`/places/${place.slug}`}
                                onClick={closeDrawer}
                                className="flex flex-1 items-center gap-3 min-w-0"
                              >
                                <img
                                  src={place.image}
                                  alt={place.name}
                                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta truncate">
                                    {place.city}, {place.stateName}
                                  </p>
                                  <p className="font-display text-sm font-semibold text-foreground truncate">
                                    {place.name}
                                  </p>
                                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-ink">
                                    <span className="inline-flex items-center gap-0.5">
                                      <Clock className="h-2.5 w-2.5" />
                                      {place.openingHours}
                                    </span>
                                    <span>·</span>
                                    <span>
                                      {place.entryFeeIndian === 0
                                        ? 'Free'
                                        : `₹${place.entryFeeIndian}`}
                                    </span>
                                  </div>
                                </div>
                              </Link>
                              <button
                                type="button"
                                aria-label={saved ? `Unsave ${place.name}` : `Save ${place.name}`}
                                onClick={() => void toggleFavorite(place.id)}
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  saved
                                    ? 'border-saffron bg-saffron text-ink'
                                    : 'border-border text-muted-ink hover:text-foreground'
                                }`}
                              >
                                <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Curated Stays Strip */}
                    {msg.payload && msg.payload.stays.length > 0 && (
                      <div className="w-full space-y-1.5">
                        {msg.payload.stays.slice(0, 2).map((stay) => (
                          <div
                            key={stay.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                                <BedDouble className="h-3.5 w-3.5 text-saffron shrink-0" />
                                <span className="truncate">{stay.name}</span>
                              </p>
                              <p className="text-[11px] text-muted-ink truncate">
                                {stay.type} · {stay.city} · ★ {stay.rating}
                              </p>
                            </div>
                            <span className="font-semibold text-foreground shrink-0 tabular-nums">
                              ₹{stay.pricePerNightInr.toLocaleString('en-IN')}/nt
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* State Guide Quick Link */}
                    {msg.payload?.stateGuide && (
                      <Link
                        to={`/states/${msg.payload.stateGuide.slug}`}
                        onClick={closeDrawer}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground hover:border-saffron"
                      >
                        <MapPin className="h-3 w-3 text-terracotta" />
                        Open full {msg.payload.stateGuide.name} State Guide →
                      </Link>
                    )}

                    {/* Follow-up Prompts */}
                    {msg.payload && msg.payload.followUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.payload.followUps.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => void sendMessage(f)}
                            className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-ink hover:border-saffron hover:text-foreground"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}

              {isThinking && (
                <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-xs text-muted-ink w-fit">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-saffron" />
                  <span>Searching 551 places &amp; planning route...</span>
                </div>
              )}
            </div>

            {/* Composer Input */}
            <form
              onSubmit={handleFormSubmit}
              className="border-t border-border bg-surface p-3 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about places, stays, or plan a trip..."
                aria-label="Ask Itinero AI"
                className="h-11 flex-1 min-w-0 rounded-full border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-saffron"
              />
              <Button
                type="submit"
                disabled={isThinking || !input.trim()}
                aria-label="Send message to Itinero AI"
                className="h-11 w-11 shrink-0 rounded-full bg-saffron p-0 text-ink hover:bg-saffron/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>

            {/* Footer hint */}
            <div className="border-t border-border/60 bg-background px-4 py-2 flex items-center justify-between text-[10px] text-muted-ink">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-saffron" />
                Active route: {fromCity} → {destinations.join(', ')} ({days}D)
              </span>
              <Link
                to="/planner"
                onClick={closeDrawer}
                className="font-semibold text-terracotta hover:underline"
              >
                View Planner
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
