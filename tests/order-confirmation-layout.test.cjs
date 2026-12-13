const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const view=read('src/components/OrderConfirmationView.tsx');
const guest=read('src/components/GuestOrderSuccessClient.tsx');
test('confirmation inherits the same width as the shared storefront shell',()=>{
  const shell=read('src/app/layout.tsx');
  assert.match(shell,/max-w-\[1480px\]/);
  assert.match(view,/<div className="w-full min-w-0 pb-8/);
  assert.doesNotMatch(view,/max-w-\[1160px\]/);
  assert.match(view,/lg:grid-cols-\[minmax\(0,1\.8fr\)_minmax\(300px,1fr\)\]/);
});
test('guest access is embedded after the confirmation hero, and never shown for registered orders',()=>{
  assert.match(guest,/<OrderConfirmationView order=\{order\} guest guestAccess=\{trackingCard\}/);
  assert.doesNotMatch(guest,/<>{trackingCard}/);
  const accessIndex=view.indexOf('{guest && guestAccess}');
  assert.ok(accessIndex>view.indexOf('Hooray! A little joy'));
  assert.ok(accessIndex>view.indexOf('Order total'));
  assert.ok(accessIndex<view.indexOf('What happens next?'));
  assert.match(read('src/components/OrderSuccessClient.tsx'),/<OrderConfirmationView order=\{order\} \/>/);
});
test('private access controls preserve tracking, receipt, code and WhatsApp actions with an error fallback',()=>{
  assert.match(guest,/aria-labelledby="guest-access-title"/);
  assert.match(guest,/copyTrackingLink\(tracking\)/);
  assert.match(guest,/copyPrivateText\(code\)/);
  assert.match(guest,/onClick=\{saveReceipt\}/);
  assert.match(guest,/href=\{whatsapp\} target="_blank" rel="noopener noreferrer"/);
  assert.match(guest,/Press Send in WhatsApp/);
  assert.match(guest,/guestAccess=\{trackingCard\}/);
  assert.match(view,/!loading && guest && guestAccess/);
});
test('modified TSX compiles without syntax errors',()=>{
  for(const source of [view,guest]){
    const result=ts.transpileModule(source,{reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,isolatedModules:true}});
    assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);
  }
});
