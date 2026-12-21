# Data flow

App in main.jsx supplies Context. The UI calls change with a synchronous operation. It loads a fresh copy of the database, applies the operation, writes a single localStorage value, then updates React. If validation throws, that copy is discarded. A storage listener refreshes other tabs. Navigation and forms hold temporary state in React. Selected roles are tab-specific.

Orders contain a snapshot of prices and quantities. Inventory price changes do not rewrite order history. The token is a local serial. flow in orders.js defines separate pickup and delivery paths. transition enforces the next valid step, actor and assignment. Only the first delivery completion pays a runner. Pay and refund entries appear in the ledger. Reports filter orders by day and shop and use the same records for the table and PDF.

For Presentation 02, move these operations behind authenticated server endpoints. Use database transactions for stock and payments, a uniqueness constraint for ledger entries and runner assignments, server-enforced permissions, per-user profiles, real schedule validation and an event stream for order updates. The current device-local simulation is for demonstration only.
