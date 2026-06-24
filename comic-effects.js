(function(){
    function createComic(text, opts){
        const el = document.createElement('div');
        el.className = 'comic-burst';
        if(opts && opts.small) el.classList.add('small');
        el.textContent = text;
        document.body.appendChild(el);
        return el;
    }

    window.showComic = function(text, opts){
        opts = opts || {};
        return new Promise(resolve => {
            const el = createComic(text, opts);
            const target = opts.target instanceof Element ? opts.target : null;
            if(target){
                const r = target.getBoundingClientRect();
                const x = Math.round(r.left + r.width/2);
                const y = Math.round(r.top + r.height/2);
                el.style.left = x + 'px';
                el.style.top = (y - (r.height * 0.6)) + 'px';
            } else if(opts.x || opts.y){
                el.style.left = (opts.x || '50%');
                el.style.top = (opts.y || '50%');
            } else {
                el.style.left = '50%';
                el.style.top = '50%';
            }

            requestAnimationFrame(()=> el.classList.add('animate'));
            el.addEventListener('animationend', ()=> {
                if(el && el.parentNode) el.parentNode.removeChild(el);
                resolve();
            }, {once:true});
        });
    };

    // No global click handler: comic bursts only appear when `showComic()` is explicitly called
})();
