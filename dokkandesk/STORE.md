# DokkanDesk Store · ENG ALSHAHAT

The customer visits /, searches by name, SKU or variant, adds items to the bag, enters an Egyptian mobile number and delivery address, then submits a cash-on-delivery order. The receipt gives the order ID and final amount. The seller opens /?desk and uses Refresh orders to see new sales. Each website order arrives as Confirmed with inventory reserved. Set packaging cost and courier before dispatch. Use Returned or Refused to release stock on failed deliveries.

## Run the shared store

Use Node 24 (with built-in SQLite and TypeScript support). Run these commands in the unzipped directory in PowerShell.

    npm ci
    npm run build
    $env:OWNER_PASSWORD = Read-Host -MaskInput "Unique owner password, at least 16 characters"
    npm start

Open http://localhost:3000 and http://localhost:3000/?desk. Keep this password in a password manager. Restart with a different environment value to rotate it. Sessions expire after eight hours or on server restart.

The default SQLite file is data/store.sqlite. For a separate trial, before npm start set DATA_DIR to a separate empty directory and SAMPLE_CATALOG to yes. These switches affect initial creation only. The trial starts with 12 products and no orders. Never put customer information or passwords in Git.

## Client installation

1. Use one dedicated domain, one Node process and one persistent local volume per seller. Deploy the included Dockerfile or run the Node commands on a server with a persistent disk. Use HTTPS with a reverse proxy. Set STORE_ORIGIN to the exact public HTTPS origin without a trailing slash. Set a unique OWNER_PASSWORD through the host secret manager. Mount a private writable volume at /data for Docker. Bind the published container port to loopback behind the proxy. For Node outside Docker set DATA_DIR to an absolute persistent directory. Keep the database outside the web root.
2. The default request limit uses the immediate peer IP. Behind a trusted proxy, overwrite X-Real-IP with the actual client address, prevent direct access to the app port and set TRUST_PROXY=yes. Configure request limits and abuse monitoring at the proxy. Only accept orders after testing with your own phone.
3. Open /?desk and set store name, logo, WhatsApp and delivery cost. Add one inventory entry per variant, a publicly accessible HTTPS product image URL, description, purchase price, retail price and quantity. Use original images and seller-approved descriptions. Publish your contact, delivery, privacy and returns terms before launch.
4. Check an order from a second device, gross total, receipt, stock reservation, return, and label. Export backups regularly and protect them as sensitive data. Test restores in a separate installation. A restore replaces the whole store. Refresh before editing when another order arrives. Version conflicts reject stale saves.
5. This version is for small shops. It keeps the desk as a single versioned record. Owner updates have a 16 MB request limit. Monitor size and migrate before reaching that limit. Website shipping is charged at the configured flat fee and treated as pass-through. COD is collected by the courier. Online card processing, automatic courier dispatch and payment verification are outside this version.

## Portfolio demo

The static export on GitHub Pages stores fictional orders in the current browser. It never forwards orders to a seller. The storefront is the default route. Use the link after checkout to inspect the order in the dashboard. Clear site data only after backing up anything you need. Never use the public demo with personal details. A static hosting upload alone cannot run the shared server.

## Tests

After building, run npx playwright install chromium and node store-test.mjs. The test creates a temporary SQLite database and uses independent customer and owner sessions. Set CHANNEL=chrome to use a locally installed Chrome instead. For the offline sample dashboard use node record.mjs --test. See DEMO_RECORDING.md for the owner walkthrough.
