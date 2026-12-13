const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const exportsObject = {};
new Function('exports',ts.transpileModule(read('src/lib/orderHistory.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(exportsObject);
const { financialAmounts }=exportsObject;
test('order 1062 uses canonical subtotal, total discount and payable in every shared website view',()=>{
 const order={orderSubtotal:200,totalDiscountAmount:10,couponAmount:10,coupon:{discountAmount:10,code:'SAVE5'},quotedDeliveryCharge:70,finalPayableAmount:260};
 const f=financialAmounts(order,999);assert.equal(f.subtotal,200);assert.equal(f.discount,10);assert.equal(f.delivery,70);assert.equal(f.total,260);
 for(const file of ['src/components/OrderDetails.tsx','src/components/OrderConfirmationView.tsx']) assert.match(read(file),/financialAmounts\(/);
});
test('free shipping uses net quote and separate savings; full discount preserves zero; manual discount is included',()=>{
 const base={orderSubtotal:200,quotedDeliveryCharge:0,originalDeliveryCharge:70,shippingDiscountAmount:70,coupon:{isFreeShipping:true}};
 assert.equal(financialAmounts(base,0).shippingSaved,70);assert.equal(financialAmounts(base,0).total,200);
 assert.equal(financialAmounts({...base,totalDiscountAmount:200,finalPayableAmount:0},999).total,0);
 assert.equal(financialAmounts({orderSubtotal:200,totalDiscountAmount:30,couponAmount:10,quotedDeliveryCharge:70},0).total,240);
});
