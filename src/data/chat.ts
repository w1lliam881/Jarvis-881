import { useCallback, useEffect, useRef, useState } from 'react';
import type { AgentMessage, ChatThread } from '../domain/agents';
import { store } from './store';

// Chatten med agenterna. Med Supabase ligger den i tabellen agent_messages (agenterna svarar när de jobbar).
// Utan Supabase (förhandsvisning) sparas den bara i den här webbläsaren så att man kan prova telefonen.
const LOCAL_KEY = 'jarvis-agent-chat';

function readLocal(): AgentMessage[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? sessionStorage.getItem(LOCAL_KEY) ?? '[]') as AgentMessage[];
  } catch {
    return [];
  }
}
function writeLocal(m: AgentMessage[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(m.slice(-300)));
  } catch {
    /* privat läge: bara i minnet */
  }
}

const SEEN_KEY = 'jarvis-chat-seen';
export function seenAt(thread: ChatThread): string | null {
  try {
    return (JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}') as Record<string, string>)[thread] ?? null;
  } catch {
    return null;
  }
}
export function markSeen(thread: ChatThread) {
  try {
    const all = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}') as Record<string, string>;
    all[thread] = new Date().toISOString();
    localStorage.setItem(SEEN_KEY, JSON.stringify(all));
  } catch {
    /* ingen lagring */
  }
}

/**
 * Chatten med agenterna. Första hämtningen tar de 400 senaste meddelandena; sedan hämtas bara nya meddelanden
 * var 30:e sekund (när sidan syns), och allt hämtas om var 5:e minut så att godkännanden från andra enheter syns.
 * poll: false = hämta en gång (t.ex. morgonpopupen), ingen uppdatering i bakgrunden.
 */
export function useAgentChat(opts: { poll?: boolean } = {}) {
  const poll = opts.poll !== false;
  const chat = store().backend.agentChat;
  const [msgs, setMsgs] = useState<AgentMessage[] | null>(null);
  const [err, setErr] = useState('');
  const latest = useRef('');
  const lastFull = useRef(0);
  const load = useCallback(
    async (full = true) => {
      if (!chat) {
        setMsgs(readLocal());
        return;
      }
      try {
        const doFull = full || !latest.current || Date.now() - lastFull.current > 5 * 60_000;
        const got = await chat.list(doFull ? 400 : 100, doFull ? undefined : latest.current);
        if (doFull) {
          lastFull.current = Date.now();
          setMsgs(got);
        } else if (got.length) {
          setMsgs((cur) => {
            const have = new Set((cur ?? []).map((m) => m.id));
            return [...got.filter((m) => !have.has(m.id)), ...(cur ?? [])];
          });
        }
        for (const m of got) if (m.at > latest.current) latest.current = m.at;
        setErr('');
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
        setMsgs((m) => m ?? []);
      }
    },
    [chat],
  );
  useEffect(() => {
    void load(true);
    if (!poll) return;
    const t = setInterval(() => document.visibilityState === 'visible' && void load(false), 30000);
    return () => clearInterval(t);
  }, [load, poll]);

  const send = async (thread: ChatThread, body: string, replyTo: string | null = null): Promise<string | null> => {
    const text = body.trim();
    if (!text) return null;
    if (!chat) {
      const m: AgentMessage = { id: `local-${Date.now()}`, at: new Date().toISOString(), thread, sender: 'du', author: null, body: text, kind: 'chatt', status: null, replyTo };
      const next = [...readLocal(), m];
      writeLocal(next);
      setMsgs(next);
      return null;
    }
    try {
      await chat.send(thread, text, replyTo);
      await load();
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };

  const decide = async (id: string, status: 'godkänd' | 'avvisad'): Promise<string | null> => {
    if (!chat) {
      if (readLocal().find((m) => m.id === id)?.status !== 'väntar') return 'Förslaget är redan besvarat.';
      const next = readLocal().map((m) => (m.id === id ? { ...m, status } : m));
      writeLocal(next);
      setMsgs(next);
      return null;
    }
    try {
      await chat.decide(id, status);
      await load();
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };

  return { msgs, err, reload: load, send, decide, shared: !!chat };
}
