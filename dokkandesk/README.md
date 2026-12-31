# DokkanDesk • دكان ديسك

Created by ENG ALSHAHAT (2026). Arabic and English customer storefront and owner dashboard. See [STORE.md](STORE.md) for the shared SQLite store, owner sign-in and deployment. The following notes cover the browser-only demo. Sample data contains 35 orders and 12 variants. Treat all demo phone numbers as examples. Never send messages to the sample contacts.

## Run

Use Node 24 and npm. From this folder run `npm ci`, then `npm run dev` and open http://localhost:3000. For the offline build use `npm run build` then `npx serve out`. Load once online over HTTPS or localhost and allow the worker to finish installing. Reopen the same URL and browser profile. The development server does not install the worker.

Run `npm run lint` and `npm run build`. Install Chromium with `npx playwright install chromium` then run `node record.mjs --test` on a root-path production build. The test uses a fresh profile and intercepts WhatsApp. See DEMO_RECORDING.md for recording.

## Publishing a static demo only

Import the repository in Vercel and select dokkandesk as the root directory (or the project root for the standalone zip). Choose Other, npm ci, npm run build and output directory out. Leave NEXT_PUBLIC_BASE unset. Deploy and open the HTTPS address online. Check plan eligibility and current terms before choosing free hosting for a commercial installation. No service keys or server database are used. For hosting in a subfolder set NEXT_PUBLIC_BASE to its path including a leading slash and no trailing slash at build time.

## How the numbers work

* Enter one SKU per variant. Stock is currently available inventory. Confirmation through delivery reserves units exactly once. Moving back to New, Returned or Refused releases them. A rejected bulk change leaves the batch untouched. Low means five units or fewer.
* Website totals add the quoted shipping fee to the items. Manual totals are item selling prices times quantities. Include any recovered delivery charge in pricing. Delivered profit subtracts item cost and packaging. Failed deliveries lose packaging and shipping. Open orders contribute zero. Rates divide returned and refused by all closed orders. Date ranges use creation day. Unsettled COD covers all dates.
* Log a transfer by choosing its method, sender, reference and amount received. The balance is collected by courier. Only delivered balances appear on Courier COD. Check the actual remittance before entering a settlement reference. Settled orders are locked. Refunds and partial courier remittances require separate bookkeeping.
* Select rows for bulk printing. Click the format button to switch paper, select actual size and disable headers and margins. QR codes encode order IDs for local lookup. Check print preview for unusually long addresses or large baskets.
* License references record manual verification only. There is no payment processor, license enforcement, authentication or cloud sync.

## Handover checklist

- Use a dedicated trusted origin and private browser profile for each shop. The public portfolio is for samples only. IndexedDB is shared by pages on the same origin. Use one editing tab at a time.
- Back up the demo. To start empty, edit a copy of its JSON, set orders and products to empty arrays and restore that copy. Reset demo replaces all records.
- Set branding, WhatsApp, receiving accounts, fees and license details. Confirm payments independently with the owner. Enter starting quantities and unit costs.
- Test a confirmation, return, deposit, payout, bilingual label, and WhatsApp draft with the owner's own number.
- Export a daily JSON backup to private storage and test restoration in a second profile. CSV reports are for analysis. Clearing browser data or changing devices can lose records.

