'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const page=read('src/app/track-order/page.tsx');
test('tracking uses the shared storefront canvas rather than a nested narrow container',()=>{
    const root=read('src/app/layout.tsx');
    assert.match(root,/wcm-storefront-container w-full max-w-\[1480px\]/);
    assert.match(root,/<Header containerClass=\{CONTAINER\}/);
    assert.match(root,/className=\{`\$\{CONTAINER\} py-4 sm:py-7`\}/);
    assert.match(page,/<div className="w-full min-w-0 space-y-5/);
    assert.doesNotMatch(page,/<main\b|max-w-5xl/);
    assert.match(page,/lg:grid-cols-\[minmax\(0,1fr\)_minmax\(340px,0\.55fr\)\]/);
});
test('loaded order gives priority to status and keeps alternate lookup and recovery available',()=>{
    assert.match(page,/\{order \? <>/);
    assert.match(page,/tracking-status-heading/);
    assert.match(page,/tracking-shipments-heading/);
    assert.match(page,/Track another order/);
    assert.match(page,/fieldset[\s\S]*Recovery method/);
    assert.match(page,/load\(activeToken,true\)/);
    assert.match(page,/if\(!keepCurrent\)setOrder\(null\)/);
});
test('recovery navigation does not replace the secret tracking fragment',()=>{
    assert.doesNotMatch(page,/href="#recover"/);
    assert.match(page,/getElementById\("tracking-recover-heading"\)\?\.focus\(\)/);
    assert.match(page,/history\.replaceState\(history\.state,''[\s\S]*#\$\{token\}/);
});
test('main timeline displays shipment numbers and accurately labels recorded updates',()=>{
    assert.match(page,/shipmentNumber\?:number/);
    assert.match(page,/Shipment \{s\.shipmentNumber\}/);
    assert.match(page,/Order and shipment updates, with the most recent recorded events first/);
    assert.match(page,/i===0&&s\.date&&<span[^>]*>Latest recorded update/);
});
