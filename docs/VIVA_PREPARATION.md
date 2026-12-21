# Individual viva practice

Trace each answer in the running source and explain it in your own words.

## Mirajul — Market.jsx and Checkout.jsx

1. **What does a category select?** The category index is saved in filters and compared with item.cat.
2. **How does search work?** matches normalizes case and apostrophes before checking item, vendor and category.
3. **How is the cart shared?** App supplies db.cart and change through Context.
4. **Why keep one shop per cart?** One order has one kitchen queue and pickup point.
5. **What does reduce calculate?** It sums price multiplied by quantity across the cart.
6. **How is a guest cart retained?** Switching the demo identity leaves the stored cart intact.
7. **What sets the delivery fee?** Pickup and canteen delivery cost zero. Student kitchens charge 15. External deliveries cost 5 per started km to UIU, capped at 25. A runner earns 15 separately on delivery.
8. **How is the token built?** place increments the serial and pads it to three digits.
9. **What is controlled input?** React state supplies the value and updates it on change.
10. **Why validate again at checkout?** Price or stock may have changed since an item was added.

## Imon — Manage.jsx and orders.js

1. **Where is shop selection saved?** The current shop ID is in React state and sessionStorage.
2. **How does editing work?** BusinessForm finds the item by ID and merges validated field values.
3. **How is sold out represented?** A stock count of zero disables adding the item.
4. **When is stock reserved?** After checkout validation and payment checks.
5. **How is the next status determined?** flow returns a sequence indexed by the current status.
6. **How is pickup completed?** The owner transitions Ready to Collected.
7. **How does rejection work?** A placed order closes, restores stock and refunds wallet payment.
8. **Why copy item prices?** Receipts should retain the agreed price after a menu edit.
9. **What happens to removed cart items?** Management removes their matching cart lines.
10. **What is revenue?** Completed order totals less customer delivery fees.

## Kamini — Manage.jsx and Tracking.jsx

1. **Where are applications stored?** The applications array includes the role and approval status.
2. **How is double approval avoided?** Approval checks the current record is still pending.
3. **How does an approved seller get a shop?** A new record is appended and its ID stored on the application.
4. **How does deactivation work?** The active flag filters discovery and blocks checkout.
5. **How are reports dated?** day uses the UTC+6 Dhaka date.
6. **How are tickets connected?** Each complaint stores the original order ID.
7. **How does a reply reach a student?** A ticket update records a response and notification.
8. **How is evidence previewed?** FileReader converts a local image to a data URL.
9. **Why is this demo login insecure?** Users control browser storage and the role switcher.
10. **What would a backend enforce?** Server-side identity, approval checks and per-shop access.

## Faysal — Tracking.jsx and orders.js

1. **How does route matching work?** A matching pickup and a matching destination each add a point.
2. **Why are some jobs hidden?** Only ready unassigned deliveries or the current runner’s jobs qualify.
3. **How does offline mode work?** It hides new requests and blocks runner transitions.
4. **Where is assignment stored?** The order assigned field holds the runner identity.
5. **What stops another runner from picking up?** transition checks the assigned actor.
6. **When does a runner earn?** On the transition to Delivered.
7. **Why cannot delivery pay twice?** Completed orders fail the live check.
8. **How do earnings work?** Wallet filters ledger entries by runner identity.
9. **What does the runner marker show?** An estimated walking position derived from dispatch time and route length.
10. **What would handle concurrent requests?** A conditional database update within a transaction.

## Anik — ui.jsx, Tracking.jsx and Manage.jsx

1. **What are props?** Inputs such as label and options passed into Field.
2. **What is Context?** A shared value consumed by useApp in nested components.
3. **What does useEffect do?** Registers and cleans up storage and keyboard listeners.
4. **How are messages separated?** Filters match the order ID and both participant identities.
5. **What is the unread indicator?** A notification without its read flag.
6. **What separates shop and runner ratings?** The rating and runnerRating fields.
7. **How is a PDF created?** Reports dynamically loads jsPDF and passes rows into AutoTable.
8. **Why share filtered rows?** The export and visible table must agree.
9. **How is the mobile layout chosen?** CSS media queries change grids, navigation and spacing.
10. **Why limit file sizes?** Browser storage capacity is limited and data URLs increase size.

## Map follow-up

- **How does the runner move?** On the Way records a timestamp. Elapsed seconds divided by the route duration give a fraction. routePosition interpolates along successive line segments. The order stays open until the assigned runner confirms delivery.
- **How is the path chosen?** routeFor visits the least-cost pending node first. Positive edge weights are estimated walking seconds. The route accumulates intermediate turns for rendering.
- **What does preview change?** It uses a separate 12-second clock in React, isolated from order history and credits.

## How does the homepage rotate automatically?

The active progress bar uses an eight-second CSS animation. Its animationend event advances React state, wrapping back to the first scene with the remainder operator. The page observes visibility to stop background playback when the header leaves the viewport. Users who prefer reduced motion can switch scenes using the four selectors. The student panel is a static illustration with two HTML buttons. The separate Bangla demo video never loads in the app.

## Delivery tracking questions

- **Which data comes from Google?** The map displayed in the iframe and the walking directions when opened in Google Maps. React calculates the displayed ETA and runner position locally. The app never requests device location.
- **Why does the pin stay still indoors?** There is one approximate public building coordinate for indoor stops. Campus route can show more detail on its schematic.
- **What happens offline?** Browser online and offline events control the tracker clock and map. When the tab becomes visible or connectivity returns, elapsed time determines the current position. A browser can report online even if it cannot reach Google.
- **How does the demo differ from an order?** The 23-second demo creates temporary states without writing them to storage. A classroom order requires the assigned runner to confirm handoff. The separate campus planner uses a 12-second walk to preview a path.
- **What would a production implementation require?** Authenticated runner location updates with consent, server-side order permissions, live updates for the intended participants and handling for stale locations.
