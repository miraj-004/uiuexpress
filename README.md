# UIU Express

Frontend presentation for the UIU Food / Items Delivery Portal. The project uses React, JavaScript, Vite, CSS, Lucide, jsPDF and AutoTable. The browser stores all data. No API key, backend, real payment or university account is required.

## Run

For an immediate classroom demo, extract the ZIP and open UIU-Express.html in Chrome or Edge. Enable local storage. For separate tabs and source inspection, use the Vite server below. The hosted copy, local server and HTML file each use separate browser storage.

Install Node.js 22.12+ or 24 LTS. In the extracted folder run

    npm ci
    npm run dev

Open the address Vite prints. For verification and a rebuild run

    npm test
    npm run build
    node offline.mjs
    npm run preview

The editable files are in src. The generated single-file demo includes artwork, fonts, photos and PDF code. Rebuild it after source changes. The hosted build is dist. Keep package-lock.json in Git.

## Live walkthrough

1. Choose Demo roles and reset demo data if you have rehearsed already. This clears the browser’s demo records. Open Khan’s Kitchen, then add Chicken Rice Bowl and Milk Tea. Switch to Student. The cart survives. Use wallet, no discount, Library Entrance. Show the ৳180 total and submit.
2. Close ticket UE-042. Select Student in the header to change to Shop Owner. The default store is Khan’s Kitchen. Open the token, accept, prepare and mark ready.
3. Switch to Runner and open the same request. Accept and chat with Student. Pick up, start transit and deliver. Earnings increase by ৳15. Runner 2 provides a second view for the assignment test.
4. Switch to Student. Wallet shows ৳820. Open Orders, rate the shop and runner, then report an issue. Switch to Admin, reply in Tickets, then download a PDF under Reports. Review the response as Student. The admin dashboard also contains seeded sales for other customers.
5. To show pickup, select Pickup on the homepage. Owners use Confirm collection after marking ready. To show a refund reject a new paid order before accepting.
6. For student entrepreneurship select Start selling at the bottom of Home. Submit a fictional business, approve it as Admin and select its name in Demo roles. Under Inventory add an item and a future deadline. Switch to Student and open Kitchens. Check stock after ordering.
7. For live updates use several tabs on the same Vite origin. Keep a different role in each. The tabs share localStorage changes and use sessionStorage for the selected role. Operate one control at a time. This simulation does not guarantee simultaneous multi-client transactions.

## Source tour

- src/main.jsx controls navigation, application state, registration, roles and notifications.
- src/data.js contains the 12 sellers, local prices, items and time helpers. Reset demo data after changing seed values.
- src/Market.jsx renders discovery, menus, filters, details and the hero.
- src/DeliveryFees.jsx opens the delivery fee calculator. src/pricing.js contains the rates.
- src/Checkout.jsx calculates the visible cart and renders checkout and wallet.
- src/orders.js validates orders, records transitions, restores stock and posts wallet transactions.
- src/Tracking.jsx covers queue, runner workflow, chat, ratings and complaints.
- src/Manage.jsx handles seller applications, inventory, approval and reporting.
- src/ui.jsx and src/styles.css contain the common controls and responsive styling.
- tests/orders.mjs exercises transaction rules. docs includes AI history, team planning, sources and viva practice.

## Demo limits

Use fictional input. Student profiles share one demo account, balance and cart. Login, password recovery, access controls, schedules, routes, earnings and ticket handling are simulations. The campus diagram simulates movement from the dispatch time. Photos are saved in the browser with limited space. Keep uploaded files small. Daily reporting uses Dhaka order creation dates. Sales exclude delivery credits. Credit amounts are BDT equivalents. Demo time slots are illustrative and independent of real opening hours. See docs/SOURCES.md and docs/PHOTOS.md for data and image provenance. Confirm image rights before public distribution.

## GitHub

Create your own repository. Use a private repository while reviewing third-party image permissions. Initialize the extracted project with git init -b main. Add a remote using your actual GitHub URL. Commit the AI-generated starter once, with accurate attribution. Each contributor should branch, change their own files, explain and test each change, then open a pull request. Record actual commits in docs/CONTRIBUTIONS.md.

## Campus map walkthrough

On desktop select Campus map in the header. On phones open the navigation menu and choose Campus map. Choose Cafeteria and Main Entrance, then Preview walk. The 12-second demonstration can pause, scrub or replay independently of actual order state. Select Deliver to Main Entrance to use it in checkout. The planner start is illustrative. Real orders always start at the selected shop's saved pickup zone.

Open the order ticket from Orders. When the runner selects On the Way, the marker follows the path using elapsed time from the order history. Open the same order in another role to see its current estimated position. Arriving at the marker does not complete a delivery. The assigned runner confirms handover. Same-stop orders need no walking animation.

The map is a schematic of campus landmarks, not a surveyed floor plan. No GPS coordinates are collected. See src/campus.js for the route network, src/CampusMap.jsx for drawing and playback, and tests/campus.mjs for all 64 combinations.

## Automatic homepage carousel

The sun and moon control changes theme. Its initial setting follows the device preference. The browser remembers the choice under uiu-theme.

The four homepage scenes show the rider, biryani, friends sharing an order and the runner handing over a meal. On the default motion setting each scene lasts eight seconds, then advances automatically. The four bars can also be used to jump to a scene. The first scene plays a muted MP4. Its fallback and the remaining three scenes use local WebP artwork. See src/Experience.jsx and src/experience.css. Reduced motion switches to manual selection. Offscreen playback stops to avoid unnecessary work. These scenes run independently of the tracker.

## Community section

Append #community to the site address to see the student group. The seven classmates and their UIU-style badges in src/students.webp are illustrations, with no real student details. The banner is completely still. The heading and both actions are HTML. Start selling and Join as a runner open the classroom application forms.

The website contains only the silent campus ride and the static images.

## Delivery tracker for Presentation 01

1. While connected to the internet, use Track in the header or the bottom navigation. The link #track opens the illustrated campus view. The link #track-google starts with Google Maps.
2. As Guest, choose one of three example orders. Press Quick demo for a 23-second run through Placed, Preparing, En route and Delivered. Press Replay trip to run it again. The examples also include a sample chat and receipt.
3. Switch to Google Maps for a public campus pin. Select Pickup, Runner when assigned, or Drop-off. Open map and Directions launch Google Maps. For the smooth scooter animation, zoom and dotted path, return to Campus route.
4. For a classroom order, choose delivery in checkout, then Track delivery in the order ticket. Use the same browser and site across role tabs. The demo examples appear when the active role has no eligible deliveries. Pickup orders use the collection flow.
5. Disconnecting pauses tracker updates and shows the offline state. On reconnection the tracker recalculates progress from elapsed time. The standalone HTML includes the site and media. Online tracking and Google Maps still need an internet connection.

The app requests a Google-hosted map only in the Google view. The public iframe receives a selected approximate coordinate. The app omits names, order IDs, room information and chat text from the URL. Public map links use Google Maps URLs with walking directions. Map availability depends on network access and browser embedding permissions. The Open map link is available if the browser blocks the embed. Indoor campus stops share the academic building pin. Locations around the field and entrance are estimates.

src/DeliveryTracker.jsx handles order choice and connectivity. src/DeliveryMap.jsx draws the schematic and manages Google Maps. src/delivery.js calculates the pin and ETA from the campus route, estimated preparation time and local order timestamps. The runner pin on Google Maps refreshes when moving every 15 seconds, or every 5 seconds in the quick demo, while the page is visible. There is no runner GPS feed or dispatch backend. For classroom orders only the assigned runner confirms delivery. The guest animation cannot update orders, credits or inventory.

### Research used for the tracker

- [Uber Eats order tracking](https://help.uber.com/ubereats/stores/article/check-the-status-of-my-order-?nodeId=14ad371a-cc67-408c-8d62-34bf738dc8c6) informed the order selection and the appearance of the courier marker after assignment.
- [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) documents the search and walking directions links.
- [UIU campus overview](https://www.uiu.ac.bd/about-uiu/uiu-campus/), [academic building](https://mapcarta.com/W499850413) and [field](https://mapcarta.com/W612500110) informed the approximate outdoor positions. The illustrative route is for presentation purposes.

## Delivery fees

Select **Nearby from ৳5** to try a distance or inspect a restaurant. The slider is a calculator only. Checkout uses the saved distance of the selected restaurant.

Canteens and pickups are free. Student kitchens keep their ৳15 rate. The off-campus fee is ৳5 per started kilometre to UIU, capped at ৳25. Select a single outlet per order. The classroom runner earns 15 credits on each completed delivery. Try the Khan’s Kitchen chicken biryani for ৳150 with no added fee. The BFC example costs ৳20 to deliver, and KFC costs ৳25.

Files in public/ are static assets. See docs/SOURCES.md for the restaurant and image references. Use footage cleared for your planned audience before a public commercial release.
