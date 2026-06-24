// animations.js — site-wide reveal + responsive animations
(function(){
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onIntersect(entries, obs){
        entries.forEach(entry => {
            if(!entry.isIntersecting) return;
            const el = entry.target;
            if(!el.classList.contains('show')){
                // stagger children if requested
                if(el.hasAttribute('data-stagger')){
                    const children = Array.from(el.children);
                    children.forEach((c, i) => {
                        c.style.transitionDelay = (i * 40) + 'ms';
                    });
                }
                el.classList.add('show');
                // once shown, unobserve to save work
                obs.unobserve(el);
            }
        });
    }

    function initReveals(){
        if(prefersReduced){
            // if reduced motion, simply show everything
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('show'));
            return;
        }
        const opts = { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.06 };
        const obs = new IntersectionObserver(onIntersect, opts);
        document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
    }

    // Apply reveal class to key regions if not already present
    function ensureRevealTargets(){
        const selectors = ['section', '.hero', '.image-frame', '.contact-card', '.site-footer', '.hero-slideshow .slide'];
        selectors.forEach(sel => {
            document.querySelectorAll(sel).forEach(el => {
                if(!el.classList.contains('reveal')) el.classList.add('reveal');
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function(){
        ensureRevealTargets();
        requestAnimationFrame(initReveals);
    });
})();
