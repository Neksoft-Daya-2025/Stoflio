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
 const View=await load('resources/js/pages/business/show.tsx');
 const render=(type,data,related={})=>renderToStaticMarkup(React.createElement(View,{type,document:{id:7,reference:'REF-7',origin:'imported',data},related,store:{name:'Test'}}));
 const supplier=render('supplier',{company_name:'Original Supplier',contact_person:'Buyer',email:'test@example.com',billing_address:'First line\nSecond line',vat_number:'VAT123',phone:'12345',notes:'Keep original notes'});
 for(const text of ['Contact information','Business information','VAT123','mailto:test@example.com','First line','Keep original notes','/business-actions/supplier'])assert(supplier.includes(text),text);
 const purchase=render('purchase',{reference:'PUR-12',product_name:'Original product',supplier_name:'Original Supplier',supplier_document_id:3,quantity:2,unit_cost:'12.50',total:'25.00',status:'received'}, {'purchase-return':[{id:9,data:{quantity:1,total:'12.50',reason:'Original return reason',returned_at:'2026-11-30'}}]});
 for(const text of ['Quantity purchased','25.00','Unit cost','/business/supplier/3','Purchase returns (1)','Original return reason','/business/purchase-return/9'])assert(purchase.includes(text),text);
 const stock=render('stock-movement',{product_name:'Original product',type:'out',quantity:-2,balance_after:0,note:'Original adjustment',order_id:42});
 for(const text of ['Movement quantity','>-2<','Balance after','>0<','Original adjustment','Additional record details','Order Id'])assert(stock.includes(text),text);
 const missing=render('purchase',{});assert(missing.includes('Not recorded'));assert(missing.includes('No returns recorded for this purchase.'));assert(!missing.includes('€0.00'));
 const escaped=render('supplier',{company_name:'<script>alert(1)</script>'});assert(!escaped.includes('<script>'));assert(escaped.includes('&lt;script&gt;'));
 console.log('PASS: supplier contacts, purchase totals/returns, signed stock quantities, zero balances, missing values and escaped content.');
})().catch(error=>{console.error(error);process.exit(1)});
