# BronchFlow release audit

## 1. Scope and outcome

The production app ran locally after a clean lockfile install. No critical or major application defect remained reproducible in the tested flows. Review covered the App Router layout and page, copy, styles, intro, motion preferences, demo, roadmap, 3D scene and its anatomy, chip and reference components, media, contact route, tests and project configuration. The release preserves the existing design, sections and sensor list.

## 2. Defects found and 3. Repairs made

| Area | Finding and repair |
|---|---|
| Startup | A zero-height intro canvas could prevent a sampling loop from advancing. Bounded sampling, cut frame allocations and redundant updates, stabilized captions and made short screens scrollable. Limited the pop reveal to ordinary full-motion visits. |
| Navigation | Font loading and the reveal displaced direct section links by hundreds of pixels. Restored hash positioning after fonts settle and adjusted active tracking on short screens. Contact, Technology and About landed about 78 px from the top in retests. |
| Mobile menu | Constrained drawer height, enabled internal scrolling, linked the toggle to the menu, added focus handling and Escape return, and closed stale menus on outside interaction, focus exit or resize. |
| Layout and accessibility | Adjusted narrow header spacing, statistics, live metrics and step controls. Improved teal and pill hover contrast, keyboard focus and forced-color styles, main landmark, image descriptions and gallery keyboard access. |
| Motion | Synchronized reduced motion through hydration and preference changes. Restored hidden roadmap milestones and line, avoided duplicate gallery items in reduced motion, skipped the intro and disabled automatic playback under that preference. |
| Demo | Space could override native buttons and losing focus could leave a hold active. Scoped keyboard handling, reset interrupted pointer and keyboard holds, counted only active hold time, reduced repeated math and limited live announcements. |
| 3D | Checked WebGL2 capability before loading the client scene. Added 15 prerendered views for unsupported devices, including the microphone underside. Corrected final docking rotation, filtered incidental wheel input and limited rapid stepping. Suspended offscreen work, rendered on demand where practical, reused camera math, simplified small pins, removed hidden torso chip meshes and loaded close-ups as needed. |
| Media | Firefox stalled after reading MP4 metadata. Added a VP9 WebM first source and kept the MP4 fallback. Paused offscreen playback and handled stale play promises. Added sized, lazy-loaded WebP assets while retaining originals. |
| Contact | Strengthened client and server validation, autocomplete, trimming, optional phone handling and malformed JSON and content-type checks. Capped streamed requests at 32 KiB, ignored unrelated fields and saved unique owner-only files. Guarded duplicate submits, set a 15-second timeout, preserved edits and only confirmed success on HTTP 201. Storage failure returns 503. |
| Maintenance | Removed unused references and a redundant profile fallback, fixed hook dependencies and aligned Three.js and types at r182 with React Three Fiber to avoid a deprecated clock warning. Added lint, strict unused-code checks, route tests and browser journeys. Declared the package module format. |

## 4. Responsive results

Linux headless Playwright runs checked body and document widths, common text and control bounds, navigation and active Contact state with reduced motion. Each pass below means no measured horizontal overflow or flagged element spill. Visual spot checks included full-page mobile, tablet and desktop captures, plus individual 3D views.

| Viewport | Chromium 156 | Firefox 153 | WebKit 26.5 | Navigation |
|---|---|---|---|---|
| 320 × 568 | Pass | Pass | Pass | Drawer |
| 360 × 740 | Pass | Pass | Pass | Drawer |
| 375 × 812 | Pass | Pass | Pass | Drawer |
| 390 × 844 | Pass | Pass | Pass | Drawer |
| 430 × 932 | Pass | Pass | Pass | Drawer |
| 768 × 1024 | Pass | Pass | Pass | Drawer |
| 1024 × 768 | Pass | Pass | Pass | Drawer |
| 1280 × 800 | Pass | Pass | Pass | Inline |
| 1440 × 900 | Pass | Pass | Pass | Inline |
| 1920 × 1080 | Pass | Pass | Pass | Inline |

An additional 667 × 320 landscape check exercised direct Technology entry and the Contact drawer link.

## 5. Interactions, animation and assets

- Exercised internal anchors and CTAs, mobile navigation, all six how-to steps, sensor selection, previous and next, reset, layout and detail views, microphone flip, keyboard demo and form journeys. Touch emulation covered all three scenarios, five seconds in green, release and replay.
- In full-motion Chromium with software WebGL, checked countdown with no intro video, automatic reveal, muted playback, pause and resume, counter targets (300M+, 2.5M, 179K, 455K), docking, gallery movement and hover pause, device press, wheel stepping, sensor close-ups and roadmap entry. Also tested fallback operation without WebGL.
- Confirmed WebM playback progression, drawer links and synthetic contact submission across the three engines. Tested invalid input and saved messages. A simulated 503 retained form data and retry succeeded.
- All 53 public files matched disk bytes over HTTP. Ten gallery and step images dropped from 20,875,096 to 799,630 bytes combined. The new 720p WebM is roughly 1.7 MB. The build emitted 26 JavaScript files totaling 2,163,615 bytes (649,278 gzip) and 25,862 bytes CSS (7,491 gzip). These totals include lazy chunks and do not measure first-load transfer.
- Chromium axe checks reported zero violations on the tested reduced-motion desktop page and mobile drawer, Technology and device states. Automated scans cannot establish full accessibility conformance.

## 6. Technical verification

Node 24.22.3 and Next.js 16.5.3. Clean npm ci, dependency tree check, ESLint with zero warnings allowed, TypeScript with unused checks, 11 of 11 Node tests, production webpack build and local Next production startup passed. npm audit reported zero known vulnerabilities at check time. No uncaught application or React errors observed in the final journeys. Software graphics reported screenshot readback stalls and one Firefox environment lacked hardware WebGL. Fallback controls remained available.

## 7. Limits and release checks

- Browser engines ran on Linux. Branded Chrome, Edge, native Safari, physical phones, screen readers, sustained hardware frame rates and hosted load were outside this verification.
- Five GitHub URLs returned 200. LinkedIn blocked automated requests with 999. Confirm profile ownership and destinations manually. Phone and email links were inspected without calls or mail.
- The packaged Zaidh portrait is temporary. Confirm the three GitHub-sourced portraits before public release. Dury and Thivya use team-supplied photos. The 3D components and simulated readings are illustrations. Clinical claims, specifications and statistics require owner review.
- The contact route saves files and sends no email. Set CONTACT_DIR to durable private writable storage outside public on a Node host. Verify persistence across restarts, restrict access, configure rate limiting and set privacy and retention rules before collecting messages. Static hosting alone cannot run this route.

## 8. Release decision

Ready for presentation. Public release is conditional on storage and privacy setup, content and profile sign-off and a smoke test on the target host. No live deployment was performed.
