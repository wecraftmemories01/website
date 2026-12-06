const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const cart = read('src/components/ClientCart.tsx');
const row = read('src/components/ui/DesktopCartItem.tsx');
const guest = read('src/components/GuestCheckoutPanel.tsx');
const member = read('src/components/CheckoutPanel.tsx');
test('cart renders one responsive product row and preserves image optimization',()=>{
 assert.equal((cart.match(/<DesktopCartItem\b/g)||[]).length,1);
 assert.doesNotMatch(cart,/<MobileCartItem\b/);
 assert.match(row,/publicImageUrl\(item.imagePath\)/);
 assert.doesNotMatch(row,/\bunoptimized\b/);
 assert.match(row,/onIncrease/);assert.match(row,/onDecrease/);assert.match(row,/onRemove/);
});
test('cart retains blocked stock, pending quantity changes and gift notes safeguards',()=>{
 assert.match(cart,/const checkoutDisabled = !hasItems \|\| savingQuantityIds.length > 0\s*\|\|\s*hasUnsavedGiftMessages/);
 assert.match(cart,/disabled=\{checkoutDisabled\}/);
 assert.match(cart,/unavailableSellItems.length === 0/);
 assert.match(cart,/saveHamperGiftMessages\(line\)/);
 assert.match(cart,/isAuthenticated \? "\/checkout" : "\/guest_checkout"/);
});
for(const [name,src] of [['guest',guest],['signed-in',member]]){
 test(`${name} checkout has one payment action with item review before the final total`,()=>{
  assert.equal((src.match(/onClick=\{placeOrder\}/g)||[]).length,1);
  assert.ok(src.indexOf('className="wcm-checkout-items"')<src.indexOf('className="wcm-checkout-totals"'));
  assert.match(src,/className="site-button-primary wcm-checkout-pay-button"/);
  assert.match(src,/src=\{safeImg\(it.img\)\}/);
  assert.match(src,/giftMessages/);
 });
}
test('guest checkout hides final total and disables ordering until a delivery quote exists',()=>{
 assert.match(guest,/currentDeliveryCharge === null \? "Pending delivery"/);
 assert.match(guest,/!hasAddress \|\| !selectedAddressId \|\| currentDeliveryCharge === null \|\| guestCouponBusy/);
 assert.match(guest,/Number.isFinite\(entry.value\) && entry.value >= 0/);
 assert.match(guest,/fetchAndCacheDeliveryCharge\(selectedPincode\)/);
});
test('signed-in checkout preserves delivery readiness and coupon processing',()=>{
 assert.match(member,/!hasAddress \|\|\s*!isDeliveryReady/);
 assert.match(member,/applyCouponCode\(couponCodeInput\)/);
 assert.match(member,/fetchAndCacheDeliveryCharge\(address.pincode\)/);
});
