import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { deviceId, fromShared, SPACE, supabase, TABLE, toShared, type CloudStatus } from './cloud';
import { setLang } from './i18n';
import { makeSeed, VERSION } from './seed';
import type { State } from './types';

const KEY = 'gurukul.state.v' + VERSION;

type Ctx = { state: State; ready: boolean; cloud: CloudStatus; update: (fn: (s: State) => State) => void; reset: () => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(() => makeSeed());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          try {
            const saved = JSON.parse(raw) as State;
            if (saved.version === VERSION) setState(saved);
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  // ---- Live cloud sync (only when Supabase keys are set) ----
  const [cloud, setCloud] = useState<CloudStatus>(supabase ? 'connecting' : 'off');
  const stateRef = useRef(state);
  stateRef.current = state;
  const synced = useRef(false); // first download done
  const fromRemote = useRef(false); // the next state change came from the cloud, so don't send it back
  const lastSent = useRef('');

  const push = useCallback(async (s: State) => {
    if (!supabase) return;
    const data = toShared(s);
    const json = JSON.stringify(data);
    if (json === lastSent.current) return;
    lastSent.current = json;
    const { error } = await supabase.from(TABLE).upsert({ id: SPACE, data, updated_by: deviceId, updated_at: new Date().toISOString() });
    if (error) setCloud('error');
  }, []);

  useEffect(() => {
    if (!ready || !supabase) return;
    const sb = supabase;
    let alive = true;
    const applyRemote = (data: any) => {
      if (!data || data.version !== VERSION) return false;
      lastSent.current = JSON.stringify(data);
      fromRemote.current = true;
      setState((s) => fromShared(s, data));
      return true;
    };
    (async () => {
      const { data, error } = await sb.from(TABLE).select('data').eq('id', SPACE).maybeSingle();
      if (!alive) return;
      if (error) return setCloud('error');
      if (!applyRemote(data?.data)) await push(stateRef.current);
      synced.current = true;
      setCloud('live');
    })();
    const ch = sb
      .channel('gurukul-' + SPACE)
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLE, filter: `id=eq.${SPACE}` }, (p: any) => {
        const row = p.new;
        if (!row || row.updated_by === deviceId) return;
        applyRemote(row.data);
      })
      .subscribe((st) => {
        if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') setCloud('error');
        else if (st === 'SUBSCRIBED' && synced.current) setCloud('live');
      });
    return () => {
      alive = false;
      sb.removeChannel(ch);
    };
  }, [ready, push]);

  useEffect(() => {
    if (!ready || !supabase || !synced.current) return;
    if (fromRemote.current) {
      fromRemote.current = false;
      return;
    }
    const t = setTimeout(() => push(stateRef.current), 300);
    return () => clearTimeout(t);
  }, [state, ready, push]);

  const update = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), []);
  const reset = useCallback(() => setState((s) => ({ ...makeSeed(), session: s.session })), []);
  setLang(state.settings.lang);
  const value = useMemo(() => ({ state, ready, cloud, update, reset }), [state, ready, cloud, update, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function useMe() {
  const { state } = useStore();
  return state.students.find((s) => s.id === state.session.studentId) ?? null;
}
