@php
    $shopId = $page['props']['store']['id'];
    $base = request()->is('bobby-suthars-store', 'bobby-suthars-store/*') ? '/bobby-suthars-store' : '';
    $options = \App\Services\BobbyTestimonials::settings($page['props']['storeContent'] ?? \App\Models\StoreSetting::getSettings($shopId, 'heritage'));
@endphp
@if ($options['visible'])
@php
    $stories = \App\Services\BobbyTestimonials::slides($shopId, $options);
    $previewGallery = request()->query('preview_gallery') === '1';
    $catalogue=null;
    if ($previewGallery || $stories->contains(fn($item)=>isset($item->id) && (int)$item->id===8 && empty($item->outfit_url))) {
        $examples = \Illuminate\Support\Facades\DB::table('customer_testimonials')
            ->where('store_id',$shopId)->where('sample',true)->where('enabled',true)
            ->whereNotNull('outfit_extra')->get()->each(function($item) {
                $item->demo=true;
                $item->initials='BS';
            });
        $catalogue=$examples->firstWhere('id',14);
        if ($previewGallery && $examples->isNotEmpty()) $stories=$examples;
    }
@endphp
<style>
#bobby-stories {margin:clamp(20px,2.5vw,38px) 0;padding:clamp(20px,1.8vw,30px) 5%;text-align:center;background:#f4ebe3;color:#521833;border-block:1px solid #dbc6ab}
#bobby-stories .story-label {display:flex;align-items:center;justify-content:center;gap:16px;font-size:12px;letter-spacing:.2em;text-transform:uppercase}
#bobby-stories .story-label::before,#bobby-stories .story-label::after {content:"";height:1px;width:clamp(22px,6vw,90px);background:#bd935c}
#bobby-stories h2 {font-size:clamp(26px,2.45vw,38px);line-height:1.15;margin:6px auto 5px}
#bobby-stories p {max-width:480px;margin:0 auto 22px;line-height:1.6;color:#53423a}
#bobby-stories .story-track {--cols:3;display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% + 18px) / var(--cols) - 18px);gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;margin-top:16px}
#bobby-stories article {scroll-snap-align:start;display:flex;flex-direction:column;text-align:left;padding:16px clamp(16px,1.6vw,26px);border:1px solid #e3d4c5;background:#fffcf7;border-radius:12px;overflow-wrap:anywhere}
#bobby-stories .story-stars {letter-spacing:3px;color:#996b29;font-size:18px;display:flex;justify-content:space-between}
#bobby-stories .story-stars::after {content:'”';font:52px/.85 Georgia;color:#cfb28b;height:28px}
#bobby-stories blockquote {font-size:clamp(16px,1.15vw,19px);line-height:1.45;margin:8px 0 14px;color:#392a25;white-space:pre-line;overflow-wrap:anywhere;flex:1}
#bobby-stories .story-author,#bobby-stories .story-product {border-top:1px solid #e9ded2;padding-top:10px;display:flex;align-items:center;gap:12px;font-size:18px}
#bobby-stories .story-author span {background:#f2e5dd;border-radius:50%;display:grid;place-items:center;width:38px;height:38px;font-size:15px;flex-shrink:0}
#bobby-stories .story-product {text-decoration:underline;text-underline-offset:4px}
#bobby-stories .story-nav {display:flex;align-items:center;justify-content:center;gap:16px;margin-top:14px;font-variant-numeric:tabular-nums}
#bobby-stories .story-nav button {display:grid;place-items:center;border:1px solid #b39480;border-radius:50%;width:42px;height:42px;font-size:20px;line-height:1}
#bobby-stories .story-nav button:hover {background:#521833;color:white}
#bobby-stories [hidden] {display:none}
#bobby-stories .story-note {color:#724e43;font-size:14px}
@media(max-width:1023px){#bobby-stories .story-track{--cols:2}}
@media(max-width:680px){#bobby-stories .story-track{--cols:1}}
#bobby-stories .story-track:has(> article:only-child){max-width:850px;margin-inline:auto}
#bobby-stories article:only-child blockquote{max-height:55vh;overflow-y:auto}
#bobby-stories article:not(:only-child) blockquote{max-height:15em;overflow-y:auto}
#bobby-stories .story-outfit{width:100%;height:clamp(280px,32vw,440px);object-fit:contain;background:#f6efe8;border-radius:8px;margin-bottom:16px}
@media(min-width:800px){
#bobby-stories article:only-child:has(> .story-outfit){display:grid;grid-template-columns:40% minmax(0,1fr);grid-template-rows:auto 1fr auto;column-gap:24px}
#bobby-stories article:only-child .outfit-gallery{grid-row:1/4;margin:0;align-self:center}
}
#bobby-stories article{min-width:0}
#bobby-stories .outfit-gallery{position:relative;min-width:0;margin-bottom:16px;border-radius:10px;background:#f6efe8;overflow:hidden}
#bobby-stories .outfit-strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;direction:ltr}
#bobby-stories .outfit-strip img{flex:0 0 100%;scroll-snap-align:center;margin:0}
#bobby-stories .outfit-controls{display:flex;justify-content:center;align-items:center;gap:14px;padding:8px;background:#f7eee7;color:#521833;font-size:14px;font-variant-numeric:tabular-nums}
#bobby-stories .outfit-controls button{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fffaf5;border:1px solid #d5b994;font-size:21px;color:inherit;cursor:pointer}
#bobby-stories .outfit-controls button:hover{background:#521833;color:white}
#bobby-stories .story-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px solid #e9ded2;padding-top:14px;container-type:inline-size}
#bobby-stories .story-footer :is(.story-author,.story-product){border:0;padding:0;min-width:0;gap:10px;font-size:17px}
#bobby-stories .look-open{display:inline-flex;align-items:center;gap:13px;min-height:44px;padding:0 3px;border:0;background:transparent;box-shadow:none;color:#611e3b;cursor:pointer;font:inherit;border-radius:4px}
#bobby-stories .look-open:focus:not(:focus-visible){outline:none}
#bobby-stories .look-open:focus-visible{outline:2px solid #8c5934;outline-offset:4px}
#bobby-stories .look-thumbs{display:flex;align-items:center}
#bobby-stories .look-thumbs img{width:34px;height:45px;object-fit:cover;border-radius:5px;border:2px solid #fffcf7;box-shadow:0 0 0 1px #dfcdb9}
#bobby-stories .look-thumbs img+img{margin-left:-9px}
#bobby-stories .look-link{display:inline-flex;align-items:center;gap:7px;font-size:15px;line-height:1.4;border-bottom:1px solid #c69f7f;white-space:nowrap}
#bobby-stories .look-open:hover .look-link{border-color:currentColor}
@container (max-width:395px){
#bobby-stories .look-open{gap:8px}
#bobby-stories .look-thumbs img{width:27px;height:37px}
#bobby-stories .look-link{font-size:14px}
#bobby-stories .story-footer .story-author{font-size:15px;gap:6px}
#bobby-stories .story-author span{width:30px;height:30px}
}
@container (max-width:310px){
#bobby-stories .look-link svg{display:none}
#bobby-stories .look-thumbs img{width:24px;height:34px}
#bobby-stories .look-link{font-size:13px}
}
@container (max-width:252px){#bobby-stories .look-open{width:100%;justify-content:space-between}}
html:has(.look-dialog[open]){overflow:hidden}
#bobby-stories .look-dialog{position:fixed;inset:0;margin:auto;width:min(94vw,690px);max-width:94vw;max-height:94dvh;border:0;border-radius:18px;padding:0;background:#fffcf8;color:#521833;box-shadow:0 24px 88px #1f081755;overflow:auto}
#bobby-stories .look-dialog:not([open]){display:none}
#bobby-stories .look-dialog::backdrop{background:rgba(26,12,19,.72);backdrop-filter:blur(5px)}
#bobby-stories .look-heading{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;text-align:left}
#bobby-stories .look-heading small{letter-spacing:.2em;font-size:10px;color:#946132}
#bobby-stories .look-heading strong{display:block;font-size:22px;line-height:1.2}
#bobby-stories .look-heading button{width:40px;height:40px;border:1px solid #dfcdba;border-radius:50%;font-size:26px;background:transparent;color:inherit;cursor:pointer}
#bobby-stories .look-dialog .outfit-gallery{margin:0;border-radius:0}
#bobby-stories .look-dialog .outfit-strip img{height:min(71dvh,calc(94dvh - 146px));max-width:100%;object-fit:contain;border-radius:0}
#bobby-stories .look-dialog .outfit-controls{background:#fffcf8;gap:24px;padding:12px}
</style>
<template id="bobby-stories-template">
<section id="bobby-stories" aria-labelledby="stories-title">
    <div class="story-label">{{ $options['heading'] ?: 'Customer testimonials' }}</div>
    <h2 id="stories-title">{{ $stories->isEmpty() ? 'Share your Bobby Suthar story' : 'Stories in style' }}</h2>
    @if ($stories->isEmpty())
        <p>How did your outfit fit and feel? Find the piece you wore and select “Write a Review” on its product page.</p>
        <a class="bobby-plum-button" href="{{ $base }}/product-list">Find your outfit <span aria-hidden="true">→</span></a>
    @else
        @if (!empty($stories->first()->demo))
            <div class="story-note">{{ $previewGallery ? 'Gallery preview · Catalogue photos, not a customer review' : 'Sample reviews with fictional names' }}</div>
        @endif
        <div class="story-track" tabindex="0" aria-label="Testimonials">
        @foreach ($stories as $story)
            <article>
                @if (!empty($story->demo) && $previewGallery)
                <strong>Outfit gallery</strong>
                @else
                <div class="story-stars" role="img" aria-label="{{ $story->rating }} out of 5 stars">{{ str_repeat('★',$story->rating) }}</div>
                @endif
                <blockquote>“{{ $story->content }}”</blockquote>
                <div class="story-footer">
                @if (isset($story->initials))
                    <div class="story-author">@if (!empty($story->photo))<img src="{{ $story->photo }}" width="44" height="44" style="border-radius:50%;object-fit:cover;width:44px;height:44px" alt="">@else<span aria-hidden="true">{{ $story->initials }}</span>@endif{{ $story->name }}</div>
                @else
                <a class="story-product" href="{{ $base }}/product/{{ $story->product_id }}">{{ $story->product->name }}</a>
                @endif
                @php
                    $own=!empty($story->outfit_url);
                    $source=$own ? $story : ((int)($story->id ?? 0)===8 ? $catalogue : null);
                    $isCatalogue=!$own || !empty($story->demo);
                @endphp
                @if ($source)
                    @php($photos = [$source->outfit_url,...json_decode($source->outfit_extra ?? '[]',true)])
                    <button class="look-open" type="button" aria-haspopup="dialog" aria-label="{{ $isCatalogue ? 'View catalogue' : 'View gallery' }}, {{ count($photos) }} photos">
                        <span class="look-thumbs" aria-hidden="true"></span>
                        <span class="look-link">{{ $isCatalogue ? 'View catalogue' : 'View gallery' }}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></span>
                    </button>
                    <dialog class="look-dialog" aria-label="Bobby Suthar outfit gallery">
                        <div class="look-heading"><div><small>BOBBY SUTHAR</small><strong>{{ $isCatalogue ? 'Catalogue photos' : 'Outfit photos' }}</strong></div>
                        <button type="button" aria-label="Close gallery" autofocus>×</button></div>
                    <div class="outfit-gallery" role="group" aria-label="Outfit photos">
                      <div class="outfit-strip" tabindex="0">
                        @foreach ($photos as $picture)
                          <img class="story-outfit" loading="lazy" src="{{ $picture }}" alt="Bobby Suthar outfit, photo {{ $loop->iteration }} of {{ count($photos) }}">
                        @endforeach
                      </div>
                      @if (count($photos)>1)
                        <div class="outfit-controls">
                          <button type="button" aria-label="Previous outfit photo">‹</button>
                          <span aria-live="polite">1 / {{ count($photos) }}</span>
                          <button type="button" aria-label="Next outfit photo">›</button>
                        </div>
                      @endif
                    </div>
                    </dialog>
                @endif
                </div>
            </article>
        @endforeach
        </div>
        @if ($stories->count() > 1)
        <div class="story-nav">
            <button type="button" aria-label="Previous review" data-step="-1">←</button>
            <span aria-live="polite">1 / {{ $stories->count() }}</span>
            <button type="button" aria-label="Next review" data-step="1">→</button>
            @if ($options['auto_play'])
                <button type="button" data-play aria-label="Play slideshow">▷</button>
            @endif
        </div>
        @endif
    @endif
</section>
</template>
<script>
(() => {
    function mountStories() {
        const host = document.querySelector('.bobby-reference-home main .bobby-reference-content');
        if (!host || host.querySelector('#bobby-stories')) return;
        const section = document.getElementById('bobby-stories-template').content.firstElementChild.cloneNode(true);
        const items = section.querySelectorAll('article');
        host.append(section);
        section.querySelectorAll('.outfit-gallery').forEach(gallery=>{
            const dialog=gallery.closest('dialog');
            const open=dialog.previousElementSibling;
            gallery.querySelectorAll('.story-outfit').forEach((image,i)=>{
                if(i>=3)return;
                const thumb=new Image();
                thumb.alt='';thumb.src=image.src;
                open.querySelector('.look-thumbs').append(thumb);
            });
            let pointer=false;
            open.onclick=e=>{pointer=e.detail>0;dialog.showModal();gallery.querySelector('.outfit-strip').scrollLeft=0};
            dialog.querySelector('.look-heading button').onclick=()=>dialog.close();
            dialog.onclose=()=>{if(pointer && document.activeElement===open)open.blur();else if(!pointer)open.focus({preventScroll:true})};
            dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
            const strip=gallery.querySelector('.outfit-strip');
            const [prev,next]=gallery.querySelectorAll('button');
            if (!next) return;
            const n=strip.children.length;
            const index=()=>Math.round(strip.scrollLeft/(strip.clientWidth||1));
            const shift=step=>strip.scrollTo({left:((index()+step+n)%n)*strip.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
            prev.onclick=()=>shift(-1);
            next.onclick=()=>shift(1);
            strip.onscroll=()=>gallery.querySelector('.outfit-controls span').textContent=(index()+1)+' / '+n;
            dialog.onkeydown=e=>{
                if(['ArrowLeft','ArrowRight'].includes(e.key)){
                    e.stopPropagation();e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);
                }
            };
        });
        if (items.length < 2) {
            if (items.length) items[0].parentElement.style.setProperty('--cols', '1');
            return;
        }
        const track = section.querySelector('.story-track');
        const nav = section.querySelector('.story-nav');
        const toggle = section.querySelector('[data-play]');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let playing = !!toggle && !reduced.matches;
        const stride = () => items[1].offsetLeft - items[0].offsetLeft;
        const current = () => Math.round(track.scrollLeft / stride());
        const count = () => Math.min(items.length, Number(getComputedStyle(track).getPropertyValue('--cols')));
        const update = () => {
            nav.hidden = count() >= items.length;
            const start = current() + 1;
            nav.querySelector('span').textContent = (count() === 1 ? start : start + '–' + (start + count() - 1)) + ' / ' + items.length;
        };
        const show = step => {
            const positions = items.length - count() + 1;
            const next = (current() + step + positions) % positions;
            track.scrollTo({left:next * stride(),behavior:reduced.matches?'instant':'smooth'});
        };
        track.addEventListener('scroll', update, {passive:true});
        new ResizeObserver(update).observe(track);
        update();
        const sync = () => {
            if (!toggle) return;
            toggle.textContent = playing ? 'Ⅱ' : '▷';
            toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
            nav.querySelector('[aria-live]').setAttribute('aria-live', playing ? 'off' : 'polite');
        };
        function move(step) { playing = false; sync(); show(step); }
        section.querySelectorAll('[data-step]').forEach(button => button.onclick = () => move(Number(button.dataset.step)));
        track.onpointerdown = () => { playing = false; sync(); };
        section.onkeydown = e => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                move(e.key === 'ArrowLeft' ? -1 : 1);
            }
        };
        if (toggle) {
            toggle.onclick = () => { playing = !playing; sync(); };
            sync();
            const timer = setInterval(() => {
                if (!section.isConnected) return clearInterval(timer);
                if (playing && !section.querySelector('dialog[open]') && !document.hidden && !section.matches(':hover')) show(1);
            }, 7000);
        }
    }
    function onPage() {
        const observer = new MutationObserver(() => {
            if (document.querySelector('.bobby-reference-content')) {
                observer.disconnect();
                mountStories();
            }
        });
        observer.observe(document.getElementById('app'), {childList:true, subtree:true});
        mountStories();
        setTimeout(() => observer.disconnect(), 6000);
    }
    document.addEventListener('inertia:navigate', onPage);
    onPage();
})();
</script>

@endif
