const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const defaults=JSON.parse(read('src/lib/homepageDefaults.json'));
function mount(file, states=[], harness={}){
  let index=0;
  const jsx=(type,props)=>({type,props});
  const react={useState(initial){const i=index++;return [i<states.length?states[i]:typeof initial==='function'?initial():initial,next=>harness.setState?.(i,next)];},useEffect(fn,deps){harness.effects?.push({fn,deps});},useRef(v){return {current:v};},useId(){return 'fixture';}};
  const m={exports:{}};
  const source=ts.transpileModule(read('src/components/'+file+'.tsx'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true},reportDiagnostics:true});
  assert.equal(source.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
  const req=name=>name==='react/jsx-runtime'?{jsx,jsxs:jsx,Fragment:'fragment'}:name==='react'?react:name==='next/link'?{__esModule:true,default:'a'}:name==='next/image'?{__esModule:true,default:'img'}:name==='./HamperMediaImage'?{__esModule:true,default:'media'}:name==='@/lib/homepage'?{defaultHomepage:defaults}:name==='@/lib/homepageDefaults.json'?{__esModule:true,default:defaults}:{};
  new Function('require','module','exports',source.outputText)(req,m,m.exports);
  return m.exports;
}
function carousel(tree){return nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='HeroPhotoCarousel');}
function showCarousel(tree){const component=carousel(tree);return component?.type(component.props);}
function nodes(tree){return Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.props?.children)]:[];}
function text(tree){return Array.isArray(tree)?tree.map(text).join(' '):tree&&typeof tree==='object'?text(tree.props?.children):typeof tree==='string'||typeof tree==='number'?String(tree):'';}
function links(tree){return nodes(tree).map(n=>n.props?.href).filter(Boolean);}
const info={stallUnits:34,exhibitions:3,whatsapp:'919999999999',supportEmail:'test@example.com',supportPhone:'9999999999'};
const reviews=[{rating:5},{rating:3}];
test('homepage proof uses actual exhibition units plus historical balance and the recent verified review sample',()=>{
  const tree=mount('StorefrontTrust',[info,reviews]).HomeConfidence({showReviews:true});
  assert.match(text(tree),/2,534 items sold at exhibitions/);
  assert.match(text(tree),/3 completed exhibitions/);
  assert.match(text(tree),/4\.0\s*\/5 from verified purchases/);
  assert.match(text(tree),/2\s+recent\s+reviews/);
  for(const href of ['/stalls','#home-customer-reviews','/shipping','/returns','/contact','/track-order'])assert.ok(links(tree).includes(href),href);
});
test('missing or disabled review data does not show a fabricated rating or count',()=>{
  const fallback=mount('StorefrontTrust',[null,[]]).HomeConfidence({});
  assert.match(text(fallback),/Meet us at our exhibitions/);assert.doesNotMatch(text(fallback),/items sold|\/5 from verified/);
  const disabled=mount('StorefrontTrust',[info,reviews]).HomeConfidence({showReviews:false});
  assert.ok(!links(disabled).includes('#home-customer-reviews'));assert.doesNotMatch(text(disabled),/\/5 from verified/);
});
test('assistance exposes real support settings and falls back to contact page when WhatsApp is not configured',()=>{
  const args={title:'A gift for you',description:'Ask about gifts'};
  const live=mount('StorefrontTrust',[info,null]).HomeAssistance(args);
  assert.ok(links(live).some(h=>h.startsWith('https://wa.me/919999999999?text=')));
  assert.ok(links(live).includes('mailto:test@example.com'));assert.ok(links(live).includes('tel:9999999999'));
  const fallback=mount('StorefrontTrust',[null,null]).HomeAssistance(args);
  assert.ok(links(fallback).includes('/contact'));assert.ok(!links(fallback).some(h=>h.includes('wa.me')));
  assert.match(text(fallback),/A gift for you/);
  const broken=mount('StorefrontTrust',[{...info,packagingImage:'/images/gift.jpg'},'/images/gift.jpg']).HomeAssistance(args);
  assert.ok(nodes(broken).some(n=>n.props?.src==='/images/stall_nov_2025/stall-4.jpeg'));
});
test('hero respects custom desktop and mobile media and copy; default carousel links real categories',()=>{
  const photos=[{id:'a',name:'Flowers',image:'/flower.jpg'},{id:'b',name:'Charms',image:'/charm.jpg'}];
  const tree=mount('HeroClient').default({photos});const component=carousel(tree);assert.deepEqual(component.props.slides.map(s=>s.href),['/products?category=a&stock=1','/products?category=b&stock=1']);assert.ok(links(showCarousel(tree)).includes('/products?category=a&stock=1'));
  const custom=mount('HeroClient').default({photos,settings:{...defaults,heroTitle:'Custom title',heroButton:'Shop now',heroImage:'/desktop.jpg',mobileHeroImage:'/mobile.jpg'}});
  assert.match(text(custom),/Custom title/);assert.match(text(custom),/Shop now/);for(const image of ['/desktop.jpg','/mobile.jpg'])assert.ok(nodes(custom).some(n=>n.props?.src===image));assert.equal(carousel(custom),undefined);
  const fallback=showCarousel(mount('HeroClient').default({photos:[]}));assert.ok(nodes(fallback).some(n=>n.props?.src==='/images/stall_nov_2025/stall-3.jpeg'));
});
test('occasion links respect configured collections and otherwise search available products; no blank photo tiles',()=>{
  const {HomeOccasions}=mount('BoutiqueDiscovery');const tree=HomeOccasions({occasions:[{title:'Birthday',query:'Birthday',collectionSlug:'birthday',image:''},{title:'Return gifts',query:'Return gift',collectionSlug:'',image:''}],collections:[{name:'Birthday',slug:'birthday',count:5}],categories:[]});
  assert.ok(links(tree).includes('/collections/birthday'));assert.ok(links(tree).includes('/products?q=Return%20gift&stock=1'));assert.ok(links(tree).includes('/products?stock=1'));
  assert.ok(!nodes(tree).some(n=>n.type==='media'));assert.equal(HomeOccasions({occasions:[],collections:[]}),null);
});
test('new collection layout preserves direct links and hides image slots for image-free collections',()=>{
  const tree=mount('HomeCollections').default({initialThemes:[{_id:'a',name:'Floral edit',image:'/flower.jpg'},{_id:'b',name:'Festive gifts'}],initialCollections:[]});
  assert.ok(links(tree).includes('/products?theme=a'));assert.ok(links(tree).includes('/products?theme=b'));
  assert.equal(nodes(tree).filter(n=>n.type==='media').length,1);assert.doesNotMatch(text(tree),/Find your kind of happy/);
});
test('homepage section preferences and existing purchase card stay intact; new CSS parses',()=>{
  assert.match(read('src/components/HomePageClient.tsx'),/settings\.sections\.filter\(s=>s.enabled\)/);
  assert.match(read('src/components/HomeProductGrid.tsx'),/<ProductCardClient product=\{p\}/);
  const css=read('src/app/homepage.css');require('postcss').parse(css);
  for(const className of ['home-v255-hero','home-v255-confidence','home-v255-occasion','home-v255-collection-grid','home-v255-assistance'])assert.ok(css.includes('.'+className));
});

test('257 selected banner slides retain admin order, link to active product and override categories',()=>{
 const args={photos:[{id:'category',name:'Flowers',image:'/flower.jpg'}],bannerProducts:[{_id:'b',seoSlug:'blue-bag',productName:'Blue bag',productImage:'/bag.jpg'},{_id:'a',productName:'Flower',productImage:'/flower.jpg'}]};
 const tree=mount('HeroClient').default(args);assert.deepEqual(carousel(tree).props.slides.map(s=>s.href),['/products/blue-bag','/products/a']);
 const first=showCarousel(tree);assert.ok(links(first).includes('/products/blue-bag'));assert.ok(!links(first).includes('/products/a'));
 const second=showCarousel(mount('HeroClient',[1]).default(args));assert.ok(links(second).includes('/products/a'));assert.ok(!links(second).includes('/products/blue-bag'));
 const overridden=mount('HeroClient').default({...args,settings:{...defaults,heroImage:'/custom.jpg'}});assert.equal(carousel(overridden),undefined);
 const mobile=mount('HeroClient').default({...args,settings:{...defaults,mobileHeroImage:'/mobile.jpg'}});assert.equal(carousel(mobile).props.mobileOverride,true);assert.ok(nodes(mobile).some(n=>n.props?.src==='/mobile.jpg'));
 const page=read('src/lib/homepageData.ts');assert.match(page,/product\/home\/banner\?ids=/);assert.match(page,/ids\.flatMap\(id=>selected\.filter/);assert.match(page,/encodeURIComponent\(ids.join/);
});
test('257 carousel rotates after five seconds, wraps, and cancels rotation when paused, hovered, or hidden',()=>{
 const photos=[{id:'a',name:'Flowers',image:'/a.jpg'},{id:'b',name:'Charms',image:'/b.jpg'}];
 const original=global.window;let callback,delay,cleared;global.window={setTimeout(fn,ms){callback=fn;delay=ms;return 77;},clearTimeout(id){cleared=id;}};
 try {
  const effects=[],updates=[];const tree=showCarousel(mount('HeroClient',[1,true,false,true,false],{effects,setState:(i,next)=>updates.push([i,next])}).default({photos}));
  const cleanup=effects[1].fn();assert.equal(delay,5000);callback();assert.equal(updates[0][0],0);assert.equal(updates[0][1](1),0);cleanup();assert.equal(cleared,77);
  const next=nodes(tree).find(n=>n.props?.['aria-label']==='Next banner image');next.props.onClick();assert.deepEqual(updates.slice(1),[[1,false],[0,0]]);
  for(const state of [[0,false,false,true,false],[0,true,true,true,false],[0,true,false,false,false],[0,true,false,true,true]]){const stopped=[];showCarousel(mount('HeroClient',state,{effects:stopped}).default({photos}));assert.equal(stopped[1].fn(),undefined);}
  const solo=[];const single=showCarousel(mount('HeroClient',[],{effects:solo}).default({photos:photos.slice(0,1)}));assert.equal(solo[1].fn(),undefined);assert.ok(!nodes(single).some(n=>n.props?.['aria-label']==='Next banner image'));
 }finally{global.window=original;}
});
test('257 supports eight ordered images and avoids duplicate automatic category photos',()=>{
 const photos=Array.from({length:12},(_,i)=>({id:String(i),name:i===1?'Flowers':`Category ${i}`,image:i===2?'/1.jpg':`/${i}.jpg`}));const tree=mount('HeroClient').default({photos});const slides=carousel(tree).props.slides;assert.equal(slides.length,8);assert.equal(slides[0].id,'1');assert.equal(new Set(slides.map(s=>s.image)).size,8);
 const source=read('src/components/HeroClient.tsx');assert.match(source,/prefers-reduced-motion/);assert.match(source,/visibilitychange/);assert.match(source,/onFocusCapture/);assert.match(source,/Pause automatic image rotation/);
});
test('256 reviews stay visible in loading, empty, error and populated states',()=>{
 for(const [state,expected] of [[[null,false,3,0],/Loading reviews/],[[[],false,3,0],/No published reviews yet/],[[null,true,3,0],/Try again/],[[[{_id:'r',rating:5,text:'Great gift',source:'stall',name:'Buyer'}],false,3,0],/Great gift/]]){
  const tree=mount('StorefrontTrust',state).VerifiedReviews({});assert.ok(nodes(tree).some(n=>n.props?.id==='home-customer-reviews'));assert.match(text(tree),expected);assert.match(text(tree),/What our customers say/);
 }
});
test('256 exhibition feature uses a single heading, compact gallery and separate story without a repeated stall photo',()=>{
 const source=read('src/components/HomePageClient.tsx');assert.match(source,/home-v256-story/);assert.match(source,/home-v256-exhibitions/);assert.match(source,/<HomeGallery compact\/>/);assert.doesNotMatch(source,/stall-\d\.jpeg/);assert.match(source,/formatStallRange\(upcoming\)/);
 const css=read('src/app/homepage.css');require('postcss').parse(css);for(const cls of ['home-v256-story','home-v256-credibility','home-v256-gallery','home-v256-review-retry','has-curated-products'])assert.ok(css.includes('.'+cls));
});

test('263 hero preserves the full product photograph and uses the remaining space for interactive product thumbnails',()=>{
 const tree=showCarousel(mount('HeroClient').default({bannerProducts:[{_id:'a',productName:'Sunflower',productImage:'/a.jpg'},{_id:'b',productName:'Bag',productImage:'/b.jpg'}]}));
 const all=nodes(tree); assert.ok(!all.some(n=>n.props?.className==='home-v261-photo-wash'));
 const thumbnails=all.filter(n=>n.props?.className==='home-v263-thumb-photo');assert.equal(thumbnails.length,2);assert.ok(thumbnails.every(n=>n.props.children.props.className==='object-contain'));
 assert.equal(all.filter(n=>n.props?.['aria-current']==='true').length,1);
 assert.ok(all.some(n=>n.props?.className==='home-v263-details'));
 const foreground=all.filter(n=>n.props?.className==='home-v261-photo');assert.equal(foreground.length,2);assert.ok(foreground.every(n=>n.props.children.props.className==='object-contain'));
 assert.match(text(tree),/View product/);assert.ok(links(tree).includes('/products/a'));
 for(const label of ['Previous banner image','Next banner image','Pause automatic image rotation'])assert.ok(all.some(n=>n.props?.['aria-label']===label));
 const css=read('src/app/homepage.css');require('postcss').parse(css);assert.match(css,/\.home-v263-carousel \.home-v257-stage\s*\{[\s\S]*?aspect-ratio: 1 \/ 1\.04/);assert.doesNotMatch(css,/home-v261-photo img\s*\{[^}]*object-fit:\s*cover/);
 const preview=read('src/components/HomepagePreview.tsx');for(const cls of ['home-v257-rotation','home-v257-arrow','home-v257-dots'])assert.ok(preview.includes(cls));
});
