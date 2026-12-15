/* effects.js — tiny helpers for the effects in css/effects.css
   window.cvToast(message, isError)  -> short message at the top of the screen
   window.cvFlash(element)           -> outline + shake on a field that needs attention */
(function(){
  'use strict';
  var toastEl = null, toastT = null;
  window.cvToast = function(msg, isError){
    if(!toastEl){
      toastEl = document.createElement('div');
      toastEl.className = 'cv-toast no-print';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.toggle('err', !!isError);
    void toastEl.offsetWidth;                    // restart the transition
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function(){ toastEl.classList.remove('show'); }, 3200);
  };
  window.cvFlash = function(el){
    if(!el) return;
    el.classList.remove('cv-flash'); void el.offsetWidth; el.classList.add('cv-flash');
    try{ el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); }catch(e){}
    setTimeout(function(){ el.classList.remove('cv-flash'); }, 1600);
  };
  // "waiting" dots on the QR status line while the text says we are waiting/confirming
  document.addEventListener('DOMContentLoaded', function(){
    var s = document.getElementById('qrStatusText');
    if(!s || !window.MutationObserver) return;
    function sync(){ s.classList.toggle('cv-wait', /Waiting|confirming/i.test(s.textContent || '')); }
    new MutationObserver(sync).observe(s, { childList: true, characterData: true, subtree: true });
    sync();
  });
})();
