"use client";
import type { Lecture, Test } from "@/lib/seed";
import { clock, day, inr, isRight, time, useDB } from "@/lib/store";
import { SUB, Tag } from "../ui";
import { Card, Head, Shell, Stats, Table } from "./shell";

// A parent reads the child's study record and changes nothing. Friend chats, doubt text and
// counsellor notes are deliberately not read here: a child must be able to ask freely.

/** Lectures, classes and tests of the child's own courses. Only what the platform has really recorded. */
function useChild() {
  const d = useDB(), mine = d.courses.filter(c => d.enrolled.includes(c.id)), batches = mine.map(c => c.batch);
  const lectures = d.lectures.filter(l => d.enrolled.includes(l.courseId) && l.status === "approved");
  const reached = (l: Lecture) => Math.min(d.pos[l.id] ?? 0, l.dur), done = (l: Lecture) => reached(l) >= l.dur - 5;
  const classes = d.lives.filter(l => batches.includes(l.batch) && (l.status === "ended" || l.joined)).sort((a, b) => b.at - a.at);
  const tests = d.tests.filter(t => t.status === "published" && d.enrolled.includes(t.courseId));
  return { d, name: d.me.name.split(" ")[0], mine, batches, lectures, reached, done, classes, tests };
}
const full = (t: Test) => t.qids.length * t.pos;

function Overview() {
  const { d, name, batches, lectures, reached, done, classes, tests } = useChild();
  const finished = lectures.filter(done).length, started = lectures.filter(l => reached(l) > 0 && !done(l)).length, joined = classes.filter(l => l.joined).length, last = d.attempts[0], lastTest = d.tests.find(t => t.id === last?.testId);
  // Right answers out of all answers asked, per topic, across every test taken.
  const topics = d.attempts.reduce<Record<string, [number, number]>>((m, a) => { d.tests.find(t => t.id === a.testId)?.qids.forEach(id => { const q = d.questions.find(x => x.id === id); if (!q) return; m[q.topic] ??= [0, 0]; m[q.topic][1]++; if (isRight(q, a.answers[id])) m[q.topic][0]++; }); return m; }, {});
  const weak = Object.entries(topics).filter(([, [r, n]]) => r / n < .5).map(([k]) => k);
  const next = d.lives.filter(l => batches.includes(l.batch) && l.status !== "ended").sort((a, b) => a.at - b.at).slice(0, 3);
  return <><Head title={`${d.me.name}'s report`} sub={`${d.me.cls}, preparing for ${d.me.exam}. You can read this report but not change it.`} />
    <Stats items={[["lectures finished", `${finished} of ${lectures.length}`, "/parent/lectures"], ["live classes attended", `${joined} of ${classes.length}`, "/parent/attendance"], ["last test score", last && lastTest ? `${last.score} / ${full(lastTest)}` : "No test yet", "/parent/tests"], ["tests not taken yet", tests.filter(t => !d.attempts.some(a => a.testId === t.id)).length, "/parent/tests"]]} />
    <div className="grid lg:grid-cols-2 gap-5">
      <Card title="In short"><ul className="grid gap-3">
        <li>{finished || started ? `${name} has finished ${finished} ${finished === 1 ? "lecture" : "lectures"} and is part way through ${started}.` : `${name} has not started any lecture yet.`}</li>
        <li>{classes.length ? `${name} attended ${joined} of the last ${classes.length} live classes.` : "No live class has been held yet."}</li>
        <li>{d.mistakes.length ? `${d.mistakes.filter(m => m.fixed).length} of ${d.mistakes.length} test mistakes have been corrected.` : "No test mistakes recorded yet."}</li>
      </ul></Card>
      <Card title="Topics that need work">{weak.length ? <div className="flex flex-wrap gap-2">{weak.map(k => <Tag key={k}>{k}</Tag>)}</div> : <p className="text-mute">No weak topic found in the tests taken.</p>}<p className="text-mute text-sm mt-4">Topics where fewer than half the test answers were right.</p></Card>
      <Card title="Coming up">{next.length ? <ul className="grid gap-3">{next.map(l => <li key={l.id} className="flex flex-wrap justify-between gap-x-4"><span className="font-medium">{l.title}</span><span className="text-mute whitespace-nowrap">{l.status === "live" ? "Live now" : `${day(l.at)}, ${time(l.at)}`}</span></li>)}</ul> : <p className="text-mute">No class is scheduled.</p>}</Card>
      <Card title="Fees paid"><ul className="grid gap-3">{d.orders.filter(o => o.student === d.me.name && o.status === "paid").map(o => <li key={o.id} className="flex justify-between gap-4"><span>{d.courses.find(c => c.id === o.courseId)?.title}<span className="text-mute block text-sm">{day(o.at)}</span></span><span className="num font-semibold">{inr(o.amount)}</span></li>)}</ul>{!d.orders.some(o => o.student === d.me.name && o.status === "paid") && <p className="text-mute">No payment yet.</p>}</Card>
    </div></>;
}
function Lectures() {
  const { name, lectures, reached, done } = useChild();
  return <><Head title="Lectures" sub={`How far ${name} has reached in each lecture.`} />
    <Table empty="No lectures in the enrolled courses yet." head={["Lecture", "Subject", "Reached", "Status"]} rows={lectures.map(l => [<b key={1} className="font-semibold">{l.title}</b>, <span key={2} className="flex items-center gap-2 whitespace-nowrap"><span className="size-2.5 rounded-full" style={{ background: SUB[l.subject].hex }} />{l.subject}</span>, <span key={3} className="whitespace-nowrap">{clock(reached(l))} of {clock(l.dur)}</span>, <Tag key={4} tone={done(l) ? "ok" : "grey"}>{done(l) ? "Finished" : reached(l) ? "Part way" : "Not started"}</Tag>])} /></>;
}
function Tests() {
  const { d, name, tests } = useChild();
  return <><Head title="Tests" sub={`Every test ${name} has taken, newest first. Rank is within a sample batch.`} />
    <Table empty="No test taken yet." head={["Test", "Date", "Score", "Rank"]} rows={d.attempts.flatMap(a => { const t = d.tests.find(x => x.id === a.testId); return t ? [[<b key={1} className="font-semibold">{t.title}</b>, day(a.at), `${a.score} / ${full(t)}`, `${a.rank} of ${a.of}`]] : []; })} />
    <h2 className="text-lg mt-8 mb-3">Not taken yet</h2>
    <Table empty="Every published test has been taken." head={["Test", "Questions", "Time"]} rows={tests.filter(t => !d.attempts.some(a => a.testId === t.id)).map(t => [t.title, t.qids.length, t.mins + " minutes"])} /></>;
}
function Attendance() {
  const { name, classes } = useChild();
  return <><Head title="Attendance" sub={`Live classes of ${name}'s batch.`} />
    <Table empty="No live class has been held yet." head={["Class", "Teacher", "Date", "Status"]} rows={classes.map(l => [<b key={1} className="font-semibold">{l.title}</b>, l.teacher, day(l.at), <Tag key={2} tone={l.joined ? "ok" : "bad"}>{l.joined ? "Present" : "Absent"}</Tag>])} /></>;
}

export default function ParentPanel({ slug }: { slug: string }) {
  return <Shell role="parent" slug={slug} items={[{ k: "", label: "Overview", el: Overview }, { k: "lectures", label: "Lectures", el: Lectures }, { k: "tests", label: "Tests", el: Tests }, { k: "attendance", label: "Attendance", el: Attendance }]} />;
}
