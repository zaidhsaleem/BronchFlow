# BronchFlow

Run with Node.js 22.13+ or 24. Install with `npm ci`, then use `npm run dev` for development or `npm run build && npm start` for production. The default URL is http://localhost:3000.

## Contact submissions

The Node.js route at /api/contact validates fields and writes one private JSON file per submission under .inbox in the server working directory. It does not send mail. Set CONTACT_DIR to a private persistent volume outside public/ for deployment. A static export cannot process submissions. Before collecting real data, provide a privacy notice, retention rules and spam protection. Never publish the inbox.

## Content

The original media lives under public/. The device and sensor layout are illustrative. Confirm specifications, asthma statistics, clinical claims and regulatory status before publication. The two phone numbers are the original website's general contacts.

The reduced motion preference bypasses the intro, pauses autoplay, and shows the final docking pose. The video can be started manually. Sensor buttons work independently of WebGL.

## Interactive sections

The game at /#demo uses touch, mouse or Space. The LEDs and readings are simulated. The development roadmap under /#healthcare uses January 2027 as the planned prototype start. The last milestone describes future validation planning.

The six proposed sensor models are TMP117, ADPD4100, AS7058, BMA401, IM69D130 and SHT45. The 3D board, chip markings, optical effects and anatomy are illustrative and do not represent a production PCB or live patient data.

## Technology close-ups

Choose a sensor to inspect its position, then switch between Device layout and Close-up. The IM69D130 has an interactive underside view. The ADPD4100 evaluation board and SHT45 breakout board are separate visual references. These original 3D illustrations are not to scale and do not specify PCB footprints.

## About images

Dury and Thivya supplied their portraits through the team ZIP. The other three portraits are from the linked GitHub accounts. Zaidh's photo is temporary. The ATP and Westminster SVGs came from the team and the IIT logo from https://www.iit.ac.lk/wp-content/themes/iitnew/assets/img/logo.png.

Place one image per person in public/about using zaidh, abinayaa, lasidara, dury or thivya as the filename stem and jpg, jpeg, png or webp as the extension. Restart the dev server or rebuild to detect changes. Cards without images show initials.

## Release checks

Run `npm run lint && npm run typecheck && npm test && npm run build`. Tested on Node 24.22.3. For the optional Chromium journey test, install Python Playwright and use a local Chromium executable. In one shell run `CONTACT_DIR="$(mktemp -d)" npm start -- -p 3194`. In another run `python tests/journeys.py 3194`. Set CHROMIUM_PATH if Chromium is outside /usr/bin/chromium. This test submits synthetic messages. See AUDIT.md for coverage and deployment limits.
