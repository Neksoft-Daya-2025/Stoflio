const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const Module=require('node:module');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
async function load(path){
 const built=await esbuild.build({entryPoints:[path],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',external:['react','react-dom'],plugins:[{name:'page-context',setup(b){
 b.onResolve({filter:/^(@inertiajs\/react|@\/components\/page-template)$/},a=>({path:a.path,namespace:'stub'}));
 b.onLoad({filter:/.*/,namespace:'stub'},a=>({loader:'js',contents:a.path==='@inertiajs/react'?"const R=require('react');exports.Link=({children,...p})=>R.createElement('a',p,children);exports.router={get(){}};":"exports.PageTemplate=({children})=>require('react').createElement('main',null,children);"}));
 }}]});
 const mod=new Module(__filename);mod.paths=module.paths;mod._compile(built.outputFiles[0].text,__filename);return mod.exports.default;
}
(async()=>{
 const Records=await load('resources/js/pages/business/index.tsx');
 const links=[{url:null,label:'&laquo; Previous',active:false},{url:'/business/supplier?page=1',label:'1',active:true}];
 const fixtures={supplier:{company_name:'Test Supplier',contact_person:'Buyer',email:'test@example.com',phone:'12345',status:'active'},purchase:{reference:'PUR-12',supplier_name:'Test Supplier',product_name:'Test product',total:'125.50',status:'received',received_at:'2026-11-30'},'stock-movement':{product_name:'Test product',type:'out',quantity:-2,balance_after:0,note:'POS sale',created_at:'2026-11-30'}};
 for(const [type,data] of Object.entries(fixtures)){
  const html=renderToStaticMarkup(React.createElement(Records,{type,types:Object.keys(fixtures),documents:{data:[{id:7,reference:'REF-7',data}],total:1,from:1,to:1,links}}));
  assert(html.includes(`href="/business/${type}/7"`));
  assert(html.includes('Search records on this page'));
  assert(html.includes('aria-current="page"'));
  assert(html.includes('disabled'));
  assert(!html.includes('/business-actions/invoice-payment'));
  if(type==='supplier')assert(html.includes('test@example.com')&&html.includes('Add supplier'));
  if(type==='purchase')assert(html.includes('125.50')&&html.includes('Record return')&&html.includes('30 Nov 2026'));
  if(type==='stock-movement')assert(html.includes('>-2<')&&html.includes('>0<')&&html.includes('Balance after'));
  const empty=renderToStaticMarkup(React.createElement(Records,{type,types:[type],documents:{data:[],total:0,from:null,to:null,links:[]}}));assert(empty.includes('No records yet'));
 }
 const Accounting=await load('resources/js/pages/business/accounting.tsx');
 const accounts=[{id:1,code:'1000',name:'Cash',type:'asset',debit:'100.50',credit:'0.00',balance:'100.50'},{id:2,code:'4000',name:'Sales',type:'income',debit:'0.00',credit:'100.50',balance:'-100.50'}];
 const html=renderToStaticMarkup(React.createElement(Accounting,{accounts,lineCount:2}));
 for(const text of ['Trial balance','Total debit','Total credit','Balanced','100.50','-€100.50','href="/business/account/1"','Search accounts'])assert(html.includes(text),text);
 assert(!html.includes('Review required'));
 const bad=renderToStaticMarkup(React.createElement(Accounting,{accounts:accounts.slice(0,1),lineCount:1}));assert(bad.includes('Review required'));
 const empty=renderToStaticMarkup(React.createElement(Accounting,{accounts:[],lineCount:0}));assert(empty.includes('No accounts yet'));
 console.log('PASS: suppliers, purchases, signed stock quantities/zero balances, actions, dates, pagination, empty states and accounting balances render correctly.');
})().catch(error=>{console.error(error);process.exit(1)});

