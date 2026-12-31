<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>

<head>
    {{-- Google Analytics: Stoflio web stream --}}
    <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TV44FPCG"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
    </script>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- iOS PWA apple-touch-icon: must be in server-side HTML, iOS ignores JS-added tags --}}
    @php
        $pwaIconUrl = null;
        $pwaThemeColor = '#3B82F6';
        if (isset($page['props']['store']['pwa']['enabled']) && $page['props']['store']['pwa']['enabled']) {
            $pwaIconUrl = $page['props']['store']['pwa']['icon'] ?? null;
            $pwaThemeColor = $page['props']['store']['pwa']['theme_color'] ?? '#3B82F6';
        }
    @endphp
    @if ($pwaIconUrl)
        <link rel="apple-touch-icon" sizes="180x180" href="{{ $pwaIconUrl }}">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="theme-color" content="{{ $pwaThemeColor }}">
    @endif

    {{-- Inline script to detect system dark mode preference and apply it immediately --}}
    <script>
        (function() {
            const appearance = '{{ $appearance ?? 'system' }}';

            if (appearance === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                if (prefersDark) {
                    document.documentElement.classList.add('dark');
                }
            }

            // Set demo mode flag
            window.isDemo = {{ config('app.is_demo') ? 'true' : 'false' }};

            // Set base URL for image helper
            window.appSettings = {
                baseUrl: '{{ config('app.url') }}'
            };
        })();
    </script>

    {{-- Inline style to set the HTML background color based on our theme in app.css --}}
    <style>
        html {
            background-color: #fff;
            background-color: oklch(1 0 0);
        }

        html.dark {
            background-color: #0a0a0a;
            background-color: oklch(0.145 0 0);
        }
    </style>

    @if (request()->routeIs('home') || request()->routeIs('custom-page.show'))
        @php
            $seoTitle = getSetting('metaTitle', getSetting('titleText', config('app.name', 'STOFLIO')));
            // Fallback to titleText if metaTitle is empty
            $seoTitle = $seoTitle ?: getSetting('titleText', config('app.name', 'STOFLIO'));
            $seoDesc = getSetting('metaDescription', '');
            $seoKeywords = getSetting('metaKeywords', '');
            $seoImage = getSetting('metaImage', '');
        @endphp
        @if ($seoDesc)
            <meta property="og:description" content="{{ $seoDesc }}">
        @endif
        @if ($seoKeywords)
            <meta name="keywords" content="{{ $seoKeywords }}">
        @endif
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:type" content="website">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        @if ($seoDesc)
            <meta name="twitter:description" content="{{ $seoDesc }}">
        @endif
        @if ($seoImage)
            <meta property="og:image" content="{{ $seoImage }}">
            <meta name="twitter:image" content="{{ $seoImage }}">
        @endif
    @endif
    <title inertia>{{ getSetting('titleText', config('app.name', 'STOFLIO')) }}</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script src="{{ asset('js/jquery.min.js') }}"></script>
    @routes
    <script type="importmap">
    {"imports":{
        "/build/assets/HomepagePicks-B_xDMlpt.js":"/build/assets/HomepagePicks-ready-v1.js",
        "/build/assets/BobbyEditorialHome-2R2ZKcN4.js":"/build/assets/BobbyEditorialHome-ready-v1.js"
    }}
    </script>
    <style>
    .bs-picks-row {display:grid;grid-template-columns:repeat(2,minmax(128px,1fr));gap:6px;width:268px}
    .bs-picks label:has(input[type=checkbox]) {
        display:flex;align-items:center;gap:7px;min-height:33px;padding:6px 8px;
        border:1px solid #85948e45;border-radius:8px;font-size:12px;font-weight:500;
        cursor:pointer;transition:background .15s,border-color .15s;
    }
    .bs-picks label:has(input:checked) {background:#ecf9f3;border-color:#a9dfca;color:#076447}
    .bs-picks label:has(input[type=checkbox]):hover {border-color:#13936c}
    .bs-picks label:focus-within {outline:2px solid #14966f;outline-offset:1px}
    .bs-picks input[type=checkbox] {width:16px;height:16px;margin:0;accent-color:#087859;cursor:pointer}
    .dark .bs-picks label:has(input:checked) {background:#103e32;color:#bcf6de;border-color:#27785a}
    fieldset:disabled .bs-picks-row {pointer-events:none}
    @media (pointer:coarse) { .bs-picks label:has(input[type=checkbox]) {min-height:44px} }
    </style>
    @viteReactRefresh
    @vite(['resources/js/app.tsx'])
    @inertiaHead
<style id="bobby-store-type">
.bobby-reference-home, .min-h-screen:has(> .bobby-reference-header),
.min-h-screen:has(> .bobby-reference-header) .heritage-home,
.bobby-reference-home .heritage-footer .store-footer,
.bobby-reference-home .heritage-welcome,
.bobby-reference-home :is(input, button, select, textarea, h1, h2, h3) {
    font-family: Georgia, 'Times New Roman', serif;
}
</style>
@if (($page['props']['store']['slug'] ?? '') === 'bobby-suthars-store' || request()->is('bobby-suthars-store', 'bobby-suthars-store/*'))
    <style>
    /* Bobby Suthar product gallery */
    .grid:has(> div > div > .relative > .md\:col-start-2:is(.bs-gallery-stage,:has(img[alt^="Product image"]))) {
        --photo-width:min(100%, 41svh, 390px);
        align-items:start;
    }
    .relative:has(> .md\:col-start-2:is(.bs-gallery-stage,:has(img[alt^="Product image"]))) {
        max-width:var(--photo-width);
        margin-inline:auto;
    }
    .relative > .md\:col-start-2:is(.bs-gallery-stage,:has(> img[alt^="Product image"])) {
        width:100%; aspect-ratio:2/3; align-self:start;
        border-radius:10px; background:#eee9df;
    }
    .bs-gallery-stage + div {gap:9px; scrollbar-width:thin;}
    .bs-gallery-stage + div button {width:46px; border-radius:5px;}
    .bs-gallery-stage + div button[aria-pressed=true] {border-color:#582037!important;}
    .bs-gallery-stage .bs-index {font-size:11px; padding:4px 10px;}
    @media(min-width:768px) {
        .grid:has(> div > div > .relative > .md\:col-start-2:is(.bs-gallery-stage,:has(img[alt^="Product image"]))) {
            --photo-width:min(100%,calc(max(300px, (100svh - 244px) / 1.5) + 64px),570px);
        }
        .relative:has(> .md\:col-start-2:is(.bs-gallery-stage,:has(img[alt^="Product image"]))) {
            grid-template-columns:50px minmax(0,1fr); gap:14px;
        }
        .bs-gallery-stage + div {
            max-height:min(max(450px,100svh - 244px),759px); overflow-y:auto; overflow-x:hidden; padding:0;
        }
        .bs-gallery-stage + div button {width:min(41px,6.3svh);}
        .bs-gallery-stage .bs-step {width:36px;height:36px;}
        .bs-gallery-stage .bs-step::after {width:9px;height:9px;}
    }
    @media(min-width:1024px) {
        .grid:has(> div > div > .relative > .md\:col-start-2:is(.bs-gallery-stage,:has(img[alt^="Product image"]))) {
            grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);
            max-width:min(1140px,calc(54svh + 600px)); gap:clamp(32px,4vw,64px);
        }
        .grid:has(> div > div > .relative > .md\:col-start-2) > div:first-child {position:static;}
        .bs-gallery-stage + div {scrollbar-width:thin;}
    }
    .bs-gallery-stage { touch-action: pan-y pinch-zoom; }
    .bs-gallery-stage .bs-step {
        position:absolute; top:50%; transform:translateY(-50%); z-index:3;
        width:44px; height:44px; display:grid; place-items:center; border-radius:50%;
        color:#421b2c; background:#fffaf2eb; box-shadow:0 2px 12px #210e1426;
        transition:background .2s,color .2s;
    }
    .bs-step:hover,.bs-step:focus-visible { background:#421b2c; color:white }
    .bs-step::after { content:""; width:11px; height:11px; border:solid currentColor; border-width:0 1.6px 1.6px 0; transform:rotate(-45deg); margin-right:4px }
    .bs-step:first-child::after { transform:rotate(135deg); margin:0 0 0 4px }
    .bs-index { position:absolute; top:14px; right:14px; color:white; background:#201715a8; padding:5px 12px; font:500 12px/1.5 system-ui; border-radius:24px; letter-spacing:1px; pointer-events:none; z-index:3 }
    </style>
    <script type="module">
    function enableGallery(strip) {
        const stage = strip.previousElementSibling;
        if (!stage || stage.classList.contains('bs-gallery-stage') || !stage.classList.contains('md:col-start-2')) return;
        const media = () => Array.from(strip.querySelectorAll('button[aria-pressed]'));
        const index = () => media().findIndex(item => item.ariaPressed === 'true');
        stage.classList.add('bs-gallery-stage');
        const controls = document.createElement('div');
        controls.innerHTML = '<button type="button" class="bs-step" style="left:12px" aria-label="Previous media"></button><button type="button" class="bs-step" style="right:12px" aria-label="Next media"></button><span class="bs-index" aria-live="polite"></span>';
        stage.append(controls);
        function sync() {
            const items = media(), i = index();
            controls.hidden = items.length < 2;
            controls.lastChild.textContent = (i+1)+' / '+items.length;
            if (items[i] && strip.scrollWidth > strip.clientWidth) {
                const delta = items[i].getBoundingClientRect().left - strip.getBoundingClientRect().left;
                strip.scrollLeft += delta - (strip.clientWidth-items[i].offsetWidth)/2;
            }
        }
        new MutationObserver(sync).observe(strip,{childList:true,subtree:true,attributeFilter:['aria-pressed']});
        sync();
        function move(step, wrap=true) {
            const items = media(), i = index();
            if (items.length < 2 || i < 0 || (!wrap && !items[i+step])) return false;
            items[(i+step+items.length)%items.length].click();
            return true;
        }
        controls.firstChild.onclick = () => move(-1);
        controls.children[1].onclick = () => move(1);
        controls.onkeydown = e => {
            if (['ArrowLeft','ArrowRight'].includes(e.key)) {
                e.preventDefault();
                move(e.key === 'ArrowLeft' ? -1 : 1);
            }
        };
        let start;
        stage.addEventListener('touchstart',e => {
            start = e.touches.length === 1 && !e.target.closest('button,video,input') ? e.touches[0] : null;
        },{passive:true});
        stage.addEventListener('touchcancel',()=>start=null);
        stage.addEventListener('touchend',e => {
            if (!start) return;
            const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
            start=null;
            if (Math.abs(dx)>38 && Math.abs(dx)>1.4*Math.abs(dy)) move(dx<0?1:-1);
        },{passive:true});
        let last=0, direction=0;
        stage.addEventListener('wheel',e => {
            if (e.ctrlKey || e.metaKey || !e.cancelable || e.target.closest('video,input')) return;
            const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
            if (!d || media().length<2) return;
            const now=performance.now(), step=Math.sign(d);
            if (direction===step && now-last<360) { e.preventDefault(); return; }
            if (move(step,false)) {
                last=now; direction=step; e.preventDefault();
            }
        },{passive:false});
    }
    function scanGallery() {
        const thumb=document.querySelector('button[aria-label="Show product image 1"]');
        if (thumb) enableGallery(thumb.parentElement);
    }
    scanGallery();
    new MutationObserver(scanGallery).observe(document.body,{childList:true,subtree:true});
    </script>
    <style id="bobby-cart-icon">
    .heritage-home .merch-photo .merch-options {
        font-size: 0 !important;
        display: grid;
        place-content: center;
        padding: 0;
        border-radius: 50%;
        color: #471b31;
        background: #fffcf6;
        box-shadow: 0 3px 12px #27130824;
    }
    .heritage-home .merch-photo .merch-options::before {
        content: "";
        width: 21px;
        height: 21px;
        background: currentColor;
        --cart: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M2%203h3l2.5%2012a2%202%200%200%200%202%201.5H19M6%206.5h16l-2%206.5H7.2%22/%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%2220%22%20r%3D%221%22/%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2220%22%20r%3D%221%22/%3E%3C/svg%3E") center/contain no-repeat;
        -webkit-mask: var(--cart);
        mask: var(--cart);
    }
    .heritage-home .merch-photo .merch-options:is(:hover,:focus-visible) {
        background: #471b31;
        color: white;
    }
    </style>
    <link rel="icon" type="image/png" href="/images/bobby-suthar-logo.png">
    <link rel="apple-touch-icon" href="/images/bobby-suthar-logo.png">
    <link rel="preload" as="image" href="/images/bobby-suthar-logo.png">
    @if (request()->is('bobby-suthars-store') && empty($seoImage))
        <meta property="og:image" content="{{ url('/images/bobby-suthar-logo.png') }}">
        <meta name="twitter:image" content="{{ url('/images/bobby-suthar-logo.png') }}">
    @endif
@endif
<style id="bobby-official-brand">
.bobby-masthead .bobby-wordmark {
    width: clamp(154px, 14vw, 184px);
    aspect-ratio: 590 / 286;
    padding: 0;
    background: url('/images/bobby-suthar-logo.png') center / contain no-repeat;
}
.bobby-masthead .bobby-wordmark > span { display: none; }
.bobby-reference-footer .heritage-footer .footer-columns > section:first-child::before {
    content: '';
    display: block;
    width: min(146px, 100%);
    aspect-ratio: 590 / 286;
    background: url('/images/bobby-suthar-logo.png') center / contain no-repeat;
}
.sf-brand-grid > a[href="/bobby-suthars-store"] h3::before {
    content: '';
    display: inline-block;
    vertical-align: middle;
    width: clamp(60px, 5vw, 90px);
    aspect-ratio: 590 / 286;
    margin-right: 12px;
    background: url('/images/bobby-suthar-logo.png') center / contain no-repeat;
}
@media (max-width: 760px) {
    .bobby-masthead .bobby-wordmark { width: clamp(100px, 32vw, 132px); }
    .bobby-reference-footer .heritage-footer .footer-columns > section:first-child::before { width: min(118px, 100%); }
}
</style>
@if (in_array(request()->getHost(), ['vickyfashionams.nl', 'www.vickyfashionams.nl'], true) || ($page['props']['store']['slug'] ?? '') === 'vicky-fashion' || request()->is('vicky-fashion', 'vicky-fashion/*'))
<style id="vicky-full-product-photos">
    /* Uniform portrait product cards with the entire source photo visible. */
    .enzo-product-image,
    .enzo-product-main-photo,
    .enzo-product-thumbnails button,
    .heritage-home .merch-photo {
        background: #eee8df;
    }
    .enzo-product-image,
    .enzo-product-main-photo {
        aspect-ratio: 2 / 3;
    }
    .enzo-product-image img,
    .enzo-product-main-photo > img,
    .enzo-product-thumbnails img,
    .heritage-home .merch-photo img,
    main a[href*="/product/"] > img,
    main a[href*="/product/"]:not(.enzo-campaign-link) > div > img {
        object-fit: contain !important;
        object-position: center center !important;
        transform: none !important;
        scale: none !important;
    }
    .enzo-product-thumbnails img {
        aspect-ratio: 2 / 3;
    }
    /* Keep the same frame for alternate photos, including on hover. */
    .enzo-product-image .enzo-product-secondary,
    .heritage-home .merch-photo .merch-hover-image {
        width: 100%;
        height: 100%;
    }
</style>
@endif
</head>

<body class="font-sans antialiased">
    @inertia
<script defer src="/invoice-whatsapp-direct.js?v=1"></script>
    @if (($page['props']['store']['slug'] ?? '') === 'bobby-suthars-store' && !empty($page['props']['store']['id']))
        @include('bobby-stories')
    @endif
</body>


</html>
