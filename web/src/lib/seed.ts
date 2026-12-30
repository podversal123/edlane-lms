// Sample data for the prototype. Shapes follow the database entities listed for Day 4 of the plan.
export type Subject = "Physics" | "Chemistry" | "Maths" | "Biology";
export type Seg = { t: number; title: string; tex: string[] };
export type Status = "draft" | "pending" | "approved" | "rejected";
export type Lecture = { id: string; courseId: string; subject: Subject; chapter: string; title: string; teacher: string; dur: number; status: Status; free?: boolean; segs: Seg[]; recorded?: boolean };
export type Pdf = { id: string; courseId: string; subject: Subject; chapter: string; title: string; pages: number; status: Status };
export type Course = { id: string; title: string; exam: string; subjects: Subject[]; lang: string; price: number; mrp: number; validity: string; batch: string; about: string; published: boolean };
export type Question = { id: string; type: "single" | "multi" | "numerical"; subject: Subject; topic: string; text: string; options: string[]; answer: string[]; solution: string; lectureId?: string; from?: number; to?: number; image?: string };
export type Test = { id: string; title: string; courseId: string; mins: number; pos: number; neg: number; qids: string[]; status: "draft" | "published"; when: string };
export type Attempt = { id: string; testId: string; answers: Record<string, string[]>; times: Record<string, number>; at: number; score: number; rank: number; of: number; auto?: boolean };
export type Mistake = { id: string; qid: string; testId: string; why?: string; fixed?: boolean; at: number };
export type Doubt = { id: string; student: string; subject: Subject; text: string; image?: string; lectureId?: string; sec?: number; at: number; replies: { by: string; text: string; image?: string; at: number }[] };
export type Live = { id: string; title: string; subject: Subject; teacher: string; batch: string; at: number; mins: number; status: "scheduled" | "live" | "ended"; joined?: boolean };
export type Order = { id: string; student: string; courseId: string; base: number; discount: number; amount: number; coupon?: string; method: string; status: "paid" | "failed" | "refunded"; at: number };
export type Coupon = { code: string; type: "percent" | "flat"; value: number; expiry: string; limit: number; used: number; on: boolean };
export type Person = { id: string; name: string; phone: string; email: string; blocked?: boolean; batches: string[]; subject?: Subject; joined: string };
export type Notif = { id: string; title: string; body: string; at: number; to: string; go?: [string, Record<string, string>?]; read?: boolean };
export type Counsellor = { id: string; name: string; focus: string; langs: string; about: string; phone: string; email: string; fee: number; payout: number; mins: number; blocked?: boolean; week: string[][]; off: string[] };
export type Session = { id: string; counsellorId: string; student: string; at: number; mins: number; fee: number; topic: string; status: "upcoming" | "live" | "done" | "cancelled"; refunded?: boolean; joined?: boolean; note: string; actions: { text: string; done: boolean }[]; shared?: boolean; followUp?: string };
export type Slot = { day: number; time: string; subject: Subject; teacher: string; batch: string };

// ---- Friends. People are student ids, so a change of name never breaks a friendship.
export type Friend = { from: string; to: string; status: "pending" | "accepted"; at: number };
/** `room` is "dm:<id>:<id>" for two friends, or a group id. */
export type Msg = { id: string; room: string; by: string; text: string; at: number };
export type Group = { id: string; name: string; subject: Subject; owner: string; members: string[] };
export type Report = { id: string; by: string; about: string; reason: string; text?: string; msgId?: string; at: number; done?: "dismissed" | "blocked" };

const MIN = 60e3, DAY = 864e5;
const S = (...a: [number, string, string[]][]): Seg[] => a.map(([t, title, tex]) => ({ t, title, tex }));

export const PERMS = [
  ["students", "Add, edit and block students"], ["teachers", "Manage teachers"], ["import", "Bulk import by CSV"],
  ["courses", "Create courses and batches"], ["approvals", "Approve content"], ["timetable", "Edit timetable"],
  ["coupons", "Coupons and banners"], ["refunds", "Refund orders"], ["reports", "Download reports"], ["notify", "Send notifications"], ["counselling", "Manage counsellors and sessions"],
] as const;

export function seed() {
  const now = Date.now();
  const courses: Course[] = [
    { id: "c1", title: "JEE Main 2028 Complete", exam: "JEE", subjects: ["Physics", "Chemistry", "Maths"], lang: "Hinglish", price: 4999, mrp: 7999, validity: "31 May 2028", batch: "JEE 2028 A", about: "Two-year plan for Class 11 and 12 with recorded lectures, live classes, chapter tests and full mocks.", published: true },
    { id: "c2", title: "NEET 2028 Biology Focus", exam: "NEET", subjects: ["Biology", "Chemistry"], lang: "Hindi", price: 3499, mrp: 5499, validity: "31 May 2028", batch: "NEET 2028 H", about: "NCERT line-by-line Biology with diagrams, plus the Chemistry chapters that support it.", published: true },
    { id: "c3", title: "Class 12 Boards Maths", exam: "Boards", subjects: ["Maths"], lang: "English", price: 1999, mrp: 2999, validity: "31 Mar 2028", batch: "Boards 12 M", about: "Every NCERT exercise solved on the board, with step marking explained.", published: true },
    { id: "c4", title: "JEE Advanced Problem Lab", exam: "JEE", subjects: ["Physics", "Maths"], lang: "English", price: 2999, mrp: 3999, validity: "31 May 2028", batch: "JEE Adv Lab", about: "Hard problems, solved slowly. For students who have finished the syllabus once.", published: true },
    { id: "c5", title: "Class 11 Physics Restart", exam: "Boards", subjects: ["Physics"], lang: "Hinglish", price: 0, mrp: 999, validity: "31 Mar 2027", batch: "Restart 11 P", about: "Fallen behind in Class 11? Mechanics from zero, free for every student.", published: true },
  ];
  const lectures: Lecture[] = [
    { id: "l1", courseId: "c1", subject: "Physics", chapter: "Kinematics", title: "Projectile motion: range and height", teacher: "Neha Verma", dur: 2520, status: "approved", free: true, segs: S(
      [0, "What makes a projectile", ["a_x = 0", "a_y = -g"]], [420, "Splitting the velocity", ["u_x = u\\cos\\theta", "u_y = u\\sin\\theta", "u_x \\text{ stays constant}"]],
      [960, "Time of flight", ["y = u_y t - \\tfrac12 g t^2", "T = \\frac{2u\\sin\\theta}{g}"]], [1500, "Deriving the range", ["R = u_x \\, T", "R = \\frac{u^2 \\sin 2\\theta}{g}", "R_{max}\\text{ at } \\theta = 45^\\circ"]], [2040, "Maximum height", ["H = \\frac{u^2\\sin^2\\theta}{2g}"]]) },
    { id: "l2", courseId: "c1", subject: "Physics", chapter: "Laws of motion", title: "Inclined planes without friction", teacher: "Neha Verma", dur: 1980, status: "approved", segs: S(
      [0, "Forces on the block", ["N \\perp \\text{surface}", "W = mg"]], [480, "Resolving gravity", ["mg\\sin\\theta \\;\\text{along the plane}", "mg\\cos\\theta \\;\\text{into the plane}"]], [840, "Acceleration down the plane", ["ma = mg\\sin\\theta", "a = g\\sin\\theta", "\\theta = 30^\\circ \\Rightarrow a = \\tfrac{g}{2}"]], [1440, "Checking the limits", ["\\theta = 0 \\Rightarrow a = 0", "\\theta = 90^\\circ \\Rightarrow a = g"]]) },
    { id: "l3", courseId: "c1", subject: "Physics", chapter: "Laws of motion", title: "Friction on rough surfaces", teacher: "Neha Verma", dur: 2280, status: "approved", segs: S(
      [0, "Static and kinetic friction", ["f_s \\le \\mu_s N", "f_k = \\mu_k N"]], [660, "Pushing a block", ["N = mg", "F - \\mu mg = ma"]], [1200, "Solved example", ["F = 10,\\; m = 2,\\; \\mu = 0.2", "f = 0.2 \\times 20 = 4\\,N", "a = \\frac{10-4}{2} = 3\\,m/s^2"]]) },
    { id: "l4", courseId: "c1", subject: "Chemistry", chapter: "Chemical bonding", title: "Hybridisation in five minutes", teacher: "Imran Qureshi", dur: 1560, status: "approved", free: true, segs: S(
      [0, "Counting electron domains", ["\\text{domains} = \\sigma + \\text{lone pairs}"]], [420, "Two domains: sp", ["CO_2:\\; O{=}C{=}O", "2\\;\\sigma \\Rightarrow sp", "180^\\circ"]], [900, "Three and four domains", ["BF_3: sp^2", "CH_4: sp^3"]]) },
    { id: "l5", courseId: "c1", subject: "Chemistry", chapter: "Mole concept", title: "Moles, mass and particles", teacher: "Imran Qureshi", dur: 1800, status: "approved", segs: S(
      [0, "Why chemists count in moles", ["1\\,mol = 6.022\\times10^{23}"]], [540, "Mass to moles", ["n = \\frac{m}{M}", "M_{CO_2} = 44", "n = \\frac{88}{44} = 2"]], [1200, "pH of strong acids", ["pH = -\\log[H^+]", "[H^+] = 10^{-2} \\Rightarrow pH = 2"]]) },
    { id: "l6", courseId: "c1", subject: "Maths", chapter: "Quadratic equations", title: "Roots and coefficients", teacher: "Kavita Rao", dur: 2100, status: "approved", segs: S(
      [0, "Standard form", ["ax^2 + bx + c = 0"]], [600, "Sum and product", ["\\alpha + \\beta = -\\frac{b}{a}", "\\alpha\\beta = \\frac{c}{a}"]], [1320, "Practice", ["2x^2 - 6x + 3 = 0", "\\alpha+\\beta = 3"]]) },
    { id: "l7", courseId: "c1", subject: "Maths", chapter: "Calculus", title: "Product rule and definite integrals", teacher: "Kavita Rao", dur: 2640, status: "approved", segs: S(
      [0, "Product rule", ["(uv)' = u'v + uv'"]], [540, "Worked example", ["y = x^2\\sin x", "y' = 2x\\sin x + x^2\\cos x"]], [1380, "Definite integrals", ["\\int_0^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^3", "= 9"]]) },
    { id: "l8", courseId: "c2", subject: "Biology", chapter: "Cell: the unit of life", title: "Inside the nucleus", teacher: "Farah Khan", dur: 1920, status: "approved", free: true, segs: S([0, "Nuclear envelope", ["\\text{Two membranes, one space}"]], [700, "DNA and chromatin", ["A = T,\\; G \\equiv C"]]) },
    { id: "l9", courseId: "c2", subject: "Biology", chapter: "Genetics", title: "Monohybrid cross", teacher: "Farah Khan", dur: 2160, status: "approved", segs: S([0, "Tt crossed with Tt", ["Tt \\times Tt"]], [800, "Reading the ratio", ["3:1 \\text{ phenotype}", "1:2:1 \\text{ genotype}"]]) },
    { id: "l10", courseId: "c3", subject: "Maths", chapter: "Matrices", title: "Multiplying matrices", teacher: "Kavita Rao", dur: 1740, status: "approved", free: true, segs: S([0, "Row times column", ["c_{ij} = \\sum_k a_{ik} b_{kj}"]]) },
    { id: "l11", courseId: "c4", subject: "Physics", chapter: "Rotation", title: "Rolling down an incline", teacher: "Neha Verma", dur: 2400, status: "approved", free: true, segs: S([0, "Pure rolling", ["v = \\omega R", "a = \\frac{g\\sin\\theta}{1 + I/mR^2}"]]) },
    { id: "l12", courseId: "c5", subject: "Physics", chapter: "Motion in a line", title: "Reading a velocity-time graph", teacher: "Neha Verma", dur: 1500, status: "approved", free: true, segs: S([0, "Slope and area", ["\\text{slope} = a", "\\text{area} = s"]]) },
    { id: "l13", courseId: "c1", subject: "Chemistry", chapter: "Chemical bonding", title: "VSEPR shapes with lone pairs", teacher: "Imran Qureshi", dur: 1680, status: "pending", segs: S([0, "Lone pairs push harder", ["H_2O: 104.5^\\circ"]]) },
  ];
  const pdfs: Pdf[] = [
    { id: "p1", courseId: "c1", subject: "Physics", chapter: "Kinematics", title: "Kinematics formula sheet", pages: 6, status: "approved" },
    { id: "p2", courseId: "c1", subject: "Physics", chapter: "Laws of motion", title: "Practice set: laws of motion", pages: 8, status: "approved" },
    { id: "p3", courseId: "c1", subject: "Chemistry", chapter: "Mole concept", title: "Mole concept notes", pages: 12, status: "approved" },
    { id: "p4", courseId: "c2", subject: "Biology", chapter: "Genetics", title: "Genetics diagrams", pages: 10, status: "approved" },
  ];
  const questions: Question[] = [
    { id: "q1", type: "single", subject: "Physics", topic: "Inclined plane", text: "A block slides down a smooth incline of $30^\\circ$. Taking $g = 10\\,m/s^2$, its acceleration is", options: ["$10\\,m/s^2$", "$5\\,m/s^2$", "$8.66\\,m/s^2$", "$2.5\\,m/s^2$"], answer: ["1"], solution: "Only the component along the plane acts: $a = g\\sin 30^\\circ = 5\\,m/s^2$.", lectureId: "l2", from: 840, to: 1060 },
    { id: "q2", type: "single", subject: "Physics", topic: "Projectile motion", text: "A ball is thrown at $20\\,m/s$ at $45^\\circ$ to the ground. Its range is ($g = 10\\,m/s^2$)", options: ["$20\\,m$", "$28.3\\,m$", "$40\\,m$", "$80\\,m$"], answer: ["2"], solution: "$R = \\frac{u^2\\sin 2\\theta}{g} = \\frac{400 \\times 1}{10} = 40\\,m$.", lectureId: "l1", from: 1500, to: 1740 },
    { id: "q3", type: "multi", subject: "Physics", topic: "Projectile motion", text: "Ignoring air resistance, which of these stay constant during projectile motion?", options: ["Horizontal velocity", "Vertical velocity", "Acceleration", "Kinetic energy"], answer: ["0", "2"], solution: "There is no horizontal force, so $u_x$ is constant. Acceleration is always $g$ downward. Speed changes, so kinetic energy changes.", lectureId: "l1", from: 420, to: 640 },
    { id: "q4", type: "numerical", subject: "Physics", topic: "Friction", text: "A $2\\,kg$ block on a rough floor ($\\mu = 0.2$) is pushed with a horizontal force of $10\\,N$. Find its acceleration in $m/s^2$ ($g = 10\\,m/s^2$).", options: [], answer: ["3"], solution: "Friction $= 0.2 \\times 20 = 4\\,N$. So $a = \\frac{10 - 4}{2} = 3\\,m/s^2$.", lectureId: "l3", from: 1200, to: 1420 },
    { id: "q5", type: "single", subject: "Chemistry", topic: "Hybridisation", text: "The hybridisation of carbon in $CO_2$ is", options: ["$sp$", "$sp^2$", "$sp^3$", "$sp^3d$"], answer: ["0"], solution: "Carbon has two sigma bonds and no lone pair, so two domains give $sp$.", lectureId: "l4", from: 420, to: 600 },
    { id: "q6", type: "single", subject: "Chemistry", topic: "pH", text: "The pH of $0.01\\,M$ $HCl$ is", options: ["$1$", "$2$", "$7$", "$12$"], answer: ["1"], solution: "$HCl$ ionises fully: $[H^+] = 10^{-2}$, so $pH = 2$.", lectureId: "l5", from: 1200, to: 1390 },
    { id: "q7", type: "numerical", subject: "Chemistry", topic: "Mole concept", text: "How many moles are there in $88\\,g$ of $CO_2$? ($M = 44\\,g/mol$)", options: [], answer: ["2"], solution: "$n = \\frac{88}{44} = 2$.", lectureId: "l5", from: 540, to: 720 },
    { id: "q8", type: "single", subject: "Maths", topic: "Differentiation", text: "If $y = x^2\\sin x$, then $\\frac{dy}{dx}$ equals", options: ["$2x\\cos x$", "$x^2\\cos x$", "$2x\\sin x + x^2\\cos x$", "$2x\\sin x - x^2\\cos x$"], answer: ["2"], solution: "Product rule: $(x^2)'\\sin x + x^2(\\sin x)' = 2x\\sin x + x^2\\cos x$.", lectureId: "l7", from: 540, to: 780 },
    { id: "q9", type: "single", subject: "Maths", topic: "Quadratics", text: "The sum of the roots of $2x^2 - 6x + 3 = 0$ is", options: ["$-3$", "$\\frac32$", "$6$", "$3$"], answer: ["3"], solution: "$\\alpha+\\beta = -\\frac{b}{a} = \\frac{6}{2} = 3$.", lectureId: "l6", from: 600, to: 800 },
    { id: "q10", type: "numerical", subject: "Maths", topic: "Integration", text: "Evaluate $\\int_0^3 x^2\\,dx$.", options: [], answer: ["9"], solution: "$\\left[\\frac{x^3}{3}\\right]_0^3 = 9$.", lectureId: "l7", from: 1380, to: 1600 },
  ];
  const tests: Test[] = [
    { id: "t1", title: "JEE Main mini mock 1", courseId: "c1", mins: 15, pos: 4, neg: 1, qids: questions.map(q => q.id), status: "published", when: "Open now" },
    { id: "t2", title: "Mechanics chapter test", courseId: "c1", mins: 8, pos: 4, neg: 1, qids: ["q1", "q2", "q3", "q4"], status: "published", when: "Open now" },
    { id: "t3", title: "Chemistry quick three", courseId: "c1", mins: 5, pos: 4, neg: 0, qids: ["q5", "q6", "q7"], status: "published", when: "Open now" },
  ];
  // One finished attempt so results, mistakes and the simulator have something to show on first open.
  const attempts: Attempt[] = [{ id: "a1", testId: "t1", answers: { q1: ["0"], q2: ["2"], q3: ["0", "2"], q4: ["5"], q5: ["0"], q6: ["1"], q8: ["1"], q9: ["3"], q10: ["9"] }, times: { q1: 64, q2: 88, q3: 71, q4: 142, q5: 22, q6: 31, q7: 12, q8: 97, q9: 40, q10: 58 }, at: now - 2 * DAY, score: 21, rank: 0, of: 0 }];
  const mistakes: Mistake[] = ["q1", "q4", "q7", "q8"].map((qid, i) => ({ id: "m" + (i + 1), qid, testId: "t1", at: now - 2 * DAY }));
  const names = "Aarav Sharma,Priya Nair,Rohan Gupta,Sneha Patil,Kabir Singh,Ananya Das,Vikram Yadav,Meera Iyer,Arjun Reddy,Zoya Ansari,Harsh Jain,Pooja Kumari,Dev Mishra,Ishita Bose".split(",");
  const students: Person[] = names.map((name, i) => ({ id: "s" + (i + 1), name, phone: "90000 000" + String(11 + i), email: name.split(" ")[0].toLowerCase() + "@example.com", batches: [i % 3 === 1 ? "NEET 2028 H" : "JEE 2028 A"], blocked: i === 10, joined: new Date(now - (40 - i * 2) * DAY).toISOString().slice(0, 10) }));
  const teachers: Person[] = ([["Neha Verma", "Physics"], ["Imran Qureshi", "Chemistry"], ["Kavita Rao", "Maths"], ["Farah Khan", "Biology"]] as [string, Subject][]).map(([name, subject], i) => ({ id: "te" + (i + 1), name, subject, phone: "90000 001" + String(11 + i), email: name.split(" ")[0].toLowerCase() + "@example.com", batches: i === 3 ? ["NEET 2028 H"] : ["JEE 2028 A"], joined: "2026-12-15" }));
  const orders: Order[] = Array.from({ length: 22 }, (_, i) => {
    const c = courses[[0, 1, 2, 0, 3, 1, 0][i % 7]]; const discount = i % 4 === 0 ? Math.round(c.price * .1) : 0;
    return { id: "ORD-" + (1042 - i), student: names[i < 14 ? i : i - 13], courseId: c.id, base: c.price, discount, coupon: discount ? "START10" : undefined, amount: c.price - discount, method: ["UPI", "Card", "Netbanking"][i % 3], status: i === 5 ? "failed" : i === 9 ? "refunded" : "paid", at: now - Math.floor(i ** 1.3 * .27 * DAY) - 3 * 36e5 };
  });
  return {
    v: 1, seededAt: now, daily: { last: "", streak: 4 },
    settings: { appName: "Edlane", supportPhone: "1800 000 000", supportEmail: "support@example.com", gstin: "00AAAAA0000A0Z0", paymentLive: false, sms: "Your {app} login code is {otp}. It is valid for 5 minutes.", maintenance: false, maintenanceNote: "We are adding new classes. Back in about 20 minutes.", latest: "1.0.0", minimum: "1.0.0", updateNote: "Faster test screen and fixes for live class audio." },
    me: { id: "s1", name: "Aarav Sharma", phone: "90000 00011", email: "aarav@example.com", cls: "Class 11", exam: "JEE Main 2028", lang: "en" as "en" | "hi", loggedIn: false, onboarded: false, version: "1.0.0" },
    devices: [{ id: "d1", name: "This phone", note: "Android 15", current: true }, { id: "d2", name: "Redmi Note", note: "Signed out when you logged in here", current: false }],
    courses, lectures, pdfs, questions, tests, attempts, mistakes, students, teachers, orders,
    enrolled: ["c1"] as string[], cart: [] as string[],
    pos: { l1: 1110, l4: 1560, l6: 900 } as Record<string, number>, pdfPos: { p1: 3 } as Record<string, number>,
    bookmarks: [{ lectureId: "l1", sec: 960 }, { lectureId: "l6", sec: 600 }] as { lectureId: string; sec: number }[],
    notes: [{ id: "n1", lectureId: "l1", sec: 1505, text: "Range is the same for 30° and 60°." }] as { id: string; lectureId: string; sec: number; text: string }[],
    stuck: { l1: [2, 5, 3, 14, 4], l2: [1, 4, 11, 2], l3: [3, 6, 9], l4: [1, 5, 2], l5: [1, 3, 7], l6: [1, 6, 2], l7: [2, 4, 8] } as Record<string, number[]>,
    doubts: [
      { id: "db1", student: "Aarav Sharma", subject: "Physics", text: "Why is the range maximum at 45° and not at 60°?", lectureId: "l1", sec: 1620, at: now - DAY, replies: [{ by: "Neha Verma", text: "Look at sin 2θ. It peaks when 2θ = 90°, so θ = 45°. At 60° you gain height but lose horizontal speed.", at: now - DAY + 5 * 36e5 }] },
      { id: "db2", student: "Rohan Gupta", subject: "Physics", text: "Where did the 2 in sin 2θ come from?", lectureId: "l1", sec: 1575, at: now - 3 * 36e5, replies: [] },
      { id: "db3", student: "Sneha Patil", subject: "Physics", text: "Is N equal to mg on an incline?", lectureId: "l2", sec: 900, at: now - 7 * 36e5, replies: [] },
      { id: "db4", student: "Kabir Singh", subject: "Physics", text: "I get 2.8 for the friction question. Should g be 9.8 or 10?", at: now - 9 * 36e5, replies: [] },
    ] as Doubt[],
    lives: [
      { id: "lv1", title: "Friction doubts, solved live", subject: "Physics", teacher: "Neha Verma", batch: "JEE 2028 A", at: now - 6 * MIN, mins: 60, status: "live" },
      { id: "lv2", title: "Ionic equilibrium, part 1", subject: "Chemistry", teacher: "Imran Qureshi", batch: "JEE 2028 A", at: now + 3 * 36e5, mins: 75, status: "scheduled" },
      { id: "lv3", title: "Area under curves", subject: "Maths", teacher: "Kavita Rao", batch: "JEE 2028 A", at: now + DAY, mins: 60, status: "scheduled" },
      { id: "lv4", title: "Vectors in one hour", subject: "Physics", teacher: "Neha Verma", batch: "JEE 2028 A", at: now - 2 * DAY, mins: 60, status: "ended", joined: true },
      { id: "lv5", title: "Periodic trends", subject: "Chemistry", teacher: "Imran Qureshi", batch: "JEE 2028 A", at: now - 3 * DAY, mins: 55, status: "ended", joined: false },
      { id: "lv6", title: "Limits revision", subject: "Maths", teacher: "Kavita Rao", batch: "JEE 2028 A", at: now - 5 * DAY, mins: 60, status: "ended", joined: true },
    ] as Live[],
    friends: [
      { from: "s1", to: "s3", status: "accepted", at: now - 9 * DAY },
      { from: "s6", to: "s1", status: "accepted", at: now - 4 * DAY },
      { from: "s4", to: "s1", status: "pending", at: now - 40 * MIN },
    ] as Friend[],
    groups: [{ id: "g1", name: "Mechanics practice", subject: "Physics", owner: "s3", members: ["s3", "s1", "s6"] }] as Group[],
    messages: [
      { id: "ms1", room: "dm:s1:s3", by: "s3", text: "Did you finish the inclined plane lecture?", at: now - 5 * 36e5 },
      { id: "ms2", room: "dm:s1:s3", by: "s1", text: "Yes. Question 1 of the mock makes sense now.", at: now - 4 * 36e5 },
      { id: "ms3", room: "dm:s1:s3", by: "s3", text: "Let us take the mechanics test together on Sunday.", at: now - 25 * MIN },
      { id: "ms4", room: "g1", by: "s6", text: "Why is acceleration g sin θ and not g cos θ?", at: now - 2 * 36e5 },
      { id: "ms5", room: "g1", by: "s3", text: "cos θ is the part pressing into the plane. Only sin θ pulls the block along it.", at: now - 110 * MIN },
    ] as Msg[],
    seen: {} as Record<string, number>, blocks: [] as string[], reports: [] as Report[],
    chat: [{ by: "Priya Nair", text: "Good evening" }, { by: "Rohan Gupta", text: "Is this for the chapter test?" }] as { by: string; text: string }[],
    hands: ["Rohan Gupta"] as string[], muted: [] as string[], removed: [] as string[],
    counsellors: [
      { id: "co1", name: "Ritu Malhotra", focus: "Exam plan and stress", langs: "Hindi, English", about: "Helps students turn a bad test into a weekly plan they can follow.", phone: "90000 00211", email: "ritu@example.com", fee: 499, payout: 70, mins: 30, week: [["16:00", "17:00", "18:00"], ["16:00", "17:00"], ["16:00", "17:00", "18:00"], ["17:00", "18:00"], ["16:00", "17:00"], ["10:00", "11:00", "12:00"], []], off: [] },
      { id: "co2", name: "Samuel Dsouza", focus: "Career after Class 12", langs: "English", about: "Engineering, design, commerce or research: compare the paths before you choose.", phone: "90000 00212", email: "samuel@example.com", fee: 699, payout: 70, mins: 45, week: [["18:00", "19:00"], [], ["18:00", "19:00"], [], ["18:00", "19:00"], ["15:00", "16:00"], ["15:00"]], off: [] },
      { id: "co3", name: "Anjali Bhatt", focus: "Focus, sleep and routine", langs: "Hindi", about: "Small changes to your day that make study hours count.", phone: "90000 00213", email: "anjali@example.com", fee: 399, payout: 65, mins: 30, week: [["09:00"], ["09:00", "10:00"], ["09:00"], ["09:00", "10:00"], ["09:00"], ["11:00"], ["11:00"]], off: [] },
    ] as Counsellor[],
    sessions: [
      { id: "se1", counsellorId: "co1", student: "Aarav Sharma", at: now - 6 * DAY, mins: 30, fee: 499, topic: "I lose marks to silly mistakes", status: "done", joined: true, shared: true, note: "Rushes the last ten minutes. Sleeps late before tests.", actions: [{ text: "Keep the last 5 minutes only for checking units and signs", done: true }, { text: "Fix two mistakes from the Mistake Book every day", done: false }, { text: "Sleep by 11 pm the night before a mock", done: false }], followUp: new Date(now + 2 * DAY).toLocaleDateString("en-CA") },
      { id: "se2", counsellorId: "co1", student: "Aarav Sharma", at: now + DAY, mins: 30, fee: 499, topic: "Plan for the next mock", status: "upcoming", note: "", actions: [] },
      { id: "se3", counsellorId: "co1", student: "Rohan Gupta", at: now + 2 * 36e5, mins: 30, fee: 499, topic: "Physics feels too big to start", status: "upcoming", note: "", actions: [] },
      { id: "se4", counsellorId: "co2", student: "Sneha Patil", at: now + 2 * DAY, mins: 45, fee: 699, topic: "Engineering or architecture?", status: "upcoming", note: "", actions: [] },
    ] as Session[],
    coupons: [{ code: "START10", type: "percent", value: 10, expiry: "2027-12-31", limit: 500, used: 41, on: true }, { code: "FLAT500", type: "flat", value: 500, expiry: "2027-12-31", limit: 100, used: 100, on: true }, { code: "DIWALI25", type: "percent", value: 25, expiry: "2026-11-15", limit: 1000, used: 212, on: true }] as Coupon[],
    banners: [{ id: "b1", title: "Free: Class 11 Physics Restart", sub: "Mechanics from zero", courseId: "c5", subject: "Physics" as Subject, on: true }, { id: "b2", title: "NEET Biology, line by line", sub: "New batch open", courseId: "c2", subject: "Biology" as Subject, on: true }],
    slots: [{ day: 0, time: "17:00", subject: "Physics", teacher: "Neha Verma", batch: "JEE 2028 A" }, { day: 1, time: "17:00", subject: "Chemistry", teacher: "Imran Qureshi", batch: "JEE 2028 A" }, { day: 2, time: "18:30", subject: "Maths", teacher: "Kavita Rao", batch: "JEE 2028 A" }, { day: 3, time: "17:00", subject: "Physics", teacher: "Neha Verma", batch: "JEE 2028 A" }, { day: 4, time: "18:30", subject: "Chemistry", teacher: "Imran Qureshi", batch: "JEE 2028 A" }, { day: 5, time: "10:00", subject: "Maths", teacher: "Kavita Rao", batch: "JEE 2028 A" }, { day: 1, time: "18:30", subject: "Biology", teacher: "Farah Khan", batch: "NEET 2028 H" }] as Slot[],
    notifs: [{ id: "nt1", title: "Neha Verma answered your doubt", body: "Look at sin 2θ. It peaks when 2θ = 90°.", at: now - DAY + 5 * 36e5, to: "me", go: ["doubt", { id: "db1" }], read: true }, { id: "nt2", title: "Class is live: Friction doubts", body: "Neha Verma has started. Tap to join.", at: now - 6 * MIN, to: "all", go: ["live", { id: "lv1" }] }] as Notif[],
    roles: { Student: [], Teacher: [], Counsellor: [], Admin: PERMS.map(p => p[0]), "Support staff": ["students", "refunds"], "Content reviewer": ["approvals"] } as Record<string, string[]>,
    audit: [{ at: now - 2 * 36e5, who: "Admin", what: "Approved lecture: Friction on rough surfaces" }, { at: now - 5 * 36e5, who: "Admin", what: "Blocked student: Harsh Jain" }, { at: now - DAY, who: "Super Admin", what: "Changed SMS template" }, { at: now - 1.4 * DAY, who: "Neha Verma", what: "Published test: Mechanics chapter test" }] as { at: number; who: string; what: string }[],
    backups: Array.from({ length: 7 }, (_, i) => ({ id: "bk" + i, at: now - i * DAY - 4 * 36e5, size: (2.41 - i * .03).toFixed(2) + " GB", kind: "Daily, automatic", ok: i !== 4, restored: false })),
  };
}
export type DB = ReturnType<typeof seed>;
