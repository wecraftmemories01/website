const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('hero uses live catalogue imagery and real exhibition fallback on mobile',()=>{
 const hero=read('src/components/HeroClient.tsx');const css=read('src/app/globals.css');
 assert.match(hero,/src="\/images\/stall_nov_2025\/stall-3\.jpeg"/);assert.ok(fs.existsSync(path.join(root,'public/images/stall_nov_2025/stall-3.jpeg')));assert.match(hero,/slide.image/);assert.doesNotMatch(hero,/hidden min-/);
 assert.match(css,/\.boutique-hero \{ grid-template-columns: 1fr;/);assert.match(css,/\.boutique-hero-art \{ min-height: 0; aspect-ratio:/);
});
test('header retains cart and auth synchronization, direct search, tracking and mobile navigation',()=>{
 const header=read('src/components/layout/Header.tsx');
 for(const marker of ['fetchCartCountUtil','cartChanged','authChanged','getStoredAccessToken','/track-order','/products?q=','role="search"','drawerRef','DeliveryPincodeInput'])assert.ok(header.includes(marker),marker);
 assert.doesNotMatch(header,/searchOpen/);
});
test('gift finder and real categories use the existing filter contract',()=>{
 const home=read('src/components/BoutiqueDiscovery.tsx');for(const n of [199,499,999])assert.ok(home.includes(`/products?max=${n}`));assert.match(home,/\/products\?stock=1/);
 assert.match(read('src/components/HomeCategoryStrip.tsx'),/\/products\?category=\$\{encodeURIComponent\(id\)\}/);
 const listing=read('src/components/ProductsClient.tsx');assert.match(listing,/searchParams\.get\("max"\)/);assert.match(listing,/searchParams\.get\("category"\)/);assert.match(listing,/searchParams\.get\("stock"\)/);
});
test('redesign preserves real review, credibility and support modules',()=>{
 const home=read('src/components/HomePageClient.tsx');for(const marker of ['<VerifiedReviews','<Credibility','<HomeGallery','<HomeAssistance','<HomeHamperGrid','<HomeProductGrid'])assert.ok(home.includes(marker),marker);
 assert.doesNotMatch(home,/1,000\+|4\.9 average|Verified Buyer/);
});
test('product purchase guards, guest cart and analytics remain present',()=>{
 const card=read('src/components/ProductCardClient.tsx');for(const marker of ['hasValidSellPrice','product.isAvailableForSale === false','wcm_guest_cart_v1','addToCart(','trackStep("add_to_cart"','cartChanged'])assert.ok(card.includes(marker),marker);
 const detail=read('src/components/ProductDetails.tsx');for(const marker of ['cannotPurchase','proceedBuyNow','/guest_checkout','DeliveryQuote','ShoppingHelp','wcm-pdp-dock','VerifiedReviews','RecentlyViewed'])assert.ok(detail.includes(marker),marker);
 assert.match(detail,/className="wcm-pdp-actions"/);assert.match(detail,/onClick=\{buyAction\}/);
});
test('install prompt does not block checkout, and both checkouts keep a bag route',()=>{
 assert.match(read('src/components/PWAInstallPrompt.tsx'),/pathname !== "\/profile"/);
 for(const f of ['GuestCheckoutPanel','CheckoutPanel']){const s=read(`src/components/${f}.tsx`);assert.match(s,/aria-label="Checkout progress"/);assert.match(s,/href="\/cart"/);}
});
