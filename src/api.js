// Alle communicatie met Supabase zit in dit bestand.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = !!(url && key);
const sb = configured ? createClient(url, key) : null;

const toProfile = r => r && ({ uid: r.id, handle: r.username, name: r.name || r.username, goal: r.goal || '', bio: r.bio || '', pub: !!r.is_public });
const must = ({ data, error }) => { if (error) throw error; return data; };
let me = null;

/* ---------- auth ---------- */
export async function getUserId() {
  const { data } = await sb.auth.getSession();
  me = data.session?.user?.id || null;
  return me;
}
export function onAuth(cb) {
  sb.auth.onAuthStateChange((event, session) => { me = session?.user?.id || null; cb(event, me, session?.user?.email || ''); });
}
export async function signUp(email, password, username, name, lang) {
  const data = must(await sb.auth.signUp({
    email, password,
    options: { data: { username, name, lang }, emailRedirectTo: location.origin }
  }));
  return { needsConfirm: !data.session };
}
/* taal bewaren bij je login, zodat e-mails (bevestiging, wachtwoord vergeten) in jouw taal komen */
export async function setLangMeta(lang) { try { await sb.auth.updateUser({ data: { lang } }); } catch (e) {} }
export async function signIn(email, password) { must(await sb.auth.signInWithPassword({ email, password })); }
export async function signOut() { await sb.auth.signOut(); }
export async function resetPassword(email) { must(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin })); }
export async function updatePassword(password) { must(await sb.auth.updateUser({ password })); }

/* ---------- profiles ---------- */
export async function usernameAvailable(u) { return must(await sb.rpc('username_available', { u })); }
export async function getProfiles(ids) {
  if (!ids.length) return [];
  return must(await sb.from('profiles').select('*').in('id', ids)).map(toProfile);
}
export async function createProfile(username, name) {
  return toProfile(must(await sb.from('profiles').insert({ id: me, username, name }).select().single()));
}
export async function updateProfile(p) {
  return toProfile(must(await sb.from('profiles').update({ username: p.handle, name: p.name, goal: p.goal, bio: p.bio }).eq('id', me).select().single()));
}
/* openbaar account (migratie 004) */
export async function setPublic(on) {
  return toProfile(must(await sb.from('profiles').update({ is_public: !!on }).eq('id', me).select().single()));
}
export async function followerCount(u) { return must(await sb.rpc('follower_count', { u })); }
export async function searchProfiles(q) {
  q = q.replace(/[%_,()"\\]/g, '').trim();
  if (q.length < 2) return [];
  return must(await sb.from('profiles').select('*').or(`username.ilike."%${q}%",name.ilike."%${q}%"`).neq('id', me).limit(20)).map(toProfile);
}

/* ---------- private data ---------- */
export async function loadItems() {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const rows = must(await sb.from('items').select('id,data').eq('user_id', me).range(from, from + 999));
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}
export async function saveItem(id, data) {
  must(await sb.from('items').upsert({ user_id: me, id, t: data.t || '', data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,id' }));
}
export async function deleteItem(id) { must(await sb.from('items').delete().eq('user_id', me).eq('id', id)); }

/* ---------- friends ---------- */
export async function loadFollows() {
  return must(await sb.from('follows').select('follower,followee').or(`follower.eq.${me},followee.eq.${me}`));
}
export async function follow(id) { must(await sb.from('follows').insert({ follower: me, followee: id })); }
/* alleen jouw eigen volg-rij weghalen (ontvolgen of verzoek intrekken) */
export async function unfollow(id) { must(await sb.from('follows').delete().eq('follower', me).eq('followee', id)); }
export async function unfriend(id) {
  must(await sb.from('follows').delete().eq('follower', me).eq('followee', id));
  must(await sb.from('follows').delete().eq('follower', id).eq('followee', me));
}
export function subscribeFollows(cb) {
  sb.channel('follows-' + me)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'follows', filter: `followee=eq.${me}` }, cb)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'follows', filter: `follower=eq.${me}` }, cb)
    .subscribe();
}

/* ---------- stats (zichtbaar voor vrienden) ---------- */
export async function getStats(ids) {
  if (!ids.length) return [];
  return must(await sb.from('stats').select('user_id,data').in('user_id', ids));
}
export async function putStats(data) {
  must(await sb.from('stats').upsert({ user_id: me, data, updated_at: new Date().toISOString() }));
}

/* ---------- reacties in de vriendenfeed ---------- */
export async function getReactions(owners, since) {
  if (!owners.length) return [];
  return must(await sb.from('reactions').select('id,owner,workout,author,kind,body,created_at')
    .in('owner', owners).gte('created_at', since).order('created_at', { ascending: true }).limit(1000));
}
export async function addReaction(owner, workout, kind, body = '') {
  return must(await sb.from('reactions').insert({ owner, workout, author: me, kind, body }).select().single());
}
export async function deleteReaction(id) { must(await sb.from('reactions').delete().eq('id', id)); }
export function subscribeReactions(cb) {
  sb.channel('rx-' + me)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reactions', filter: `owner=eq.${me}` }, p => cb(p.new))
    .subscribe();
}
