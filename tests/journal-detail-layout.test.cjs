const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const jsx = (type, props) => ({type, props: props || {}});
const fragment = Symbol('fragment');
const icon = () => null;
const article = {title: 'A thoughtful gift', slug: 'thoughtful-gift', summary: 'Handmade inspiration', category: 'Gifting', author: 'Studio', publishedAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-02T00:00:00Z', image: '/cover.jpg', seo: {noindex: false, imageAlt:'Handmade bouquet'}, blocks:[{type:'paragraph',text:'Intro'},{type:'heading',text:'Ideas'},{type:'bullets',text:'First\n\nSecond'},{type:'heading',text:'Ideas'},{type:'quote',text:'A thoughtful gift'},{type:'heading',text:' '},{type:'numbered',text:'One\nTwo'}]};
let data;
let redirects = [];
const mocks = {
    'react': {cache: f => f},
    'react/jsx-runtime': {jsx, jsxs: jsx, Fragment: fragment},
    'next/link': {default: props => jsx('a',props)},
    'next/navigation': {notFound: () => {throw new Error('404')}, permanentRedirect: p => {redirects.push(p);throw new Error('redirect')}},
    'lucide-react': new Proxy({}, {get:()=>icon}),
    '@/lib/journal': {getArticle:async()=>data,journalPath:s=>'/journal/'+s,dateLabel:()=> '1 December 2026',articleSchema:()=>({})},
    '@/lib/websiteSeoSettings': {getWebsiteSeo: async()=>({brandName:'We Craft Memories'})},
    '@/lib/detailSeo': {pageMetadata:p=>p,breadcrumbSchema:()=>({}),seoDescription:(s,f)=>s||f},
    '@/lib/seo': {PublicApiError: class extends Error {},detailPath:(s,v)=>`/${s}/${v}`},
    '@/components/SeoMarkup': {Breadcrumbs:()=>jsx('nav',{'aria-label':'Breadcrumb'}),JsonLd:()=>null},
    '@/components/HamperMediaImage': {default: p=>jsx('img',p)},
    '@/components/ProductCardClient': {default: p=>jsx('div',{'data-product':p.product._id})},
    '@/components/HamperQuickAddButton': {default: p=>jsx('button',{'data-hamper':p.hamper.hamperId})},
    '@/lib/hampers': {hamperPath:h=>'/hampers/'+h.hamperId,currencyINR:n=>`INR ${n}`},
};
function load(file){
    const module = {exports:{}};
    const result = ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
    assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);
    new Function('require','module','exports',result.outputText)(name=>Object.hasOwn(mocks,name)?mocks[name]:require(name),module,module.exports);
    return module.exports;
}
const guide = mocks['@/lib/journalReading'] = load('src/lib/journalReading.ts');
const cards = mocks['@/components/JournalCards'] = load('src/components/JournalCards.tsx');
const page = load('src/app/journal/[slug]/page.tsx');
function flat(node){
    if(node==null||typeof node!=='object')return [];
    if(Array.isArray(node))return node.flatMap(flat);
    if(typeof node.type==='function')return flat(node.type(node.props));
    if(node.type===fragment)return flat(node.props.children);
    return [node,...flat(node.props.children)];
}
const byId=(nodes,id)=>nodes.find(n=>n.props.id===id);
async function render(overrides={}){
    data={article,items:[],collections:[],stalls:[],related:[],...overrides};
    return flat(await page.default({params:Promise.resolve({slug:article.slug}),searchParams:Promise.resolve({})}));
}
test('guide uses unique stable IDs for repeated headings and omits blanks',()=>{
    assert.deepEqual(guide.journalReadingGuide(article.blocks).headings,[{id:'journal-section-2',text:'Ideas'},{id:'journal-section-4',text:'Ideas'}]);
    assert.equal(guide.journalReadingGuide([{type:'paragraph',text:Array(201).fill('gift').join(' ')}]).minutes,2);
    assert.equal(guide.journalReadingGuide([]).minutes,0);
});
test('hero and reading area use the same responsive horizontal padding and grid',async()=>{
    const nodes=await render();
    const header=nodes.find(n=>n.type==='header');
    const body=nodes.find(n=>n.type==='div'&&n.props.className?.includes('items-start gap-8'));
    for(const token of ['px-5','sm:px-9','xl:px-12','lg:grid-cols-[minmax(0,1fr)_minmax(0,0.56fr)]']){
        assert.ok(header.props.className.includes(token));assert.ok(body.props.className.includes(token));
    }
    assert.equal(nodes.filter(n=>n.type==='h1').length,1);
    assert.match(nodes.find(n=>n.props.className?.includes('max-w-[70ch]')).props.className,/max-w-\[70ch\]/);
    assert.equal(nodes.find(n=>n.type==='img').props.alt,'Handmade bouquet');
});
test('all guide links resolve, editorial content remains semantic and commerce follows the article',async()=>{
    const nodes=await render({items:[{type:'product',data:{_id:'p1'}},{type:'hamper',data:{hamperId:'h1',hamperName:'Gift hamper',price:200}}],collections:[{slug:'flowers',name:'Flowers'}],stalls:[{id:'s1',slug:'fair',name:'Fair'}],related:[{...article,slug:'another'}]});
    for(const n of nodes.filter(n=>n.type==='a'&&n.props.href?.startsWith('#')))assert.ok(byId(nodes,n.props.href.slice(1)),n.props.href);
    assert.equal(nodes.filter(n=>n.type==='blockquote').length,1);
    assert.ok(nodes.some(n=>n.type==='ol'));
    assert.ok(nodes.some(n=>n.props['data-product']==='p1'));
    assert.ok(nodes.some(n=>n.props['data-hamper']==='h1'));
    assert.ok(nodes.some(n=>n.type==='h3'&&n.props.children===article.title));
    assert.ok(nodes.indexOf(byId(nodes,'journal-shop'))>nodes.indexOf(byId(nodes,'journal-section-4')));
    assert.ok(nodes.indexOf(byId(nodes,'journal-related'))>nodes.indexOf(byId(nodes,'journal-shop')));
});
test('text-only articles do not render missing image, navigation or shopping placeholders',async()=>{
    const nodes=await render({article:{...article,image:null,blocks:[{type:'paragraph',text:'Only text'}]}});
    assert.ok(!nodes.some(n=>n.type==='img'||n.type==='aside'));
    assert.ok(!byId(nodes,'journal-shop')&&!byId(nodes,'journal-related')&&!byId(nodes,'journal-explore'));
});
test('canonical redirect preserves all query values',async()=>{
    data={article,items:[],collections:[],stalls:[],related:[]};
    await assert.rejects(page.default({params:Promise.resolve({slug:'old'}),searchParams:Promise.resolve({tag:['one','two'],ref:'test'})}),/redirect/);
    assert.equal(redirects.at(-1),'/journal/thoughtful-gift?tag=one&tag=two&ref=test');
});
