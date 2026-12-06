const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const detail=read('src/components/ProductDetails.tsx');
const css=read('src/app/products/[slug]/product-details.css');
test('one title and one primary purchase panel on every viewport',()=>{
 assert.equal((detail.match(/<h1>/g)||[]).length,1);
 assert.equal((detail.match(/className="wcm-pdp-actions"/g)||[]).length,1);
 assert.match(css,/grid-template-areas:"gallery intro" "gallery buy"/);
 assert.match(css,/grid-template-areas:"intro" "gallery" "buy"/);
});
test('gallery still uses optimized images, normalized URLs and keyboard viewer',()=>{
 assert.match(detail,/publicImageUrl\(src\)/);
 assert.doesNotMatch(detail,/unoptimized/);
 assert.match(detail,/dialogRef.current.showModal\(\)/);
 assert.match(detail,/ArrowLeft/);assert.match(detail,/ArrowRight/);
 assert.match(detail,/aria-pressed=\{currentIndex===i\}/);
});
test('all main actions retain checkout and price/stock safeguards',()=>{
 assert.match(detail,/const cannotPurchase = isOutOfStock \|\| !hasPrice/);
 assert.match(detail,/const purchaseDisabled = cannotPurchase \|\| adding/);
 assert.match(detail,/if \(cannotPurchase\)/);
 assert.match(detail,/onClick=\{addAction\}/);assert.match(detail,/onClick=\{buyAction\}/);
 assert.match(detail,/DeliveryQuote items=\{\[\{productId:_id,quantity\}\]\}/);
});
test('quick purchase dock only appears when actions have passed above viewport',()=>{
 assert.match(detail,/!entry.isIntersecting && entry.boundingClientRect.bottom <= \(entry.rootBounds\?\.top \?\? 0\)/);
 assert.match(detail,/showDock&&!lightboxOpen&&!cannotPurchase/);
});
test('product anchors, genuine reviews and policies are retained',()=>{
 for(const id of ['product-information','product-reviews'])assert.ok(detail.includes(`href="#${id}"`));
 assert.match(detail,/id="product-recommendations"/);
 assert.match(detail,/VerifiedReviews productId=\{_id\}/);
 assert.match(detail,/DOMPurify.sanitize\(longDescription\)/);
 assert.match(detail,/href="\/shipping"/);assert.match(detail,/href="\/returns"/);
 assert.match(read('src/app/products/[slug]/page.tsx'),/import "\.\/product-details.css"/);
});
