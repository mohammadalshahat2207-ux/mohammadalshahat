# Mohammad Alshahat: Engineering Portfolio

Static portfolio of Mohammad Ahmad Alshahat, a first-year Mechatronics Engineering student at Benha National University (Obour), Qalyubia, Egypt. Plain HTML, CSS, and JavaScript with no build step.

## Live site

GitHub Pages serves the repository root through a GitHub Actions workflow.

- Expected URL: `https://mohammadalshahat2207-ux.github.io/mohammadalshahat/`
- Workflow: [`.github/workflows/static.yml`](.github/workflows/static.yml), run on every push to `main` or manually from the Actions tab
- One-time setup: **Settings > Pages > Build and deployment > Source = GitHub Actions**

## Files

```
.
├── .github/workflows/static.yml   # Pages deployment
├── index.html                     # The single page
├── style.css                      # The only stylesheet (dark default + light theme tokens)
├── script.js                      # Theme, menu, filters, drawer, form, motion
├── thankyou.html                  # Redirect target after the contact form
├── favicon.svg                    # Monogram favicon
├── photo-tsquare.jpg              # Hero photo (900x1200)
├── photo-suit.jpg                 # About portrait (900x1200)
└── README.md
```

## Design system

Dark mode is the default. A sun/moon button in the header switches to light and remembers the choice in `localStorage`. All colors are CSS custom properties in `:root` (dark) and `[data-theme="light"]`.

| Token | Dark | Light |
| --- | --- | --- |
| Background | `#0b0f14`, alt `#10161e` | `#f5f7fa`, alt `#eaeef3` |
| Card | `#131a23` | `#ffffff` |
| Text | `#e8eef5`, `#b4c0cf`, `#8493a6` | `#0f172a`, `#334155`, `#556275` |
| Accent | `#5b9cff` | `#1d4ed8` |
| Borders | 1px `#222d3a` | 1px `#d5dce6` |

Typography: Inter for text, JetBrains Mono for statuses, part numbers, and tags.

## What moves

All motion is subtle, pauses when off-screen or in a background tab, and is switched off when the visitor has `prefers-reduced-motion` enabled (content then simply shows, static).

- Rotating role line and a project status chip on the hero photo
- Count-up stats, scroll-progress bar under the header
- Reveal-on-scroll for sections and cards
- Tech marquee (also pauses on hover)
- Cursor highlight on project cards and signal flow along each diagram on hover
- Spec drawer with an animated copy of the project diagram

## Projects

| Project | Category | Status |
| --- | --- | --- |
| E-BNU Student & Faculty Portal ([misr-gate.online/E-BNU](https://misr-gate.online/E-BNU)) | Systems & Portals | Shipped |
| Dynamic Tutoring-Center System (Teachers System) | Systems & Portals | In Architecture |
| Smart Traffic Intersection (CV Prototype) | Robotics & CV | Prototype |
| BLE Motorized Robotic Catapult | Robotics & CV | In Field Testing |
| 7anafy Tracked Mini-Sumo Robot (`@7anafyyy1`) | Robotics & CV | Shipped / Active |

To add a project, copy an `<article class="project-card reveal">` in `index.html`. Set `data-category` (`robotics` or `systems`) and `data-short` (the name shown in the hero chip), then fill the `.spec-source` block that feeds the drawer. Filter counters, the chip, and the stats row read from the cards where noted; update the `data-count` values in the hero if the totals change.

## Swapping photos

- **Hero:** replace `photo-tsquare.jpg` (4:5 slot, `object-fit: cover`, focal point `50% 30%`).
- **About:** replace `photo-suit.jpg` (4:5 slot, `object-fit: cover`, focal point `50% 25%`).
- **Project photos:** inside a card's `.project-media`, replace the `<svg class="diagram">` with `<img src="..." alt="...">`. The slot is 2:1.

The older images `img.jpg` and `656200407_2095475101310615_436047340726355968_n.jpg` are no longer referenced and can be removed with `git rm`.

## Contact form

Posts to FormSubmit (`https://formsubmit.co/mohammadalshahat2207@gmail.com`). The markup keeps `_next` as `./thankyou.html`, and `script.js` resolves it to an absolute URL at runtime so it works under `/mohammadalshahat/`. FormSubmit sends an activation email on the first real submission; confirm it once.

## Verify locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` and check:

1. **Theme:** dark on first load; the header button switches to light and the choice survives a reload.
2. **Header:** one sticky bar, readable links, a progress line that grows while scrolling, the current section underlined.
3. **Mobile:** below 960px the links collapse into the menu button; the drawer closes on link tap and `Esc`.
4. **Hero:** both photos load; the role line and status chip rotate; the stats count up once.
5. **Projects:** pills show 5, 3, and 2; "View specs" opens the drawer and `Esc`, the close button, or the backdrop closes it.
6. **Form:** name and email sit side by side only above 768px; submitting shows a loading state and lands on `thankyou.html`.
7. **Reduced motion:** enable "reduce motion" in your OS or DevTools; everything stays visible and nothing animates.
8. **Network tab:** `photo-tsquare.jpg`, `photo-suit.jpg`, `favicon.svg`, `style.css`, and `script.js` return 200.

## Contact

- WhatsApp: <https://wa.me/201055670946>
- Email: mohammadalshahat2207@gmail.com
