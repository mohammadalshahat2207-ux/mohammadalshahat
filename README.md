# Mohammad Alshahat: Engineering & Systems Portfolio

Static portfolio of Mohammad Ahmad Alshahat, a first-year Mechatronics Engineering student at Benha National University (Obour) building hardware-software systems, university tooling, and web platforms from Qalyubia, Egypt.

No build step and no dependencies: plain HTML, CSS, and JavaScript served from the repository root.

## Live site

GitHub Pages serves the site from this repository's root through a GitHub Actions workflow.

- Expected URL: `https://mohammadalshahat2207-ux.github.io/mohammadalshahat/`
- Workflow: [`.github/workflows/static.yml`](.github/workflows/static.yml)
- Trigger: every push to `main`, or manually from the Actions tab (`workflow_dispatch`)

### One-time Pages setup

1. Open **Settings > Pages** in the repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually). The `deploy` job prints the live URL in its summary.

## Repository layout

```
.
├── .github/workflows/static.yml   # Pages deployment
├── index.html                     # Single-page portfolio
├── style.css                      # All styling (obsidian surfaces, gold accent)
├── script.js                      # Nav, filters, spec drawer, form state, hero animation
├── thankyou.html                  # Redirect target after the contact form
├── img.jpg                        # Favicon and About photo
├── 656200407_2095475101310615_436047340726355968_n.jpg   # Hero photo
└── README.md
```

## Projects

| Project | Category | Status | Summary |
| --- | --- | --- | --- |
| E-BNU Student & Faculty Portal ([misr-gate.online/E-BNU](https://misr-gate.online/E-BNU)) | Systems & Portals | Shipped | Institutional portal approved by BNU administration for lectures, sheets, deadlines, grading, Q&A, and QR-code attendance. |
| Dynamic Tutoring-Center System (Teachers System) | Systems & Portals | In Architecture | Multi-tenant platform for high school teachers in Egypt, moving past Firebase Spark limits toward custom domains, a Postgres/Supabase-style backend, and tiered EGP pricing. |
| Smart Traffic Intersection (CV Prototype) | Robotics & CV | Prototype | Computer vision detects ambulances and elderly pedestrians to drive Arduino-controlled signals, with a standalone Raspberry Pi 5 + Hailo-8L path. |
| BLE Motorized Robotic Catapult | Robotics & CV | In Field Testing | 8-person BNU team build: 30-pin ESP32 DevKit V1, JGA25-370 12V DC encoder gear motor, L298N driver, dual LM2596 buck converters, 2S/4S 18650 packs. |
| Hanafy / 7amafy Tracked Mini-Sumo Robot | Robotics & CV | Shipped / Active | ATmega328P, L298N, and HC-05 Bluetooth control (`@7anafyyy1`). |

To add or edit a project, copy an `<article class="project-card">` block in `index.html`. Set `data-category` to `robotics` or `systems`, and put the spec drawer content inside its `.spec-source` element. The filter counters update themselves.

## Contact form

The form posts to FormSubmit (`https://formsubmit.co/mohammadalshahat2207@gmail.com`).

- `script.js` rewrites the hidden `_next` field to an absolute URL for `thankyou.html` at runtime, because the site lives under `/mohammadalshahat/` on GitHub Pages.
- FormSubmit requires a one-time email confirmation. The first submission after deploying sends an activation email to the address above; confirm it, then resend the message.

## Verify locally

From the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` and check:

1. **Navbar**: it shrinks after scrolling about 40px. Nav links scroll smoothly to each section.
2. **Mobile menu**: narrow the window below 992px, open the menu, tap a link (menu closes), press `Esc` (menu closes).
3. **Projects**: the filter pills show 5, 3, and 2 projects for All, Robotics & CV, and Systems & Portals. "View specs" opens the side drawer, and `Esc`, the close button, or a click on the backdrop closes it.
4. **Hero animation**: it runs at the top of the page and stops once the hero scrolls out of view (check the browser Performance tab or CPU use). It also stops in a background tab.
5. **Reduced motion**: enable "Reduce motion" in your OS accessibility settings (or the DevTools rendering panel, `prefers-reduced-motion: reduce`). The hero animation disappears and scrolling is instant.
6. **Images**: the Network tab shows `img.jpg` and `656200407_2095475101310615_436047340726355968_n.jpg` loading with status 200, and the favicon is `img.jpg`.
7. **Form**: submit with valid data and confirm the button shows a loading state, then redirects to `thankyou.html`.

## Verify on GitHub Pages

1. Open the **Actions** tab and confirm the latest "Deploy static content to Pages" run is green.
2. Open the live URL and repeat checks 1 to 7 above.
3. Confirm `https://mohammadalshahat2207-ux.github.io/mohammadalshahat/thankyou.html` loads directly.

## Contact

- WhatsApp: <https://wa.me/201055670946>
- Email: mohammadalshahat2207@gmail.com
