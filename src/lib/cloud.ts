import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import type { State } from './types';

/**
 * Live sync through Supabase. Put your project's URL and public (anon) key in the .env file:
 *   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
 * Without them the app works on one phone only, exactly as before.
 */
const URL_ = process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY_ = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const cloudEnabled = !!(URL_ && KEY_);
export const supabase = cloudEnabled ? createClient(URL_!, KEY_!, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

/** One shared record for the whole Gurukul. */
export const SPACE = 'gurukul-demo';
export const TABLE = 'gurukul_state';
export const deviceId = Math.random().toString(36).slice(2) + Date.now().toString(36);

export type CloudStatus = 'off' | 'connecting' | 'live' | 'error';

/** What is shared between phones: everything except who is signed in here and this phone's own preferences. */
export function toShared(s: State) {
  const { session: _session, ...rest } = s;
  const { lang: _l, speak: _sp, sound: _so, ...settings } = rest.settings;
  return { ...rest, settings };
}

export function fromShared(local: State, remote: ReturnType<typeof toShared>): State {
  return {
    ...(remote as State),
    session: local.session,
    settings: { ...remote.settings, lang: local.settings.lang, speak: local.settings.speak, sound: local.settings.sound },
  };
}
