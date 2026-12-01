import type {
  AiChatHistoryTurn,
  AiConciergeContext,
  AiConciergeResponse,
} from '@/types/ai';
import {
  buildServerGroundingPacket,
  planLocalAgentActions,
  runAgentActions,
  type AgentActionRequest,
  type ExecutedAgentState,
} from '@/engines/ai/agentTools';

interface ServerAiChatPayload {
  configured?: boolean;
  mode?: 'gemini' | 'local-rag';
  reply?: string;
  actions?: AgentActionRequest[];
}

function buildLocalNarrative(
  userMessage: string,
  executed: ExecutedAgentState
): string {
  const parts: string[] = [];

  if (executed.savedPlaceIds.length > 0 && executed.places[0]) {
    parts.push(
      `Saved **${executed.places[0].name}** (${executed.places[0].city}, ${executed.places[0].stateName}) to your Saved Places shortlist.`
    );
  }

  if (executed.generatedItinerary) {
    const itin = executed.generatedItinerary;
    const stopCount = itin.days.reduce(
      (sum, d) => sum + d.slots.filter((s) => s.kind === 'place').length,
      0
    );
    const budgetText = executed.budgetEstimate
      ? ` Estimated budget: **₹${executed.budgetEstimate.totalInr.toLocaleString('en-IN')}** total (~₹${executed.budgetEstimate.perPersonInr.toLocaleString('en-IN')}/person).`
      : '';

    parts.push(
      `Built your **${itin.title}** from **${itin.fromCity}** (${itin.daysCount}D / ${itin.nightsCount}N, ${itin.pace} pace) with **${stopCount} timed sightseeing stops** and local transit buffers.${budgetText}`
    );

    const dayHighlights = itin.days
      .slice(0, 3)
      .map((d) => {
        const names = d.slots
          .filter((s) => s.kind === 'place')
          .map((s) => s.title)
          .join(' → ');
        return `• **Day ${d.dayNumber}:** ${names || 'Arrival & leisure'}`;
      })
      .join('\n');
    if (dayHighlights) parts.push(dayHighlights);
  } else if (executed.places.length > 0) {
    const names = executed.places
      .slice(0, 4)
      .map(
        (p) =>
          `• **${p.name}** (${p.city}) — ${p.bestMonthsLabel}, ${
            p.entryFeeIndian === 0 ? 'Free' : `₹${p.entryFeeIndian}`
          }, open ${p.openingHours}`
      )
      .join('\n');
    parts.push(`Here are top verified spots matching *"${userMessage.trim()}"*:\n${names}`);
  }

  if (executed.stateGuide) {
    const g = executed.stateGuide;
    parts.push(
      `**${g.name} Logistics:** Best visited **${g.bestMonthsLabel}**. Nearest air hub: ${g.airport}. Railhead: ${g.railhead}. Must-try food: ${g.foods.slice(0, 3).join(', ')}.`
    );
  }

  if (executed.stays.length > 0 && !executed.generatedItinerary) {
    const stayLines = executed.stays
      .map(
        (s) =>
          `• **${s.name}** (${s.type}, ${s.city}) — ₹${s.pricePerNightInr.toLocaleString('en-IN')}/night · ★ ${s.rating}`
      )
      .join('\n');
    parts.push(`**Recommended Stays & Inns:**\n${stayLines}`);
  }

  if (parts.length === 0) {
    return 'I checked our 551-place India catalog. Try asking for a destination, vibe (e.g. beaches, heritage forts, tea hills), or say *"Plan a 3-day Jaipur trip from Delhi"*.';
  }

  return parts.join('\n\n');
}

function buildFollowUps(executed: ExecutedAgentState): string[] {
  if (executed.generatedItinerary) {
    const dest = executed.generatedItinerary.destinations[0] || 'Jaipur';
    return [
      `Switch ${dest} to budget stays`,
      `Best local food in ${dest}?`,
      `How to reach ${dest} by rail or air?`,
    ];
  }
  if (executed.places.length > 0) {
    const first = executed.places[0];
    return [
      `Plan a 3-day ${first.city} trip`,
      `Best stays in ${first.city}`,
      `Save ${first.name}`,
    ];
  }
  return [
    'Plan a 3-day Jaipur trip from Delhi',
    'Free spiritual spots in Varanasi',
    'Best Kerala backwater stays',
  ];
}

/**
 * Orchestrates Consumer AI requests across Vercel Gemini 3.8 Flash + local grounded Agentic RAG.
 * Automatically degrades cleanly to offline-capable Agentic RAG when offline or without an API key.
 */
export async function askItineroConcierge(
  message: string,
  history: AiChatHistoryTurn[],
  ctx: AiConciergeContext,
  toggleFavorite?: (placeId: string) => Promise<void>
): Promise<AiConciergeResponse> {
  const grounding = buildServerGroundingPacket(message, ctx);

  let serverPayload: ServerAiChatPayload | null = null;

  const isLocalHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const enableServerOnLocal = import.meta.env.VITE_ENABLE_SERVER_AI === 'true';
  const shouldProbeApi =
    (typeof navigator === 'undefined' || navigator.onLine !== false) &&
    (!isLocalHost || enableServerOnLocal);

  if (shouldProbeApi) {
    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history,
          context: ctx,
          grounding,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as ServerAiChatPayload;
        if (json.configured) {
          serverPayload = json;
        }
      }
    } catch {
      // Offline or Vercel proxy unreachable locally -> seamless local Agentic RAG fallback
    }
  }

  const actions =
    serverPayload?.actions && serverPayload.actions.length > 0
      ? serverPayload.actions
      : planLocalAgentActions(message, ctx);

  const executed = await runAgentActions(actions, ctx, toggleFavorite);
  const reply =
    serverPayload?.reply?.trim() || buildLocalNarrative(message, executed);

  return {
    mode: serverPayload ? 'gemini' : 'local-rag',
    reply,
    toolTraces: executed.toolTraces,
    places: executed.places,
    stays: executed.stays,
    stateGuide: executed.stateGuide,
    generatedItinerary: executed.generatedItinerary,
    budgetEstimate: executed.budgetEstimate,
    savedPlaceIds: executed.savedPlaceIds,
    followUps: buildFollowUps(executed),
  };
}
