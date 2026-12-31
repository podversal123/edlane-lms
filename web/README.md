# LMS prototype

    npm install
    npm run dev      # http://localhost:3000

| Address | What it is |
| --- | --- |
| `/` | Landing page before login, for students only |
| `/earnings` | Earnings calculator for investors, linked from the last demo step |
| `/demo` | Guided demo: student website and panel side by side, 8 steps |
| `/panels` | One button for each panel |
| `/screens` | Every screen in one list |
| `/student` | Student website. Sample number button, code `123456` |
| `/parent/login`, `/teacher/login`, `/counsellor/login`, `/admin/login`, `/super-admin/login` | Panels. Sample login is filled in |

Before a meeting press **Restart** in `/demo`, or **Reset sample data** under Demo controls (round button, bottom left of the student website).

## How it is built
- `src/lib/seed.ts`: sample data, shaped like the planned database
- `src/lib/store.ts`: all state and rules (marks, rank, coupons, refunds). Saved in this browser only and shared between tabs. Replace these functions with API calls when the backend starts.
- `src/components/student`, `src/components/panels`: the screens
- `src/lib/screens.ts`: the screen list

Theme: purple `#6d28d9` with greys (`#211f29`, `#f5f5f7`), set in `src/app/globals.css`. Red is only for wrong answers and errors. Text font Poppins, logo font Unbounded.

Photos and videos in `public/p` and `public/v` are stock from Pexels, filmed in India (teachers and students shown are not real staff). Replace them with the real teachers before launch.

Friends and study groups are at `/student?s=friends`; reports from chat land in `/admin/safety`. Other students are sample data and answer automatically.

Not real yet: chat between real students, OTP, Razorpay, Bunny video, 100ms live, Firebase push, S3, system health readings, and login security.
