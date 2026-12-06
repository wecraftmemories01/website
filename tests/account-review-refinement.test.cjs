const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
// This helper uses only a string type guard, so native Node TS stripping can load it.
const helper=read('src/lib/reviewInvitation.ts').replace('value: unknown','value').replace('hash: string, saved: unknown','hash, saved').replaceAll('): string {',') {').replaceAll('export ','');
const {parseReviewCode,resolveReviewCode}=new Function(`${helper};return {parseReviewCode,resolveReviewCode}`)();
const valid='a'.repeat(64), other='b'.repeat(64);
test('review accepts complete private URL or raw code',()=>{assert.equal(parseReviewCode('https://wecraftmemories.com/review#'+valid),valid);assert.equal(parseReviewCode(valid),valid);});
test('review refresh uses history state, new invitation takes precedence',()=>{assert.equal(resolveReviewCode('',valid),valid);assert.equal(resolveReviewCode('#'+other,valid),other);});
test('invalid explicit invitation cannot fall back to another code',()=>{assert.equal(resolveReviewCode('#invalid',valid),'');assert.equal(parseReviewCode(''), '');assert.equal(parseReviewCode(null),'');});
test('review request stays in POST body, history state persists, completed code cleared',()=>{const src=read('src/app/review/page.tsx');assert.match(src,/history\.replaceState\(\{\.\.\.history\.state,\[REVIEW_HISTORY_KEY\]/);assert.match(src,/postReview\('invitation',\{token\}/);assert.match(src,/postReview\('submit',\{token,/);assert.match(src,/rememberCode\(''\);setState\('done'\)/);assert.match(src,/referrerPolicy:'no-referrer'/);});
test('profile navigation retains old deep links and adds favourites and overview',()=>{const src=read('src/components/ProfileClient.tsx');for(const tab of ['overview','profile','security','addresses','orders','favourites'])assert.match(src,new RegExp('key:"'+tab+'"'));assert.match(src,/router\.replace\(`\?tab=\$\{tab\}`/);assert.match(src,/ProfileOrders apiBase/);assert.match(src,/ProfileFavourites customerId/);});
test('account styles are route scoped and responsive',()=>{const css=read('src/app/profile/account.css');assert.match(read('src/app/profile/page.tsx'),/import "\.\/account\.css"/);assert.match(css,/max-width:899px/);assert.match(css,/max-width:560px/);assert.match(css,/focus-visible/);});
