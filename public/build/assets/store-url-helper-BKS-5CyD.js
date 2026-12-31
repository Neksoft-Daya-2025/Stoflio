const u=(n,e,t={})=>e?.enable_custom_domain||e?.enable_custom_subdomain?route(n,t):route(n,{storeSlug:e?.slug,...t});export{u as g};
