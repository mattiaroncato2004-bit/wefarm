# WeFarm

Clickable prototype of a campus super app for H-FARM: one entry point for the campus day, as mini programs.

- Higher education: Lessons, Attendance, Timetable
- Mobility: Scooter, Parking
- Campus life: Campus Pass, Food, Match, Events, Parcels, Community
- Payments: WeFarm Pay, Security, Cash Cow

WeFarm orchestrates the services the campus already has: in the target design the H-FARM App, Pronote and BIT keep running them and WeFarm shows them in one place.
WeFarm Pay works with euro campus credit. The FARM coin is an experiment on the Stellar test network, with campus-only rules (see `coin/`).

- **Timetable**: every lesson by week with its attendance status, plus a simulated Google Calendar connection that adds deadlines and school events.
- **Community**: find students, professors and staff with photo, email and degree program; filter by year, degree program and class (same structure as the H-FARM College app). People and portraits are invented.

Class project for The Future of Digital Business, H-FARM College, 2026.
Names, prices, places and numbers are illustrative.

**Live:** https://mattiaroncato2004-bit.github.io/wefarm/

No build: open `index.html` in a browser, or edit it and push to `main` to update the live link.

## Real QR codes

Every code in the app is a real QR that carries a short signed token, `WF1:<TYPE>:<ID>:<WINDOW>:<SIG>`:
the Campus Pass changes every 15 s, the class code every 10 s, tickets, parcels, orders and guest passes keep a fixed id.
The id is opaque, never a name, email or balance. The signature is a short HMAC-SHA256 made with Web Crypto.
The key is in `wfqr.js` and is **demo only**: in a real app it lives on the server or in the phone's secure chip.

The Scan page and the class check-in use the rear camera when the browser allows it. Frames are decoded on the phone, never sent or stored.
Without a camera, or if the camera is refused, the simulated flow runs as before, and Simulate is always there.

- `classcode.html` shows the rotating class code for room B3, for the classroom screen.
- `gate.html` scans a Campus Pass and says Valid or Expired.

## Credits

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 by Kazuhiko Arase, MIT licence (`vendor/qrcode.js`, licence in the file header). QR Code is a registered trademark of DENSO WAVE INCORPORATED.
- [jsQR](https://github.com/cozmo/jsQR) 1.4.0 by Cosmo Wolfe, Apache License 2.0 (`vendor/jsQR.js`, licence in `vendor/jsQR.LICENSE`). Loaded only when the browser has no built-in `BarcodeDetector`.
