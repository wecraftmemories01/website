WeCraftMemories V59 — Cart and checkout redesign

Install after the latest V59 website account, listing and product-details patches. Extract the ZIP into the website project root and overwrite the listed files. No API or admin changes, new dependencies or migrations.

Changes: unified responsive cart rows; separate order subtotal, delivery estimate and support; expandable hamper gift messages; saved products and recommendations preserved; single payment action on guest and customer checkout; guest contact fields and address layout; collapsible item review; clearer coupon and total summary. Guest checkout now requires a valid, finite non-negative delivery quote before enabling Place order, and provides retry controls. The existing backend order/payment creation and Razorpay verification handlers are retained. The guest save-for-later action is hidden (requires an account). On mobile payment is in the flow after the final price summary, not a duplicate fixed bar.

Build: npm run build
Tests: node --test tests/cart-checkout-redesign.test.cjs
Full existing suite: node --test tests/*.test.cjs (TypeScript must be resolvable; install normal project dependencies).

Validation: 6 new source-level tests passed; 78 total tests passed, 13 failed, same exact failed test names as baseline. All 143 TS/TSX files passed transpilation checks (not a full typecheck). Representative DOM extracted from real JSX with mocked state and mock child components was checked at 320, 390, 640, 768, 1024, 1280, 1440 and 1612px for three views. No horizontal overflow was detected in measured sections. Preview screenshots omit the shared header and contain sample data; mock icons and supporting controls differ from the real page. No full npm production build or live authenticated browser/payment test was performed in this environment.

Staging checklist: test guest and signed-in checkout, quantity updates and removal, save for later, unavailable products, hamper gift notes, pincode success/failure/retry, changing delivery/billing addresses, eligible/ineligible coupons including free shipping, checkout button while loading or saving, and Razorpay success/failure/cancellation on both mobile and desktop. Verify payment and order totals against server responses.
