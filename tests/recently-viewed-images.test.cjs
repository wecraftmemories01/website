const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function load(env) {
    const loadModule = (file, requireModule) => {
        const exports = {};
        const output = ts.transpileModule(read(file), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
        vm.runInNewContext(output, {exports, require:requireModule, URL, process:{env}});
        return exports;
    };
    const url = loadModule('src/lib/publicImageUrl.ts');
    return loadModule('src/lib/recentlyViewed.ts', name => {assert.equal(name, './publicImageUrl');return url;});
}
const h = load({NEXT_PUBLIC_API_BASE:'https://api.wecraftmemories.com/v1'});
const plain = value => JSON.parse(JSON.stringify(value));
const photo = 'https://api.wecraftmemories.com/uploads/products/a.jpg';
const gallery = 'https://api.wecraftmemories.com/uploads/products/b.jpg';
test('primary-less product uses first gallery image and keeps other candidates', () => {
    const row = h.makeRecentProduct({id:'1', name:'Flower', slug:'flower', image:null, images:[photo,gallery]});
    assert.equal(row.image,photo);assert.deepEqual(plain(row.images),[photo,gallery]);
});
test('old history retains order and repairs relative and mixed-content URLs', () => {
    const rows = h.readRecentProducts(JSON.stringify([{id:'1',name:'Flower',slug:'flower',image:'uploads/products/a.jpg'},{id:'2',name:'Keychain',slug:'keychain',image:'http://api.wecraftmemories.com/uploads/products/b.jpg'}]));
    assert.deepEqual(plain(rows.map(row=>row.image)),[photo,gallery]);
});
test('normalizer deduplicates and skips placeholders, invalid types and transient URLs', () => {
    assert.deepEqual(plain(h.recentImageCandidates('/no-image-placeholder.png',[null,{},'javascript:alert(1)','blob:https://example.com/x','data:image/png,x',photo,photo,gallery])),[photo,gallery]);
});
test('missing or malformed legacy history is safe and no-slug records stay linkable', () => {
    assert.equal(h.readRecentProducts('not-json').length,0);
    assert.equal(h.readRecentProducts('{}').length,0);
    const rows=h.readRecentProducts(JSON.stringify([null,{id:'1',name:'Flower',image:null},{id:'1',name:'duplicate'},{}]));
    assert.equal(rows.length,1);assert.equal(rows[0].slug,'1');assert.equal(rows[0].image,null);
});
test('API detail response recovers missing primary from gallery and updates canonical slug', () => {
    const row=h.recentProductFromDetails('1',{_id:'1',productName:'New name',seoSlug:'new-slug',productImage:null,productImages:[{imagePath:'uploads/products/a.jpg'},{imagePath:gallery}]});
    assert.equal(row.image,photo);assert.equal(row.slug,'new-slug');assert.equal(row.name,'New name');
    assert.deepEqual(plain(row.images),[photo,gallery]);
    assert.equal(h.recentProductFromDetails('1',{_id:'2',productName:'Wrong product'}),null);
});
test('refreshed history does not reorder, duplicate or resurrect removed records', () => {
    const make=id=>h.makeRecentProduct({id,name:id,slug:id});
    const rows=['1','2','3','4','5','6'].map(make);
    assert.deepEqual(plain(h.recordRecentProduct(rows,make('2')).map(r=>r.id)),['2','1','3','4','5','6']);
    assert.deepEqual(plain(h.recordRecentProduct(rows,make('7')).map(r=>r.id)),['7','1','2','3','4','5']);
    const fresh=h.makeRecentProduct({id:'2',name:'updated',image:photo});
    const repaired=h.repairRecentProduct(rows,fresh);
    assert.deepEqual(plain(repaired.map(r=>r.id)),['1','2','3','4','5','6']);assert.equal(repaired[1].image,photo);
    assert.equal(h.repairRecentProduct([],fresh).length,0);
});
test('local and CDN images continue to use the configured URL normalization', () => {
    const local=load({NEXT_PUBLIC_API_BASE:'http://localhost:3000/v1'});
    assert.equal(local.makeRecentProduct({id:'1',name:'Local',image:'uploads/products/a.jpg'}).image,'http://localhost:3000/uploads/products/a.jpg');
    const cdn='https://cdn.wecraftmemories.com/uploads/products/a.jpg';
    assert.equal(h.makeRecentProduct({id:'1',name:'Live',image:cdn}).image,cdn);
});
test('component passes gallery and repairs only when all saved sources fail', () => {
    const detail=read('src/components/ProductDetails.tsx');
    const component=read('src/components/StorefrontTrust.tsx');
    assert.match(detail,/<RecentlyViewed[^>]*image=\{images\[0\] \|\| null\} images=\{images\}/);
    assert.match(component,/const needsRefresh = !source && !refreshed/);
    assert.match(component,/if \(!needsRefresh\) return/);
    assert.match(component,/\/product\/sell\/\$\{encodeURIComponent\(productId\)\}/);
    assert.match(component,/repairRecentProduct\(history, fresh\)/);
    assert.match(component,/!failedImages.includes\(url\)/);
    assert.match(component,/if \(source\) setFailedImages/);
    assert.match(component,/controller.abort\(\)/);
});

// Exercise the actual card's rendered image and onError callback rather than
// only checking the data helper or assuming that a valid URL will render.
function mountRecentCard(env, product) {
    const compilerOptions = {module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true};
    const Image = Symbol('Next optimized Image');
    const jsx = (type, props) => ({type, props});
    const states = [];
    let cursor = 0, effectDeps;
    const effects = [];
    const react = {
        useState(initial) {
            const i = cursor++;
            if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
            return [states[i], value => {states[i] = typeof value === 'function' ? value(states[i]) : value;}];
        },
        useEffect(fn, deps) {
            if (!effectDeps || deps.some((value,i)=>value!==effectDeps[i])) effects.push({fn,deps});
            effectDeps = deps;
        },
    };
    const exports = {};
    const result = ts.transpileModule(read('src/components/StorefrontTrust.tsx')+'\nexport {RecentProductCard};', {compilerOptions, fileName:'StorefrontTrust.tsx',reportDiagnostics:true});
    assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
    vm.runInNewContext(result.outputText,{exports,process:{env},require(name){
        if(name==='react/jsx-runtime')return {jsx,jsxs:jsx};
        if(name==='react')return react;
        if(name==='next/image')return {__esModule:true,default:Image};
        if(name==='next/link')return {__esModule:true,default:'link'};
        if(name==='@/lib/recentlyViewed')return load(env);
        if(['next/navigation','lucide-react','@/lib/storefront'].includes(name))return {};
        throw Error(name);
    }});
    return {Image,effects,render(){cursor=0;const card=exports.RecentProductCard({product});const frame=card.props.children[0];return {frame,image:frame.props.children};}};
}
test('actual recent card uses the same Next optimizer as the working product cards for localhost, production and CDN',()=>{
    for(const [base, input, expected] of [
        ['http://localhost:3000/v1','uploads/products1/local.jpg','http://localhost:3000/uploads/products1/local.jpg'],
        ['https://api.wecraftmemories.com/v1','http://api.wecraftmemories.com/uploads/products1/live.jpg','https://api.wecraftmemories.com/uploads/products1/live.jpg'],
        ['https://api.wecraftmemories.com/v1','https://cdn.wecraftmemories.com/uploads/products1/cdn.jpg','https://cdn.wecraftmemories.com/uploads/products1/cdn.jpg'],
    ]){
        const card=mountRecentCard({NEXT_PUBLIC_API_BASE:base},{id:'1',name:'Crochet flower',slug:'flower',image:input});
        const {frame,image}=card.render();
        assert.equal(image.type,card.Image);assert.equal(image.props.src,expected);assert.equal(image.props.fill,true);
        assert.equal(image.props.unoptimized,undefined);assert.equal(image.props.alt,'Crochet flower');
        assert.match(frame.props.className,/\brelative\b/);assert.match(frame.props.className,/\baspect-square\b/);
        assert.equal(card.effects[0].deps[0],false,'working images must not trigger API recovery');
    }
});
test('actual optimized card tries gallery images before API recovery and never loops on placeholder error',()=>{
    const card=mountRecentCard({NEXT_PUBLIC_API_BASE:'https://api.wecraftmemories.com/v1'},{id:'1',name:'Flower',slug:'flower',image:photo,images:[gallery]});
    let node=card.render().image;assert.equal(node.props.src,photo);node.props.onError();
    node=card.render().image;assert.equal(node.type,card.Image);assert.equal(node.props.src,gallery);node.props.onError();
    node=card.render().image;assert.equal(node.props.src,'/no-image-placeholder.png');
    assert.equal(card.effects.at(-1).deps[0],true);node.props.onError();
    assert.equal(card.render().image.props.src,'/no-image-placeholder.png');
});
