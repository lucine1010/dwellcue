# Dwellcue

Dwellcue is a mobile-first learning prototype for renters who are new to apartment maintenance. It helps them recognize familiar problems and practice deciding what to do next through one complete slow-drain scenario.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/) and pnpm. If you have Node.js and npm installed, you can install the project's package manager with `npm install --global pnpm@11.25.0`.

Open a terminal in the directory containing this README and run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `pnpm typecheck` | Checks TypeScript without writing output |
| `pnpm build` | Checks TypeScript and builds the app into `dist/` |
| `pnpm preview` | Serves the production build locally after `pnpm build` |

The prototype runs in the browser. A static host needs to serve `index.html` for application routes such as `/explore`, since React Router handles those URLs.

## Prototype scope

| Route | What’s available |
| --- | --- |
| `/` | Search, illustrated category shortcuts, and the featured slow sink drain topic |
| `/explore` | Local sample topics with keyword search and category filters |
| `/explore/slow-sink-drain` | Guided questions, short captioned animations, and next-step recommendations |
| `/explore/slow-sink-drain/p-trap` | Setup check and a five-chapter animation on removing, cleaning, refitting, and checking a removable plastic P-trap |
| `/updates` | Short notes on updates available in the prototype |
| `/saved` | Reopen or remove the latest saved sink-check result on this browser |

Navigation stays at the bottom across screen sizes. The app uses the full width of a phone and centers the same mobile layout on wider screens. Explore stores its filters in the URL, so refreshing or sharing the link preserves the selected view.

The slow drain flow uses browser history for each screen. A fresh visit to the guide starts at the introduction. The prototype reads sample data bundled with the frontend. Saved stores only the latest outcome ID in this browser. Editable maintenance messages can be copied to the clipboard and are never sent by the prototype.

## Source structure

```text
src/
  app/                Routes and navigation definitions
  assets/             Local images
  components/
    layout/           App shell, header, and navigation
    ui/               Actions, cards, headings, search, status, and empty states
  data/               Sample categories and issues
  features/issues/    Topic cards, category icons, filtering, and Explore links
  features/slow-drain/ Guided flow, animated tutorials, recommendations, and sources
  pages/              Route-level page components
  styles/             Design tokens and shared layout and component styles
  utils/              General-purpose text normalization
  main.tsx            React entry point
```

`src/styles/tokens.css` defines the shared palette, typography, spacing, radii, and state colors. Tailwind CSS reads the theme tokens alongside the shared component styles. The interface uses Lucide line icons and self-hosted DM Sans and Manrope fonts.

The silent MP4 lessons include captions, touch-friendly chapters, and an expandable transcript. Playback stays inline on mobile.

## Image credit

The four category photographs and the featured sink thumbnail were created with the built-in ImageGen tool. The WebP assets are in `src/assets/`. The category photos came from a contact sheet with four scenes framed individually.

> Create a single landscape 3:2 image as a photographic contact sheet for four tappable categories in a mobile apartment maintenance app. The canvas is divided into exactly four equal rectangular photographs by a straight vertical split at exactly 50% width and a straight horizontal split at exactly 50% height. Four edge-to-edge photographs, with zero gutter, zero borders, no blending between the photos, no frames, no text, no labels, no icons, no watermark. Each quadrant will be cropped as a separate image, so center the main recognizable object in its own quadrant with enough margin from every quadrant boundary. Upper left: a close-up of neat plumbing pipes and a brass shutoff valve underneath an ordinary rental cabinet, muted lavender backsplash, unmistakable plumbing, no visible sink basin or faucet. Upper right: a clean everyday white North American duplex wall outlet with grounded sockets and a white plate on a warm butter-yellow wall, no exposed wiring. Lower left: a white front-loading washing machine with its circular door clearly visible, a mint-toned laundry nook, folded sage towel beside it. Lower right: an ordinary white apartment window frame and clearly visible latch by a soft peach curtain, sunlight through the window. Warm editorial interior photography with realistic materials, calm natural daylight, simple composition, consistent lighting across the four quadrants, no people. Each subject should be easy to identify at small thumbnail size, using distinct soft lavender, butter yellow, mint, and peach backgrounds in the four quadrants respectively.

The featured sink thumbnail was generated separately. Its prompt follows.

> Photorealistic editorial interior photo for a renter learning web app. Close, slightly high three-quarter view of an everyday brushed stainless-steel kitchen sink and a simple curved chrome faucet in a compact apartment. The brushed basin, drain, and faucet are central and readable, with the entire faucet starting below the top margin. Cool pale violet small square tile backsplash, soft lavender-gray counter, subtle lavender cotton dish towel folded at the far right, a tiny pale green sponge next to it. Soft diffuse daylight, gentle realistic reflections, rich lavender-gray palette, clean and approachable lived-in apartment. Crop near the sink so it dominates the entire image, landscape 3:2 with the sink framed centrally for both wide and square crops. No people, no text, no logos, no visual UI, no watermark.
