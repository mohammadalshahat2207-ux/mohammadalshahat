# Rollcall

[Open the interactive pilot](https://mohammadalshahat2207-ux.github.io/mohammadalshahat/rollcall/)

An Egyptian tutoring center can check students in, collect monthly or per-session fees, review homework and reconcile a cash drawer. This is a one-center pilot.

## Explore the six portals

Choose **Open teacher workspace** to start as Mr. Mohamad Ahmad at Demo. The class register shows students still waiting first. Choose a class once and keep it as you move between attendance, homework, students and payments. Enter a code on the start page to open any account, or use one of the role shortcuts.

### Scan a pass

Choose **Scan pass** in the register or **Scan classroom** in the student portal. Allow the camera when prompted. Rollcall looks for the main rear lens and asks for 1× zoom where available. If your phone still shows the wide view, use **Camera** under the preview. A successful manual choice is saved in this browser. Some devices expose only one camera. You can always type the code below the preview.

On phones, tap **Class tools** to reach scores, assignments, missing work and recaps.

### Run a sample class

1. Select **Grade 10 · Group A** and check a student in. For an outstanding fee, record cash or allow one visit on credit.
2. Choose **Enter quiz scores**. Press Enter to move between students, then save once. Blank fields preserve previous scores.
3. Choose **Assign homework**. The deadline defaults to 8 PM tomorrow in your device time zone and can be changed. Open **Missing work** to see students with outstanding assignments.
4. Choose **Write lesson recap** and publish a short note. Sign out and open the student or parent account in the same browser to check the note and updated scores.

| Role | Example | What to try |
| --- | --- | --- |
| Student | STU-1001 | Show your pass, submit sample homework and view your quiz and receipts. |
| Parent | PAR-1001 | Switch between Youssef and Amira and check their arrivals and fees. |
| Assistant | AST-1001 | Check in students, register a walk-in, take cash and close a mock shift. |
| Teacher | TCH-1001 | Set deadlines, review downloaded work, export Excel and record a quiz score. |
| Admin | ADM-1001 | Check totals and create a teacher or assistant with a working demo code. |
| User | USR-1001 | Browse the visitor timetable and compare fees without student records. |

Try submitting a sample PDF as STU-1001. Sign out, open the teacher workspace and download the file under **Homework**. As Assistant, choose Grade 10 and Group A. Use **Scan pass** and enter **STU-1003** to collect a fee or grant one visit on credit. Try adding a fictional walk-in, then sign in with the new student or parent code. For a clean slate, choose **Settings → Reset demo** from a signed-in staff, student or parent account.

Demo codes simulate access for testing. Every visitor on this browser profile can use the examples. Use fictional data only. Changes stay in local storage and uploaded files use IndexedDB. Other devices have independent data. The camera needs permission and a supported browser. You can enter an ID or classroom code manually. In the full application, the server checks the ID, password, permissions and linked students. Visitor browsing is demo-only.

Created by **ENG ALSHAHAT**. © 2026 Rollcall. All rights reserved.

## Run the full application

Use Node 22.18+ and a new PostgreSQL 16 database. Start in this directory. Copy .env.example to .env, supply DATABASE_URL and a unique PILOT_PASSWORD of at least 14 characters. APP_ORIGIN must match the exact browser origin without a trailing slash.

```sh
npm install
npm run db:setup
npm test
npm run build
npm start
```

Open http://localhost:3000. The Next.js application routes /admin, /app, /student and /parent use the authenticated account to choose the view. Privileges come from the server. With SEED_DEMO=true the local-only fixtures share your setup password. Use ADM-1001, TCH-1001, AST-1001, STU-1001 or PAR-1001. Never expose a fixture database publicly. The seed refuses to replace an existing center. Use npm run demo for the self-contained static preview in dist/index.html.

## Controlled trial checklist

- Use a separate, empty Postgres database. Set SEED_DEMO=false before the first setup. Set CENTER_NAME and replace the sample landing page copy and group schedules in the source. The initial admin must change the password. Remove PILOT_PASSWORD after provisioning.
- Deploy the Node server to a host with a free HTTPS subdomain and a spending limit of zero. Use its private environment settings. Set APP_ORIGIN to the HTTPS origin. Only configure TRUST_IP_HEADER if your proxy overwrites that header. Otherwise sign-ins use a shared throttle in addition to the account limit.
- Create one teacher or assistant from Staff, deliver their temporary credentials privately and verify rotation. Verify parent numbers before enrollment because the same normalized number links siblings. Start with fictional records. Review access, consent, data retention, backup restoration and account recovery before handling real student data.
- Run bash scripts/backup.sh on a private machine with pg_dump, age, PGHOST, PGDATABASE, PGUSER, a protected .pgpass, AGE_RECIPIENT and BACKUP_DIR. Schedule it on that machine, e.g. `0 2 * * 0 /bin/bash /srv/rollcall/scripts/backup.sh` with the environment configured for cron. Monitor failures, keep encrypted copies off-site and keep the decryption identity separately. Test a restore into an empty disposable database with `age -d -i /private/identity export.dump.age | pg_restore --exit-on-error --no-owner --no-acl -d restore_test`. Never put exports, keys or production credentials in Pages, workflows or repository files.
- Track collections, attendance errors, drawer discrepancies and teacher usage through a full billing cycle. Consider Starter 450, Pro 850 or Center 1,500 EGP/month only after validation. Pay for a domain or larger database/storage only from collected revenue. No subscriptions or payments are activated by the project.

## Boundaries

The Next.js app uses Prisma for accounts, expiring sessions, family links, file bytes, an append-only application journal and a versioned JSON snapshot per center. Cash entries are corrected by compensating entries. Conflicting edits require refresh and retry. One attendance per Cairo date and one active monthly or daily fee per student are supported. The trial assumes a single center with preconfigured groups. No self-registration.

The hosted preview has no live backend. Server mode requires connectivity. There is no offline write queue, bulk import, multi-center setup UI, production account recovery or automated messaging. Staff can review individual WhatsApp reminders. The server accepts private PDF/JPEG/PNG submissions up to 2 MiB after image compression, validates signatures and checks session access on each download. It does not scan malware. Monitor database storage closely. Replace snapshot storage with normalized records and review security and operations before scaling. The seed data, public teacher bio and schedules are examples.
