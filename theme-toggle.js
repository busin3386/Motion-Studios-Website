/*
 * theme-toggle.js
 * Injects Day/Night toggle buttons into each page header and
 * persists the user's theme choice to localStorage under `ms_theme`.
 *
 * Behavior overview:
 * - On init: injects two buttons (`#theme-day-btn`, `#theme-night-btn`) into
 *   every `header .header-inner` (skips if already present).
 * - When a button is clicked: saves preference and applies theme by toggling
 *   the `light` class on the `html` element. CSS uses `html.light` to switch
 *   variables and styles.
 */
(function(){
    const THEME_KEY = 'ms_theme';

    // Apply the theme by adding/removing `html.light` and update UI state
    function applyTheme(pref){
        if(pref === 'light') {
            document.documentElement.classList.add('light');
        } else {
            document.documentElement.classList.remove('light');
        }
        updateButtons(pref);
    }

    // Synchronize the pill-button states and ARIA attributes
    function updateButtons(active){
        const day = document.getElementById('theme-day-btn');
        const night = document.getElementById('theme-night-btn');
        if(!day || !night) return;
        day.classList.toggle('active', active === 'light');
        night.classList.toggle('active', active !== 'light');
        day.setAttribute('aria-pressed', active === 'light');
        night.setAttribute('aria-pressed', active !== 'light');
    }

    function init(){
        // Inject controls into header (idempotent)
        const headers = document.querySelectorAll('header .header-inner');
        if(headers.length){
            headers.forEach(h => {
                if(h.querySelector('.theme-toggle')) return; // already injected
                const container = document.createElement('div');
                container.className = 'theme-toggle';

                // Day button
                const dayBtn = document.createElement('button');
                dayBtn.id = 'theme-day-btn';
                dayBtn.className = 'theme-btn';
                dayBtn.type = 'button';
                dayBtn.title = 'Day mode';
                dayBtn.textContent = 'Day';

                // Night button
                const nightBtn = document.createElement('button');
                nightBtn.id = 'theme-night-btn';
                nightBtn.className = 'theme-btn';
                nightBtn.type = 'button';
                nightBtn.title = 'Night mode';
                nightBtn.textContent = 'Night';

                // Persist preference and apply on click
                dayBtn.addEventListener('click', ()=>{ localStorage.setItem(THEME_KEY,'light'); applyTheme('light'); });
                nightBtn.addEventListener('click', ()=>{ localStorage.setItem(THEME_KEY,'dark'); applyTheme('dark'); });

                container.appendChild(dayBtn);
                container.appendChild(nightBtn);

                // Place after nav if present, else append to header-inner
                const nav = h.querySelector('nav');
                if(nav && nav.parentNode) nav.parentNode.insertBefore(container, nav.nextSibling);
                else h.appendChild(container);
            });
        }

        // Initialize theme from saved preference or system preference
        const saved = localStorage.getItem(THEME_KEY);
        if(saved) applyTheme(saved);
        else {
            // If the user hasn't chosen, respect system preference (light) or default to dark
            const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
            applyTheme(prefersLight ? 'light' : 'dark');
        }
    }

    // Run on DOM ready
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
