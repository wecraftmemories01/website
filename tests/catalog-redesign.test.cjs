const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('shop has one main heading, category shortcuts from API and removable filter chips',()=>{
 const s=read('src/components/ProductsClient.tsx');
 assert.equal((s.match(/<h1\b/g)||[]).length,1);
 assert.match(s,/filterProps\.categoryOptions\.filter/);
 assert.match(s,/toggleSelection\("category",category\.id\)/);
 assert.match(s,/aria-label="Clear all product filters"/);
 assert.match(s,/updateUrl\(\{min:null,max:/);
});
test('listing styling is route-specific; grid and loading skeleton share the same responsive rules',()=>{
 const s=read('src/components/ProductsClient.tsx'),css=read('src/app/products/catalog.css');
 assert.match(read('src/app/products/page.tsx'),/import "\.\/catalog\.css"/);
 assert.match(read('src/components/ProductGrid.tsx'),/wcm-catalog-grid/);
 assert.match(s,/wcm-catalog-skeleton/);
 assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/\.wcm-catalog-grid \.boutique-product-card/);
});
test('purchase and optimized image-loading behavior is retained',()=>{
 const s=read('src/components/ProductCardClient.tsx');
 for(const marker of ['<Image','publicImageUrl(product.productImage)','onError={() => setImgError(true)}','hasValidSellPrice','product.isAvailableForSale === false','wcm_guest_cart_v1','addToCart(','cartChanged','favouritesClient.toggle'])assert.ok(s.includes(marker),marker);
 assert.doesNotMatch(s,/\bunoptimized\b/);
});
test('drawer scroll lock, focus restoration and page-scoped sorting are retained',()=>{
 const s=read('src/components/ProductsClient.tsx');
 for(const marker of ['aria-modal="true"','filterTriggerRef.current?.focus','style.position = "fixed"','Escape','Price sorting applies to this page only.','if (aValid !== bValid) return aValid ? -1 : 1','params.set("page", String(next))'])assert.ok(s.includes(marker),marker);
});
test('changed TSX sources parse and transpile',()=>{
 for(const file of ['src/app/products/page.tsx','src/components/ProductsClient.tsx','src/components/ProductGrid.tsx','src/components/ProductCardClient.tsx','src/components/SidebarFilters.tsx']){
  const s=read(file);const ast=ts.createSourceFile(file,s,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);assert.equal(ast.parseDiagnostics.length,0,file);
  const out=ts.transpileModule(s,{fileName:file,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});assert.equal(out.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,file);
 }
});
