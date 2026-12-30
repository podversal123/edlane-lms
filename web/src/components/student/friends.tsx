"use client";
import { ArrowLeft, Flag, MessageCircle, Send, UserMinus, UserPlus, Users } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import type { Msg, Person, Subject } from "@/lib/seed";
import { acceptRequest, ago, blockStudent, canPost, classmates, createGroup, dmRoom, friendsOf, GROUP_LIMIT, incoming, leaveGroup, linkWith, markSeen, MSG_LIMIT, removeFriend, reportStudent, roomMessages, sendMessage, sendRequest, time, day, unblockStudent, unreadIn, useDB } from "@/lib/store";
import { Avatar, Btn, cx, Empty, Field, Modal, SUB, toast } from "../ui";
import { Body, Top, useL, useNav, Wide } from "./site";

const CARD = "border border-line bg-white rounded-2xl p-4 flex items-center gap-3 min-w-0";
const Count = ({ n }: { n: number }) => n > 0 ? <span className="num min-w-5 h-5 px-1.5 rounded-full grid place-items-center text-xs font-semibold bg-brand text-white">{n}</span> : null;
const Who = ({ p, sub }: { p: Person; sub: string }) => <><Avatar name={p.name} size={52} /><span className="flex-1 min-w-0"><b className="block truncate">{p.name}</b><span className="block text-mute text-sm truncate">{sub}</span></span></>;

export function Friends() {
  const n = useNav(), L = useL(), d = useDB(), tab = n.p.tab ?? "friends";
  const friends = friendsOf(d), asks = incoming(d), groups = d.groups.filter(g => g.members.includes(d.me.id));
  const tabs = [["friends", L("Friends", "दोस्त"), friends.reduce((t, f) => t + unreadIn(d, dmRoom(d.me.id, f.id)), 0)], ["requests", L("Requests", "रिक्वेस्ट"), asks.length], ["find", L("Find classmates", "सहपाठी खोजें"), 0], ["groups", L("Study groups", "स्टडी ग्रुप"), groups.reduce((t, g) => t + unreadIn(d, g.id), 0)]] as const;
  return <Body className="pt-8 sm:pt-10"><h1 className="wide text-2xl sm:text-[30px]">{L("Friends", "दोस्त")}</h1><p className="text-lg text-mute mt-2 mb-6">{L("Study with your batch. Ask, explain and prepare together.", "अपने बैच के साथ पढ़ें। पूछें, समझाएँ और साथ तैयारी करें।")}</p>
    <div role="tablist" className="flex gap-2 overflow-x-auto noscroll mb-6">{tabs.map(([k, l, c]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => n.swap("friends", { tab: k })} className={cx("flex items-center gap-2 h-11 px-4 rounded-full border-2 font-semibold whitespace-nowrap", tab === k ? "border-brand" : "border-line")}>{l}<Count n={c} /></button>)}</div>
    {tab === "requests" ? <Requests /> : tab === "find" ? <Find /> : tab === "groups" ? <Groups /> : <List />}
    <p className="text-mute text-sm mt-8">{L("Prototype: other students are sample data. Their replies are automatic.", "प्रोटोटाइप: बाकी छात्र सैंपल डेटा हैं। उनके जवाब अपने आप आते हैं।")}</p></Body>;
}

/** When a conversation last moved: a time for today, a date before that. */
const when = (t: number) => day(t) === day(Date.now()) ? time(t) : new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const PANEL = "border border-line bg-white rounded-2xl overflow-hidden";

function Row({ art, name, sub, at, unread, onOpen }: { art: ReactNode; name: string; sub: string; at?: number; unread: number; onOpen: () => void }) {
  return <li className="border-b border-line last:border-0"><button onClick={onOpen} className="w-full flex items-center gap-4 px-4 sm:px-5 py-3.5 text-left hover:bg-[#2e425a]">{art}<span className="flex-1 min-w-0"><b className="block font-semibold truncate">{name}</b><span className={cx("block text-sm truncate", !unread && "text-mute")}>{sub}</span></span><span className="flex flex-col items-end gap-1 shrink-0"><span className="num text-xs text-mute">{at ? when(at) : ""}</span><Count n={unread} /></span></button></li>;
}

function List() {
  const n = useNav(), L = useL(), d = useDB(), blocked = d.students.filter(s => d.blocks.includes(s.id));
  const list = friendsOf(d).map(f => { const room = dmRoom(d.me.id, f.id); return { f, room, last: roomMessages(d, room).at(-1) }; }).sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));
  return <>{!list.length && <Empty title={L("No friends yet", "अभी कोई दोस्त नहीं")} body={L("Send a request to someone in your batch.", "अपने बैच में किसी को रिक्वेस्ट भेजें।")} action={<Btn kind="main" onClick={() => n.swap("friends", { tab: "find" })}>{L("Find classmates", "सहपाठी खोजें")}</Btn>} />}
    {list.length > 0 && <ul className={PANEL}>{list.map(({ f, room, last }) => <Row key={f.id} art={<Avatar name={f.name} size={52} />} name={f.name} sub={last ? (last.by === d.me.id ? L("You: ", "आप: ") : "") + last.text : L("Say hello", "नमस्ते कहें")} at={last?.at} unread={unreadIn(d, room)} onOpen={() => n.go("chat", { id: room })} />)}</ul>}
    {blocked.length > 0 && <><h2 className="text-xl mt-8 mb-2">{L("Blocked by you", "आपने ब्लॉक किए")}</h2>{blocked.map(p => <div key={p.id} className="flex items-center gap-3 py-2 border-b border-line"><Avatar name={p.name} size={36} /><span className="flex-1">{p.name}</span><Btn small kind="line" onClick={() => unblockStudent(p.id)}>{L("Unblock", "अनब्लॉक")}</Btn></div>)}</>}</>;
}

function Requests() {
  const L = useL(), d = useDB(), get = (id: string) => d.students.find(s => s.id === id)!;
  const inbox = incoming(d), sent = d.friends.filter(f => f.from === d.me.id && f.status === "pending");
  return <>{!inbox.length && !sent.length && <Empty title={L("No requests", "कोई रिक्वेस्ट नहीं")} body={L("New friend requests show up here.", "नई रिक्वेस्ट यहाँ दिखेंगी।")} />}
    <div className="grid md:grid-cols-2 gap-3">{inbox.map(f => <div key={f.from} className={cx(CARD, "flex-wrap")}><Who p={get(f.from)} sub={ago(f.at)} /><Btn small kind="main" onClick={() => { acceptRequest(f.from); toast(L("You are now friends", "अब आप दोस्त हैं")); }}>{L("Accept", "स्वीकार करें")}</Btn><Btn small kind="line" onClick={() => removeFriend(f.from)}>{L("Decline", "मना करें")}</Btn></div>)}</div>
    {sent.length > 0 && <><h2 className="text-xl mt-8 mb-3">{L("Sent by you", "आपने भेजी")}</h2><div className="grid md:grid-cols-2 gap-3">{sent.map(f => <div key={f.to} className={CARD}><Who p={get(f.to)} sub={L("Waiting for a reply", "जवाब का इंतज़ार")} /><Btn small kind="line" onClick={() => removeFriend(f.to)}>{L("Cancel", "रद्द करें")}</Btn></div>)}</div></>}</>;
}

/** Only classmates appear, and only their name and batch: no phone number or email. */
function Find() {
  const n = useNav(), L = useL(), d = useDB(), [q, setQ] = useState(""), list = classmates(d).filter(s => s.name.toLowerCase().includes(q.trim().toLowerCase()));
  return <><input className="field mb-4" aria-label={L("Search by name", "नाम से खोजें")} placeholder={L("Search by name", "नाम से खोजें")} value={q} onChange={e => setQ(e.target.value)} />
    {!list.length && <Empty title={L("Nobody found", "कोई नहीं मिला")} body={L("You can find students from your own batches.", "आप अपने बैच के छात्र खोज सकते हैं।")} />}
    <div className="grid md:grid-cols-2 gap-3">{list.map(p => { const f = linkWith(d, p.id); return <div key={p.id} className={CARD}><Who p={p} sub={p.batches.join(", ")} />{!f ? <Btn small kind="main" onClick={() => { sendRequest(p.id); toast(L("Request sent", "रिक्वेस्ट भेजी")); }}><UserPlus size={16} />{L("Add friend", "दोस्त बनाएँ")}</Btn> : f.status === "accepted" ? <Btn small kind="line" onClick={() => n.go("chat", { id: dmRoom(d.me.id, p.id) })}><MessageCircle size={16} />{L("Chat", "चैट")}</Btn> : f.from === d.me.id ? <span className="text-mute text-sm font-semibold">{L("Requested", "भेजी गई")}</span> : <Btn small kind="main" onClick={() => acceptRequest(p.id)}>{L("Accept", "स्वीकार करें")}</Btn>}</div>; })}</div></>;
}

/** The first three members, overlapped, stand in for a group picture. */
function Faces({ ids }: { ids: string[] }) {
  const d = useDB();
  return <span aria-hidden className="flex shrink-0 -space-x-4">{ids.slice(0, 3).map(id => <Avatar key={id} name={d.students.find(s => s.id === id)?.name ?? "?"} size={36} className="border-2 border-line" />)}</span>;
}

function Groups() {
  const n = useNav(), L = useL(), d = useDB(), friends = friendsOf(d), [open, setOpen] = useState(false), [name, setName] = useState(""), [sub, setSub] = useState<Subject>("Physics"), [pick, setPick] = useState<string[]>([]), [err, setErr] = useState("");
  const groups = d.groups.filter(g => g.members.includes(d.me.id));
  const make = () => { if (name.trim().length < 3) return setErr(L("Give the group a name of at least 3 letters.", "कम से कम 3 अक्षर का नाम दें।")); if (!pick.length) return setErr(L("Pick at least one friend.", "कम से कम एक दोस्त चुनें।")); n.go("chat", { id: createGroup(name, sub, pick) }); };
  return <><Btn kind="main" className="mb-4" onClick={() => { setName(""); setPick([]); setErr(""); setOpen(true); }}><Users size={18} />{L("New study group", "नया स्टडी ग्रुप")}</Btn>
    {!groups.length && <Empty title={L("No groups yet", "अभी कोई ग्रुप नहीं")} body={L("Make one with your friends and discuss a subject.", "दोस्तों के साथ ग्रुप बनाकर विषय पर चर्चा करें।")} />}
    {groups.length > 0 && <ul className={PANEL}>{groups.map(g => { const last = roomMessages(d, g.id).at(-1); return <Row key={g.id} art={<Faces ids={g.members} />} name={g.name} sub={last ? last.text : `${L(g.subject, SUB[g.subject].hi)}, ${g.members.length} ${L("members", "सदस्य")}`} at={last?.at} unread={unreadIn(d, g.id)} onOpen={() => n.go("chat", { id: g.id })} />; })}</ul>}
    {open && <Modal title={L("New study group", "नया स्टडी ग्रुप")} onClose={() => setOpen(false)}><form className="grid gap-4" onSubmit={e => { e.preventDefault(); make(); }}><Field label={L("Group name", "ग्रुप का नाम")}><input className="field" maxLength={40} value={name} onChange={e => { setName(e.target.value); setErr(""); }} /></Field><Field label={L("Subject", "विषय")}><select className="field" value={sub} onChange={e => setSub(e.target.value as Subject)}>{(Object.keys(SUB) as Subject[]).map(s => <option key={s} value={s}>{L(s, SUB[s].hi)}</option>)}</select></Field>
      <fieldset><legend className="font-semibold mb-1">{L("Friends to add", "दोस्त जोड़ें")}</legend>{!friends.length && <p className="text-mute">{L("Add a friend first.", "पहले दोस्त जोड़ें।")}</p>}{friends.map(f => <label key={f.id} className="flex items-center gap-3 py-1.5"><input type="checkbox" className="size-5 accent-[#ff693d]" checked={pick.includes(f.id)} disabled={!pick.includes(f.id) && pick.length >= GROUP_LIMIT - 1} onChange={() => { setPick(pick.includes(f.id) ? pick.filter(x => x !== f.id) : [...pick, f.id]); setErr(""); }} />{f.name}</label>)}</fieldset>
      {err && <p role="alert" className="text-deep font-semibold">{err}</p>}<Btn type="submit" kind="main">{L("Create group", "ग्रुप बनाएँ")}</Btn></form></Modal>}</>;
}

const REASONS = [["Rude or bullying", "बदतमीज़ी या परेशान करना"], ["Not about studies", "पढ़ाई से अलग बात"], ["Asking for personal details", "निजी जानकारी माँगना"], ["Something else", "कुछ और"]] as const;

/** One screen for both a friend chat and a group discussion. */
export function Chat() {
  const n = useNav(), L = useL(), d = useDB(), room = n.p.id ?? "", group = d.groups.find(g => g.id === room), person = room.startsWith("dm:") ? d.students.find(s => s.id !== d.me.id && room.split(":").includes(s.id)) : undefined;
  const list = roomMessages(d, room), [text, setText] = useState(""), [report, setReport] = useState<{ about: string; msg?: Msg } | null>(null), [why, setWhy] = useState<string>(REASONS[0][0]), [block, setBlock] = useState(true), box = useRef<HTMLDivElement>(null), [out, setOut] = useState(false);
  const allowed = canPost(d, room), name = (id: string) => d.students.find(s => s.id === id)?.name ?? "";
  useEffect(() => { if (allowed) markSeen(room); box.current?.scrollTo(0, box.current.scrollHeight); }, [list.length, room, allowed]);
  const send = () => { if (sendMessage(room, text)) setText(""); };
  const submit = () => { if (!report) return; reportStudent(report.about, why, report.msg); if (block) blockStudent(report.about); setReport(null); toast(L("Reported to the institute", "संस्थान को रिपोर्ट भेजी")); if (block && !group) n.reset("friends"); };
  // A room is private: without membership nothing of it is shown.
  if (!allowed) return <><Top title={L("Chat", "चैट")} /><Body><Empty title={L("This chat is closed", "यह चैट बंद है")} body={L("You can chat only with friends and in your own groups.", "आप सिर्फ़ दोस्तों और अपने ग्रुप में चैट कर सकते हैं।")} action={<Btn kind="main" onClick={() => n.reset("friends")}>{L("Go to friends", "दोस्त देखें")}</Btn>} /></Body></>;
  const about = group ? group.members.map(id => id === d.me.id ? L("You", "आप") : name(id)).join(", ") : person?.batches.join(", ");
  const label = (t: number) => day(t) === day(Date.now()) ? L("Today", "आज") : day(t) === day(Date.now() - 864e5) ? L("Yesterday", "कल") : day(t);
  return <Wide className="py-3 sm:py-5">
    <section className="border border-line bg-white rounded-2xl overflow-hidden flex flex-col h-[calc(100dvh-100px)] sm:h-[calc(100dvh-116px)] min-h-[420px]">
      <div className="flex items-center gap-3 px-3 sm:px-4 py-3 border-b border-line">
        <button aria-label={L("Back", "पीछे")} onClick={n.back} className="size-10 grid place-items-center rounded-full hover:bg-[#2e425a] shrink-0"><ArrowLeft size={20} /></button>
        {group ? <Faces ids={group.members} /> : <Avatar name={person!.name} size={44} />}
        <div className="flex-1 min-w-0"><h1 className="text-lg truncate !text-nowrap">{group?.name ?? person?.name}</h1><p className="text-sm text-mute truncate">{about}</p></div>
        {group ? <Btn small kind="line" onClick={() => setOut(true)}>{L("Leave", "छोड़ें")}</Btn> : <><button aria-label={L("Remove friend", "दोस्त हटाएँ")} title={L("Remove friend", "दोस्त हटाएँ")} onClick={() => setOut(true)} className="size-10 grid place-items-center rounded-full hover:bg-[#2e425a] shrink-0"><UserMinus size={19} /></button><button aria-label={L("Report or block", "रिपोर्ट या ब्लॉक")} title={L("Report or block", "रिपोर्ट या ब्लॉक")} onClick={() => setReport({ about: person!.id })} className="size-10 grid place-items-center rounded-full hover:bg-[#2e425a] shrink-0"><Flag size={18} /></button></>}
      </div>
      <div ref={box} role="log" aria-label={L("Messages", "संदेश")} className="flex-1 min-h-0 overflow-y-auto flex flex-col px-3 sm:px-5 py-4">{!list.length && <p className="m-auto text-mute">{L("No messages yet. Start with a question.", "अभी कोई संदेश नहीं। एक सवाल से शुरू करें।")}</p>}
        {list.map((m, i) => { const mine = m.by === d.me.id, prev = list[i - 1], newDay = !prev || day(prev.at) !== day(m.at), first = newDay || prev.by !== m.by; return <Fragment key={m.id}>{newDay && <p className="self-center text-xs font-semibold text-mute my-3">{label(m.at)}</p>}
          <div className={cx("group flex gap-2 max-w-[85%] sm:max-w-[70%]", mine ? "self-end flex-row-reverse" : "self-start", first ? "mt-3" : "mt-1")}>
            {group && !mine && (first ? <Avatar name={name(m.by)} size={32} className="mt-1" /> : <span className="w-8 shrink-0" />)}
            <div className={cx("min-w-0 rounded-2xl px-3.5 py-2", mine ? cx("bg-brand text-white", first && "rounded-tr-sm") : cx("bg-[#2e425a]", first && "rounded-tl-sm"))}>{group && !mine && first && <b className="block text-sm">{name(m.by)}</b>}<p className="whitespace-pre-wrap break-words">{m.text}</p><span className="num block text-right text-[11px] opacity-75 leading-none mt-1">{time(m.at)}</span></div>
            {!mine && <button aria-label={L("Report this message", "संदेश रिपोर्ट करें")} title={L("Report", "रिपोर्ट")} onClick={() => setReport({ about: m.by, msg: m })} className="self-center shrink-0 text-mute sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Flag size={13} /></button>}
          </div></Fragment>; })}</div>
      <div className="border-t border-line p-3">
        <form className="flex gap-2 items-end" onSubmit={e => { e.preventDefault(); send(); }}><textarea rows={1} maxLength={MSG_LIMIT} className="field resize-none" aria-label={L("Message", "संदेश")} placeholder={L("Write a message", "संदेश लिखें")} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} /><Btn type="submit" kind="main" aria-label={L("Send", "भेजें")} disabled={!text.trim()}><Send size={18} /></Btn></form>
        <p className="text-mute text-xs mt-2 text-center">{L("Phone numbers and links are hidden to keep you safe.", "सुरक्षा के लिए फ़ोन नंबर और लिंक छिपा दिए जाते हैं।")}</p>
      </div>
    </section>
    {out && <Modal title={group ? L("Leave this group?", "ग्रुप छोड़ें?") : L(`Remove ${person!.name}?`, `${person!.name} को हटाएँ?`)} onClose={() => setOut(false)}><p className="mb-5">{group ? L("You will stop seeing its messages.", "इसके संदेश आपको नहीं दिखेंगे।") : L("You will not be able to chat until one of you sends a new request.", "नई रिक्वेस्ट तक चैट बंद रहेगी।")}</p><Btn kind="main" onClick={() => { if (group) { leaveGroup(group.id); n.reset("friends", { tab: "groups" }); } else { removeFriend(person!.id); n.reset("friends"); } }}>{group ? L("Leave group", "ग्रुप छोड़ें") : L("Remove friend", "दोस्त हटाएँ")}</Btn></Modal>}
    {report && <Modal title={L(`Report ${name(report.about)}`, `${name(report.about)} की रिपोर्ट`)} onClose={() => setReport(null)}><form className="grid gap-4" onSubmit={e => { e.preventDefault(); submit(); }}><Field label={L("What happened?", "क्या हुआ?")}><select className="field" value={why} onChange={e => setWhy(e.target.value)}>{REASONS.map(([en, hi]) => <option key={en} value={en}>{L(en, hi)}</option>)}</select></Field><label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-[#ff693d]" checked={block} onChange={e => setBlock(e.target.checked)} />{L("Also block this student", "इस छात्र को ब्लॉक भी करें")}</label><Btn type="submit" kind="main">{L("Send report", "रिपोर्ट भेजें")}</Btn></form></Modal>}
  </Wide>;
}
