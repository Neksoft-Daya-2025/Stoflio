import{R as h,j as o}from"./ui-BcacC5BV.js";import{a as I,u as L,p as w,H as S}from"./app-C3I_PEiJ.js";import D from"./Header-Dcj5ce_R.js";import E from"./Footer-CWnA_Xr7.js";import{u as T}from"./use-favicon-CS38YzYe.js";/* empty css            *//* empty css                  */import"./utils-B8UAuXeZ.js";import"./menu-CSZojobB.js";import"./iconBase-B7DVuIW-.js";import"./mail-DgPm0HZj.js";import"./phone-BDpV36dA.js";import"./map-pin-CFRpnKwc.js";function B(){const v=`
    /* Fix form inputs */
    .custom-page-content input:focus, 
    .custom-page-content textarea:focus {
      --tw-ring-color: var(--primary-color) !important;
      border-color: var(--primary-color) !important;
    }
    
    /* Fix color issues */
    .custom-page-content .bg-blue-50 { background-color: rgba(var(--primary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-purple-50 { background-color: rgba(var(--secondary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-green-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    .custom-page-content .bg-red-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    
    .custom-page-content .text-blue-600 { color: var(--primary-color) !important; }
    .custom-page-content .text-purple-600 { color: var(--secondary-color) !important; }
    .custom-page-content .text-green-600 { color: var(--accent-color) !important; }
    .custom-page-content .text-red-600 { color: var(--accent-color) !important; }
    
    .custom-page-content .border-blue-500 { border-color: var(--primary-color) !important; }
    .custom-page-content .border-purple-500 { border-color: var(--secondary-color) !important; }
    .custom-page-content .border-green-500 { border-color: var(--accent-color) !important; }
    .custom-page-content .border-red-500 { border-color: var(--accent-color) !important; }
    
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }
    .custom-page-content .bg-purple-600 { background-color: var(--secondary-color) !important; }
    .custom-page-content .bg-green-600 { background-color: var(--accent-color) !important; }
    .custom-page-content .bg-red-500 { background-color: var(--accent-color) !important; }
    
    /* Fix border colors */
    .custom-page-content .border-blue-200 { border-color: rgba(var(--primary-color-rgb), 0.2) !important; }
    .custom-page-content .border-green-200 { border-color: rgba(var(--accent-color-rgb), 0.2) !important; }
    
    /* Fix hover states */
    .custom-page-content .hover:bg-blue-700:hover { background-color: var(--primary-color) !important; opacity: 0.9; }
    
    /* Fix form button */
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }
    
    /* Cursor pointer for interactive elements */
    .custom-page-content a,
    .custom-page-content button,
    .custom-page-content select,
    .custom-page-content [role="button"],
    .custom-page-content input[type="submit"],
    .custom-page-content input[type="button"],
    .custom-page-content input[type="checkbox"],
    .custom-page-content input[type="radio"] {
      cursor: pointer !important;
    }
  `,m=I(),{page:c,customPages:j=[],settings:r}=m.props,{auth:k,superadminSettings:a}=m.props,s=m.props.globalSettings,i=m.props.userLanguage,{i18n:u}=L();h.useEffect(()=>{i&&u.language!==i&&u.changeLanguage(i)},[i,u]),h.useEffect(()=>{const t=s?.is_demo||!1,_=i||s?.defaultLanguage||"en",C=["ar","he"].includes(_);let g="left";const F=e=>{if(typeof document>"u")return null;const y=`; ${document.cookie}`.split(`; ${e}=`);if(y.length===2){const x=y.pop()?.split(";").shift();return x?decodeURIComponent(x):null}return null};if(t){const e=F("layoutPosition");(e==="left"||e==="right")&&(g=e)}else{const e=s?.layoutDirection;(e==="left"||e==="right")&&(g=e)}const n=C||g==="right"?"rtl":"ltr";document.documentElement.dir=n,document.documentElement.setAttribute("dir",n),document.body.dir=n,setTimeout(()=>{document.documentElement.getAttribute("dir")!==n&&(document.documentElement.dir=n,document.documentElement.setAttribute("dir",n),document.body.dir=n)},1)},[i,s?.defaultLanguage,s?.is_demo,s?.layoutDirection]),a?.metaTitle||a?.titleText,a?.metaDescription;const d=a?.metaKeywords||"",l=a?.metaImage?w(a.metaImage):"",p=r?.config_sections?.theme?.primary_color||"#3b82f6",b=r?.config_sections?.theme?.secondary_color||"#8b5cf6",f=r?.config_sections?.theme?.accent_color||"#10b77f";return T(),o.jsxs(o.Fragment,{children:[o.jsxs(S,{children:[o.jsx("title",{children:c.meta_title||c.title}),c.meta_description&&o.jsx("meta",{name:"description",content:c.meta_description}),d&&o.jsx("meta",{name:"keywords",content:d}),l&&o.jsx("meta",{property:"og:image",content:l}),l&&o.jsx("meta",{name:"twitter:image",content:l}),o.jsx("style",{children:v})]}),o.jsxs("div",{className:"min-h-screen bg-white",style:{"--primary-color":p,"--secondary-color":b,"--accent-color":f,"--primary-color-rgb":p.replace("#","").match(/.{2}/g)?.map(t=>parseInt(t,16)).join(", ")||"59, 130, 246","--secondary-color-rgb":b.replace("#","").match(/.{2}/g)?.map(t=>parseInt(t,16)).join(", ")||"139, 92, 246","--accent-color-rgb":f.replace("#","").match(/.{2}/g)?.map(t=>parseInt(t,16)).join(", ")||"16, 185, 129"},children:[o.jsx(D,{settings:r,customPages:j,sectionData:r?.config_sections?.sections?.find(t=>t.key==="header")||{},brandColor:p,user:k?.user}),o.jsx("main",{className:"pt-16",children:o.jsx("div",{className:"container mx-auto px-4 py-12",children:o.jsxs("div",{className:"max-w-4xl mx-auto",children:[o.jsx("h1",{className:"text-4xl font-bold mb-8 text-gray-900",children:c.title}),o.jsx("div",{className:"custom-page-content prose prose-lg max-w-none",dangerouslySetInnerHTML:{__html:c.content}})]})})}),o.jsx(E,{settings:r,sectionData:r?.config_sections?.sections?.find(t=>t.key==="footer")||{},brandColor:p})]})]})}export{B as default};
