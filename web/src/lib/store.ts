"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seed, type Attempt, type DB, type Counsellor, type Msg, type Notif, type Person, type Report, type Subject, type Order, type Question, type Session, type Test } from "./seed";

// The only place prototype state lives. Each helper below maps to one future API call.
export const useDB = create<DB>()(persist(() => seed(), { name: "lms-prototype-v1", version: 3, migrate: () => seed() }));
export const db = () => useDB.getState();
export const set = (p: Partial<DB> | ((s: DB) => Partial<DB>)) => useDB.setState(p);
export const uid = (p = "x") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const resetDemo = () => useDB.setState(seed(), true);

/** False until saved state is loaded; also keeps other tabs and frames in step. */
export function useReady() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(true);
    const f = (e: StorageEvent) => { if (e.key === "lms-prototype-v1") useDB.persist.rehydrate(); };
    window.addEventListener("storage", f);
    return () => window.removeEventListener("storage", f);
  }, []);
  return ok;
}

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const clock = (s: number) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
export const day = (t: number) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const time = (t: number) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
export const ago = (t: number) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; };

export const audit = (who: string, what: string) => set(s => ({ audit: [{ at: Date.now(), who, what }, ...s.audit] }));
export const notify = (n: Omit<Notif, "id" | "at">) => set(s => ({ notifs: [{ ...n, id: uid("nt"), at: Date.now() }, ...s.notifs] }));

// ---- Tests
export const isRight = (q: Question, a?: string[]) => !!a?.length && (q.type === "numerical" ? Number(a[0]) === Number(q.answer[0]) : a.length === q.answer.length && q.answer.every(x => a.includes(x)));
export const scoreOf = (t: Test, qs: Question[], ans: Record<string, string[]>) => t.qids.reduce((n, id) => { const q = qs.find(x => x.id === id); return !q || !ans[id]?.length ? n : n + (isRight(q, ans[id]) ? t.pos : -t.neg); }, 0);
/** Sample batch of 240 scores, spread around 45% of full marks. Same test always gives the same batch. */
export function cohort(t: Test) {
  const full = t.qids.length * t.pos; let r = [...t.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647 || 1;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 240 }, () => { const z = (rnd() + rnd() + rnd() + rnd() - 2) * 1.1; return Math.max(-t.qids.length * t.neg, Math.min(full, Math.round(full * (.45 + z * .3)))); });
}
export const rankOf = (t: Test, score: number) => cohort(t).filter(x => x > score).length + 1;

export function submitTest(t: Test, answers: Record<string, string[]>, times: Record<string, number>, auto: boolean): Attempt {
  const s = db(), score = scoreOf(t, s.questions, answers);
  const a: Attempt = { id: uid("a"), testId: t.id, answers, times, at: Date.now(), score, rank: rankOf(t, score), of: 241, auto };
  const open = new Set(s.mistakes.filter(m => !m.fixed).map(m => m.qid));
  const bad = t.qids.filter(id => { const q = s.questions.find(x => x.id === id); return q && !isRight(q, answers[id]) && !open.has(id); });
  set({ attempts: [a, ...s.attempts], mistakes: [...bad.map(qid => ({ id: uid("m"), qid, testId: t.id, at: Date.now() })), ...s.mistakes] });
  return a;
}

// ---- Buying
export function checkCoupon(code: string): { error: string } | { code: string; off: (n: number) => number } {
  const c = db().coupons.find(x => x.code === code.trim().toUpperCase());
  if (!c || !c.on) return { error: "This code does not exist. Check the spelling." };
  if (new Date(c.expiry + "T23:59:59") < new Date()) return { error: "This code expired on " + day(+new Date(c.expiry)) + "." };
  if (c.used >= c.limit) return { error: "This code has reached its usage limit." };
  return { code: c.code, off: n => Math.min(n, c.type === "percent" ? Math.round(n * c.value / 100) : c.value) };
}
export function placeOrder(ids: string[], coupon: string | undefined, method: string, ok: boolean): Order[] {
  const s = db(), cp = coupon ? checkCoupon(coupon) : null, total = ids.reduce((n, id) => n + s.courses.find(c => c.id === id)!.price, 0);
  const offAll = cp && "off" in cp ? cp.off(total) : 0; let left = offAll;
  const top = Math.max(1042, ...s.orders.map(o => Number(o.id.slice(4))));
  const made = ids.map((id, i): Order => {
    const base = s.courses.find(c => c.id === id)!.price; const discount = i === ids.length - 1 ? left : Math.round(total ? offAll * base / total : 0); left -= discount;
    return { id: "ORD-" + (top + 1 + i), student: s.me.name, courseId: id, base, discount, amount: base - discount, coupon: offAll ? coupon : undefined, method, status: ok ? "paid" : "failed", at: Date.now() };
  });
  set({ orders: [...made, ...s.orders], ...(ok ? { enrolled: [...new Set([...s.enrolled, ...ids])], cart: s.cart.filter(x => !ids.includes(x)), coupons: s.coupons.map(c => offAll && c.code === coupon ? { ...c, used: c.used + 1 } : c) } : {}) });
  return made;
}
export function refund(id: string) {
  const s = db(), o = s.orders.find(x => x.id === id)!;
  const mine = o.student === s.me.name;
  set({ orders: s.orders.map(x => x.id === id ? { ...x, status: "refunded" } : x), enrolled: mine ? s.enrolled.filter(c => c !== o.courseId) : s.enrolled });
  if (mine) notify({ title: "Refund started", body: inr(o.amount) + " for " + s.courses.find(c => c.id === o.courseId)?.title + " will reach your account in 5 to 7 days.", to: "me", go: ["orders"] });
  audit("Admin", "Refunded " + o.id + " (" + inr(o.amount) + ")");
}

// ---- Stuck map
export const segIndex = (segs: { t: number }[], sec: number) => { let i = 0; segs.forEach((s, k) => { if (sec >= s.t) i = k; }); return i; };
export function markStuck(lectureId: string, sec: number) {
  const s = db(), l = s.lectures.find(x => x.id === lectureId); if (!l) return;
  const a = [...(s.stuck[lectureId] ?? l.segs.map(() => 0))]; const i = segIndex(l.segs, sec); a[i] = (a[i] ?? 0) + 1;
  set({ stuck: { ...s.stuck, [lectureId]: a } });
}

export function download(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => { let s = String(v); if (/^[=+\-@]/.test(s) && isNaN(Number(s))) s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; };
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function parseCSV(text: string) {
  const rows: string[][] = [[]]; let cur = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { rows.at(-1)!.push(cur.trim()); cur = ""; }
    else if (c === "\n") { rows.at(-1)!.push(cur.trim()); cur = ""; rows.push([]); } else if (c !== "\r" && c !== "\ufeff") cur += c; }
  rows.at(-1)!.push(cur.trim()); return rows.filter(r => r.some(Boolean));
}
/** Shrinks a chosen photo so it fits in browser storage. */
export const readPhoto = (f: File) => new Promise<string>((res, rej) => { const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const k = Math.min(1, 640 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", .7)); }; img.onerror = () => rej(new Error("not an image")); img.src = u; });
/** Notifications meant for the signed-in student: direct, everyone, or a batch they are enrolled in. */
export const forMe = (d: Pick<DB, "notifs" | "courses" | "enrolled">) => { const b = d.courses.filter(c => d.enrolled.includes(c.id)).map(c => c.batch); return d.notifs.filter(n => n.to === "me" || n.to === "all" || b.includes(n.to)); };

// ---- Counselling
/** Sample rule: a student can move a session or get the money back until this many hours before it. */
export const FREE_CANCEL_HOURS = 4;
export const dayKey = (t: number | Date) => new Date(t).toLocaleDateString("en-CA");
/** Open slots for the next seven days, minus blocked dates, booked times and times already past. */
export function openSlots(c: Counsellor, sessions: Session[], except?: string) {
  const busy = new Set(sessions.filter(s => s.counsellorId === c.id && s.id !== except && (s.status === "upcoming" || s.status === "live")).map(s => Math.floor(s.at / 6e4)));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); const key = dayKey(d);
    const times = c.off.includes(key) ? [] : (c.week[(d.getDay() + 6) % 7] ?? []).map(t => { const [h, m] = t.split(":").map(Number), x = new Date(d); x.setHours(h, m); return +x; }).filter(t => t > Date.now() + 15 * 6e4 && !busy.has(Math.floor(t / 6e4)));
    return { key, date: +d, times };
  });
}
export const canChange = (s: Session) => s.status === "upcoming" && s.at - Date.now() >= FREE_CANCEL_HOURS * 36e5;
export function bookSession(c: Counsellor, at: number, topic: string) {
  const id = uid("se");
  set(s => ({ sessions: [...s.sessions, { id, counsellorId: c.id, student: s.me.name, at, mins: c.mins, fee: c.fee, topic, status: "upcoming", note: "", actions: [] }] }));
  return id;
}
export const patchSession = (id: string, p: Partial<Session>) => set(s => ({ sessions: s.sessions.map(x => x.id === id ? { ...x, ...p } : x) }));
/** A counsellor or admin cancelling always refunds. A student is refunded only inside the free window. */
export function cancelSession(id: string, by: string, student = false) {
  const s = db(), x = s.sessions.find(y => y.id === id)!, refunded = !student || canChange(x);
  patchSession(id, { status: "cancelled", refunded });
  if (!student && x.student === s.me.name) notify({ title: "Your counselling session was cancelled", body: inr(x.fee) + " will come back in 5 to 7 days.", to: "me", go: ["session", { id }] });
  audit(by, "Cancelled counselling session: " + x.student + (refunded ? ", refunded" : ", no refund"));
  return refunded;
}

// ---- Batch reports. The signed-in student is real; the rest of the batch is sample data.
const SAMPLE_BATCH = "JEE 2028 A";
const batchOf = (d: DB) => d.students.filter(s => s.batches.includes(SAMPLE_BATCH));
export function batchMarks(d: DB, t: Test) {
  const all = cohort(t), mine = d.attempts.find(a => a.testId === t.id);
  return batchOf(d).map((s, i) => ({ s, v: s.id === d.me.id ? mine?.score : all[i * 7] })).filter((r): r is { s: typeof r.s; v: number } => r.v !== undefined).sort((a, b) => b.v - a.v);
}
export function batchAttendance(d: DB) {
  return batchOf(d).map((s, i) => s.id === d.me.id ? { s, yes: d.lives.filter(l => l.joined).length, of: d.lives.filter(l => l.status === "ended" || l.joined).length } : { s, yes: 2 + i % 2, of: 4 });
}
/** A test with an opening date stays locked until that day starts. */
export const opensLater = (t: Test) => /^\d{4}-\d\d-\d\d$/.test(t.when) && t.when > dayKey(Date.now());

// ---- Friends and discussion. Every rule is checked here, not in the screens, so the API can copy them.
export const MSG_LIMIT = 500, GROUP_LIMIT = 8;
/** Students are often minors, so phone numbers and links never pass between them. */
export const clean = (text: string) => text.trim().slice(0, MSG_LIMIT)
  .replace(/(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, "[number hidden]")
  .replace(/(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|in|net|org|me|io|co)\b\S*/gi, "[link hidden]");
export const dmRoom = (a: string, b: string) => "dm:" + [a, b].sort().join(":");
export const linkWith = (d: Pick<DB, "friends" | "me">, id: string) => d.friends.find(f => (f.from === d.me.id && f.to === id) || (f.to === d.me.id && f.from === id));
/** Who I can see: classmates from my own batches, not blocked by me or by the institute. */
export function classmates(d: DB): Person[] {
  const mine = new Set([...(d.students.find(s => s.id === d.me.id)?.batches ?? []), ...d.courses.filter(c => d.enrolled.includes(c.id)).map(c => c.batch)]);
  return d.students.filter(s => s.id !== d.me.id && !s.blocked && !d.blocks.includes(s.id) && s.batches.some(b => mine.has(b)));
}
export const friendsOf = (d: DB) => d.students.filter(s => !s.blocked && !d.blocks.includes(s.id) && linkWith(d, s.id)?.status === "accepted");
export const incoming = (d: DB) => d.friends.filter(f => f.to === d.me.id && f.status === "pending" && !d.students.find(s => s.id === f.from)?.blocked);
export const roomMessages = (d: DB, room: string) => d.messages.filter(m => m.room === room && !d.blocks.includes(m.by));
export const unreadIn = (d: DB, room: string) => roomMessages(d, room).filter(m => m.by !== d.me.id && m.at > (d.seen[room] ?? 0)).length;
export const myRooms = (d: DB) => [...friendsOf(d).map(f => dmRoom(d.me.id, f.id)), ...d.groups.filter(g => g.members.includes(d.me.id)).map(g => g.id)];
/** Requests waiting for me plus messages I have not opened. */
export const friendAlerts = (d: DB) => incoming(d).length + myRooms(d).reduce((n, r) => n + unreadIn(d, r), 0);
export const markSeen = (room: string) => set(s => ({ seen: { ...s.seen, [room]: Date.now() } }));
export function canPost(d: DB, room: string) {
  const g = d.groups.find(x => x.id === room);
  return g ? g.members.includes(d.me.id) : friendsOf(d).some(f => dmRoom(d.me.id, f.id) === room);
}

// The other students are sample data, so the prototype answers for them after a short wait. Remove when the backend starts.
const SAMPLE_REPLIES = ["Good point. Let me try that question again.", "I was stuck there too. Watch that part of the lecture once more.", "Shall we do the test together this evening?"];
const later = (ms: number, f: () => void) => { setTimeout(f, ms); };
const nameOf = (id: string) => db().students.find(s => s.id === id)?.name ?? "A student";

export function sendRequest(to: string) {
  const d = db();
  if (linkWith(d, to) || !classmates(d).some(s => s.id === to)) return;
  set({ friends: [...d.friends, { from: d.me.id, to, status: "pending", at: Date.now() }] });
  later(4000, () => {
    if (linkWith(db(), to)?.status !== "pending") return;
    acceptRequest(to);
    notify({ title: nameOf(to) + " accepted your friend request", body: "You can chat now.", to: "me", go: ["chat", { id: dmRoom(db().me.id, to) }] });
  });
}
export const acceptRequest = (other: string) => set(s => ({ friends: s.friends.map(f => (f.from === other && f.to === s.me.id) || (f.to === other && f.from === s.me.id) ? { ...f, status: "accepted", at: Date.now() } : f) }));
/** Declines a request, cancels mine, or ends a friendship. */
export const removeFriend = (other: string) => set(s => ({ friends: s.friends.filter(f => !((f.from === other && f.to === s.me.id) || (f.to === other && f.from === s.me.id))) }));
export function blockStudent(other: string) { removeFriend(other); set(s => ({ blocks: [...new Set([...s.blocks, other])] })); }
export const unblockStudent = (other: string) => set(s => ({ blocks: s.blocks.filter(x => x !== other) }));

export function sendMessage(room: string, text: string) {
  const d = db(), t = clean(text);
  if (!t || !canPost(d, room)) return false;
  const msg = (by: string, body: string): Msg => ({ id: uid("ms"), room, by, text: body, at: Date.now() });
  set({ messages: [...d.messages, msg(d.me.id, t)], seen: { ...d.seen, [room]: Date.now() } });
  const others = d.groups.find(g => g.id === room)?.members ?? room.split(":").slice(1);
  const by = others.find(id => id !== d.me.id && !d.blocks.includes(id) && !d.students.find(s => s.id === id)?.blocked);
  if (by) later(3000, () => { if (canPost(db(), room)) set(s => ({ messages: [...s.messages, msg(by, SAMPLE_REPLIES[s.messages.length % SAMPLE_REPLIES.length])] })); });
  return true;
}
export function createGroup(name: string, subject: Subject, members: string[]) {
  const d = db(), ok = new Set(friendsOf(d).map(f => f.id)), id = uid("g");
  set({ groups: [...d.groups, { id, name: clean(name).slice(0, 40), subject, owner: d.me.id, members: [d.me.id, ...members.filter(m => ok.has(m)).slice(0, GROUP_LIMIT - 1)] }] });
  return id;
}
/** The group closes when nobody is left in it. */
export const leaveGroup = (id: string) => set(s => ({ groups: s.groups.map(g => g.id === id ? { ...g, members: g.members.filter(m => m !== s.me.id), owner: g.owner === s.me.id ? g.members.find(m => m !== s.me.id) ?? "" : g.owner } : g).filter(g => g.members.length) }));

export const reportStudent = (about: string, reason: string, m?: Msg) => set(s => ({ reports: [{ id: uid("rp"), by: s.me.id, about, reason, text: m?.text, msgId: m?.id, at: Date.now() }, ...s.reports] }));
export function closeReport(r: Report, done: "dismissed" | "blocked") {
  set(s => ({ reports: s.reports.map(x => x.id === r.id ? { ...x, done } : x), ...(done === "blocked" ? { students: s.students.map(x => x.id === r.about ? { ...x, blocked: true } : x), messages: s.messages.filter(x => x.id !== r.msgId) } : {}) }));
  audit("Admin", (done === "blocked" ? "Blocked student after a report: " : "Dismissed a report about ") + nameOf(r.about));
}
