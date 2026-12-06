const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const read = p => fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const source = read('src/components/ProfileOrders.tsx');
const profile = read('src/components/ProfileClient.tsx');
const compilerOptions = {module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true};
function loadThumbnail() {
    const env = {NEXT_PUBLIC_API_BASE:'https://api.wecraftmemories.com/v1'};
    const helper = {};
    vm.runInNewContext(ts.transpileModule(read('src/lib/publicImageUrl.ts'),{compilerOptions}).outputText,{exports:helper, URL, process:{env}});
    let failed = null;
    const Image = Symbol('Next optimized Image');
    const Gift = Symbol('Gift fallback');
    const ShoppingBag = Symbol('Product fallback');
    const jsx = (type,props) => ({type,props});
    const exports = {};
    vm.runInNewContext(ts.transpileModule(source+'\nexport {OrderThumbnail};',{compilerOptions}).outputText,{exports,process:{env},require(name){
        if(name==='react/jsx-runtime')return {jsx,jsxs:jsx};
        if(name==='react')return {useState:()=>[failed,value=>{failed=value;}]};
        if(name==='next/image')return {__esModule:true,default:Image};
        if(name==='lucide-react')return {Gift,ShoppingBag};
        if(name==='@/lib/publicImageUrl')return helper;
        if(['next/link','@/services/api','@/lib/orderHistory'].includes(name))return {};
        throw Error(name);
    }});
    return {render:line=>exports.OrderThumbnail({line}).props.children,Image,Gift,ShoppingBag};
}
test('only My Orders owns its heading; the parent heading remains for other tabs',()=>{
    assert.match(profile,/activeTab !== "orders" \? <div className="wcm-account-view-title"/);
    assert.match(profile,/activeTab === "orders"[\s\S]*?<ProfileOrders apiBase=\{API_BASE\}/);
    assert.equal((source.match(/<h1 id="wcm-oh-heading">My orders<\/h1>/g)||[]).length,1);
    assert.match(profile,/showOrders \? \(\s*<nav className="wcm-account-crumb wcm-account-order-crumb"/);
    assert.match(profile,/<span aria-current="page">My orders<\/span>/);
    assert.doesNotMatch(source,/MY ACCOUNT \/ MY ORDERS/);
    assert.match(source,/Continue shopping/);
});
test('products and hampers use the optimized Next Image with normalized upload URLs',()=>{
    const {render,Image}=loadThumbnail();
    for(const [kind,image,expected] of [['product','http://api.wecraftmemories.com/uploads/products1/photo.jpg','https://api.wecraftmemories.com/uploads/products1/photo.jpg'],['hamper','uploads/hampers2/photo.jpg','https://api.wecraftmemories.com/uploads/hampers2/photo.jpg']]){
        const node=render({kind,image});assert.equal(node.type,Image);assert.equal(node.props.src,expected);assert.equal(node.props.unoptimized,undefined);assert.equal(node.props.fill,true);
    }
});
test('missing images use appropriate fallback; failed image can be replaced by a new valid URL',()=>{
    const {render,Image,Gift,ShoppingBag}=loadThumbnail();
    assert.equal(render({kind:'product',image:null}).type,ShoppingBag);
    assert.equal(render({kind:'hamper',image:null}).type,Gift);
    const line={kind:'product',image:'/uploads/products1/old.jpg'};
    const node=render(line);node.props.onError();assert.equal(render(line).type,ShoppingBag);
    assert.equal(render({...line,image:'/uploads/products1/new.jpg'}).type,Image);
});
test('updated sources parse and transpile without syntax diagnostics',()=>{
    for(const name of ['src/components/ProfileClient.tsx','src/components/ProfileOrders.tsx']){
        const result=ts.transpileModule(read(name),{fileName:name,compilerOptions,reportDiagnostics:true});
        assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
    }
});
test('rendered profile shows a breadcrumb instead of an additional account heading for orders',()=>{
    const jsx=(type,props)=>({type,props});
    const icons=new Proxy({}, {get:(_,key)=>key});
    function renderProfile(tab,loading=false){
        let i=0;
        const states=[{id:'sample',name:'Sample Customer',email:'example@example.test'},[],tab,false,null,false,null,false,loading,null,2,false,null,false,false,0];
        const ex={};
        const react={useState:initial=>[i<states.length?states[i++]:initial,()=>{}],useEffect:()=>{},useMemo:fn=>fn(),useRef:()=>({current:null})};
        vm.runInNewContext(ts.transpileModule(profile,{compilerOptions}).outputText,{exports:ex,process,console,require(name){
            if(name==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:'fragment'};
            if(name==='react')return react;
            if(name==='lucide-react')return icons;
            if(name==='next/navigation')return {useRouter:()=>({}),useSearchParams:()=>({get:()=>tab})};
            if(name==='next/link')return {__esModule:true,default:'a'};
            if(name==='./ProfileOrders')return {__esModule:true,default:'orders-view'};
            if(name.startsWith('./')||name.startsWith('@/'))return {__esModule:true,default:'mock-component'};
            throw Error(name);
        }});
        const found=[];
        function walk(node){if(Array.isArray(node)){node.forEach(walk);return;}if(!node||typeof node!=='object')return;found.push(node);walk(node.props?.children);}
        walk(ex.default());return found;
    }
    const orders=renderProfile('orders');
    assert.equal(orders.filter(n=>n.type==='h1').length,0);
    assert.equal(orders.filter(n=>n.type==='orders-view').length,1);
    assert.equal(orders.filter(n=>n.props?.['aria-label']==='Breadcrumb').length,1);
    assert.equal(orders.filter(n=>n.props?.className==='wcm-account-top').length,0);
    const overview=renderProfile('overview');
    assert.equal(overview.filter(n=>n.type==='h1').length,1);
    assert.equal(overview.filter(n=>n.type==='orders-view').length,0);
    assert.equal(renderProfile('orders',true).filter(n=>n.type==='h1').length,1);
});
test('header uses bounded grid and explicit responsive grid areas',()=>{
    const header=read('src/components/layout/Header.tsx');
    const css=read('src/app/globals.css');
    assert.match(header,/containerClass\} boutique-header-inner/);
    assert.match(css,/grid-template-columns:155px minmax\(0,1fr\) max-content; grid-template-areas:"logo search actions"/);
    assert.match(css,/grid-template-areas:"menu logo actions" "search search search"/);
    assert.match(css,/\.boutique-search input \{ flex:1 1 0%; width:0; min-width:0; \}/);
    const result=ts.transpileModule(header,{fileName:'Header.tsx',compilerOptions,reportDiagnostics:true});
    assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
});
