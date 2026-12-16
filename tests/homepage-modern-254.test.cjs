const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('modern hero preserves configured desktop/mobile media and falls back to live catalogue and genuine exhibition photography',()=>{
    const hero=read('src/components/HeroClient.tsx');
    for(const marker of ['settings.heroImage','settings.mobileHeroImage','settings.heroTitle','settings.heroKicker','settings.heroButton','settings.heroDescription','slide.image','/images/stall_nov_2025/stall-3.jpeg','/products?category='])assert.ok(hero.includes(marker),marker);
    assert.doesNotMatch(hero,/home-hero-secondary-photo/);
});
test('category discovery is an uncapped, scrollable rail with explicit accessible controls',()=>{
    const rail=read('src/components/HomeCategoryStrip.tsx');
    assert.match(rail,/display\.map\(/);
    assert.doesNotMatch(rail,/display\.slice/);
    for(const marker of ['ResizeObserver','scrollBy','Previous categories','More categories','prefers-reduced-motion','o.image||c.image'])assert.ok(rail.includes(marker),marker);
});
test('product discovery remains guarded and offers optional second row without changing shopping actions',()=>{
    const grid=read('src/components/HomeProductGrid.tsx');
    for(const marker of ['eligibleHomeProducts(products)','eligibleHomeProducts(newest)','eligibleHomeProducts(budget,499)','expanded?8:4','aria-expanded={expanded}','setExpanded(false)','<ProductCardClient product={p}/>', '/products?max=499'])assert.ok(grid.includes(marker),marker);
});
test('all modern homepage components parse and scoped CSS retains mobile and reduced motion layouts',()=>{
    for(const filename of ['HeroClient','HomeIntro','HomeCategoryStrip','HomeProductGrid','HomeHamperGrid','BoutiqueDiscovery','HomePageClient']){
        const s=ts.createSourceFile(filename+'.tsx',read('src/components/'+filename+'.tsx'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
        assert.equal(s.parseDiagnostics.length,0,filename);
    }
    const css=read('src/app/homepage.css');
    assert.match(css,/\.home-editorial \.boutique-hero-copy a:focus-visible/);
    assert.match(css,/\.home-category-grid \{[^}]*overflow-x: auto/);
    assert.match(css,/\.home-editorial \.boutique-product-card \{/);
    assert.match(css,/\.home-product-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
    assert.match(css,/prefers-reduced-motion: reduce/);
});
