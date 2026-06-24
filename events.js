(function(){
  const API_BASE = (window.EMAIL_API_BASE || 'http://localhost:3000');
  try {
    const es = new EventSource(API_BASE + '/api/events');
    es.addEventListener('new-submission', e => {
      try{ const d=JSON.parse(e.data); console.info('New submission', d); }catch(e){}
    });
  } catch(e) { console.warn('SSE not available', e); }
})();
