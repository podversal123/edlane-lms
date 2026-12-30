// Every screen in the prototype.
export type Scr = { name: string; url: string };
const st = (name: string, s: string): Scr => ({ name, url: `/student?bare=1&s=${s}` });
const w = (p: string) => (name: string, s: string): Scr => ({ name, url: `/${p}${s ? "/" + s : ""}` });
const pa = w("parent"), t = w("teacher"), c = w("counsellor"), a = w("admin"), s = w("super-admin"), l = w("legal");
export const GROUPS: { panel: string; color: string; list: Scr[] }[] = [
  { panel: "Student website", color: "#ff693d", list: [
    st("Splash", "splash"), st("Language", "language"), st("Onboarding", "onboarding"), st("Login", "login"), st("OTP code", "otp"),
    st("Home", "home"), st("Notifications", "notifications"), st("Course catalogue", "catalogue"), st("Course detail", "course&id=c2"),
    st("Chapters and lectures", "learn&id=c1"), st("Locked course", "learn&id=c2"), st("Video player", "player&id=l1"), st("Notes", "notes"), st("Bookmarks", "bookmarks"), st("PDF viewer", "pdf&id=p1"),
    st("Doubts", "doubts"), st("Ask a doubt", "ask"), st("Doubt at this second", "ask&lec=l1&sec=1600"), st("Doubt reply", "doubt&id=db1"),
    st("Friends", "friends"), st("Friend requests", "friends&tab=requests"), st("Find classmates", "friends&tab=find"), st("Study groups", "friends&tab=groups"), st("Friend chat", "chat&id=dm:s1:s3"), st("Group discussion", "chat&id=g1"),
    st("Tests", "tests"), st("Test instructions", "testinfo&id=t1"), st("Test screen", "test&id=t1"), st("Result", "result&id=a1"), st("Solutions", "solutions&id=a1"),
    st("Mistake Book", "mistakes"), st("Fix a mistake", "player&id=l2&from=840&to=1060&m=m1"), st("Score simulator", "simulator&id=a1"),
    st("Live class", "live&id=lv1"), st("Recorded classes", "recordings"), st("Timetable", "timetable"),
    st("Counsellors", "counselling"), st("Book a slot", "counsellor&id=co1"), st("Counselling session", "session&id=se2"), st("Video session", "call&id=se2"), st("Counsellor's plan", "session&id=se1"),
    st("Cart", "cart"), st("Checkout", "checkout"), st("Payment success", "paid"), st("Payment failed", "payfailed"), st("Orders", "orders"), st("GST invoice", "invoice&id=ORD-1042"),
    st("Profile", "profile"), st("Edit profile", "edit"), st("Help and support", "help"), st("Progress", "progress"), st("Attendance", "attendance"), st("Devices", "devices"),
    st("Update required", "update"), st("Maintenance", "maintenance"), st("No internet", "offline") ] },
  { panel: "Parent panel", color: "#172c45", list: [ pa("Login", "login"), pa("Overview", ""), pa("Lectures", "lectures"), pa("Tests", "tests"), pa("Attendance", "attendance") ] },
  { panel: "Teacher panel", color: "#ff693d", list: [ t("Login", "login"), t("Today", ""), t("Upload lecture", "upload"), t("Upload PDF", "pdf"), t("My lectures", "content"), t("Chapter order", "arrange"), t("Question bank", "bank"), t("Question editor", "question"), t("Import questions", "import"), t("Test builder", "tests"), t("Doubt inbox", "doubts"), t("Live classes", "live"), t("Performance", "reports"), t("Stuck map", "stuck") ] },
  { panel: "Counsellor panel", color: "#172c45", list: [ c("Login", "login"), c("Today", ""), c("Sessions", "sessions"), c("Session room", "room?id=se3"), c("Availability and fee", "availability"), c("Students", "students"), c("Follow-ups", "followups") ] },
  { panel: "Admin panel", color: "#ff693d", list: [ a("Login", "login"), a("Overview", ""), a("Students", "students"), a("Teachers", "teachers"), a("Safety reports", "safety"), a("Counselling", "counselling"), a("Import people", "import"), a("Courses and batches", "courses"), a("Content approval", "approvals"), a("Timetable", "timetable"), a("Coupons", "coupons"), a("Banners", "banners"), a("Orders and refunds", "orders"), a("Reports", "reports"), a("Notifications", "notify") ] },
  { panel: "Super Admin panel", color: "#172c45", list: [ s("Login", "login"), s("Platform", ""), s("Roles and permissions", "roles"), s("Settings", "settings"), s("App and maintenance", "versions"), s("System health", "health"), s("Audit log", "audit"), s("Backups", "backups") ] },
  { panel: "Public pages", color: "#172c45", list: [ l("Privacy policy", "privacy"), l("Terms", "terms"), l("Refund policy", "refund") ] },
];
