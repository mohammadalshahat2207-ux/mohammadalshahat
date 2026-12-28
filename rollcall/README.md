# Rollcall

[Open the interactive pilot](https://mohammadalshahat2207-ux.github.io/mohammadalshahat/rollcall/)

An Egyptian tutoring center can check students in, collect monthly or per-session fees, review homework and reconcile a cash drawer. This is a one-center pilot.

## Try it without signing up

1. Open the demo. Under Grade 10, Group A, select **Scan pass**, then enter **STU-1003** for a student with a fee due. Collect the fee or allow one visit on credit.
2. Choose **Add walk-in** and enter fictional details. The roster and drawer update together.
3. Open **Close shift**, count the cash, review any difference and close the mock drawer. Use **Settings → Reset demo** to replay it.
4. Switch roles in **Preview portal**. On phones, open the menu at the top left. The parent has two linked students. Try **Homework → Excel** as staff.

The public demo uses fictional data and local browser storage. Anyone on that browser can switch roles. Never enter real contact details, homework or payments. Demo file submissions keep status only. Temporary staff previews reset when switching roles. The camera needs a supported browser and permission. The student ID field works without it.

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
