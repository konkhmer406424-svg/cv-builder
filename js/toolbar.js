/* toolbar.js — floating style toolbar on the CV / Cover Letter preview
   (idea and look taken from the Wedding Invitation builder's wib-toolbar.js).
   Click any text in the preview -> a small bar appears: colour, A+ / A-, align, up / down, hide, reset.
   Styles are kept in state.est["mode|selector|index"] = {c, z, a, y, h}, saved with the CV data and
   re-applied after every render(), so they also reach the printed / PDF page. */
(function(){
  'use strict';
  if(typeof render !== 'function' || !document.getElementById('resume')) return;
  var resume = document.getElementById('resume');

  // most specific first; the first one that matches while walking up from the click wins
  var ROLES = {
    cv: ['.name','.title','.contact-line','.summary','.item-role','.item-date','.item-sub','.item-desc-list',
         '.skills-list','.plain-list','h3'],
    cl: ['.ls-name','.ls-contact','.letter-date','.letter-recipient','.letter-bullets','.letter-body p']
  };
  function modeKey(){ return state.mode === 'cl' ? 'cl' : 'cv'; }
  function est(){ if(!state.est || typeof state.est !== 'object') state.est = {}; return state.est; }

  var cur = null;   // { key, sel, idx }

  function locate(key){
    var p = key.split('|'), m = p[0], idx = +p[p.length - 1], sel = p.slice(1, -1).join('|');
    if(m !== modeKey()) return null;
    var el = resume.querySelectorAll(sel)[idx];
    return el ? { el: el, sel: sel, idx: idx } : null;
  }

  /* ---- apply saved styles to the freshly rendered preview ---- */
  function apply(){
    var all = est();
    Object.keys(all).forEach(function(key){
      var f = locate(key); if(!f) return;
      var v = all[key] || {}, el = f.el;
      function set(n, k, val){ n.style.setProperty(k, val, 'important'); }
      if(/^#[0-9a-f]{6}$/i.test(v.c || '')){
        [el].concat([].slice.call(el.querySelectorAll('*'))).forEach(function(n){
          set(n, 'color', v.c); set(n, '-webkit-text-fill-color', v.c);
        });
      }
      if(+v.z) set(el, 'zoom', Math.min(2.5, Math.max(.5, +v.z)));
      if(/^(left|center|right)$/.test(v.a || '')){
        set(el, 'text-align', v.a);
        var d = getComputedStyle(el).display;
        if(d === 'inline') set(el, 'display', 'block');
        if(/flex/.test(d)) set(el, 'justify-content', v.a === 'left' ? 'flex-start' : v.a === 'right' ? 'flex-end' : 'center');
      }
      if(+v.y) set(el, 'translate', '0 ' + (+v.y) + 'px');
      if(v.h) el.classList.add('est-hide');
    });
    if(cur){
      var c = locate(cur.key);
      if(c) c.el.classList.add('est-sel'); else hide();
    }
  }
  var baseRender = render;
  render = function(){
    var r = baseRender.apply(this, arguments);
    apply(); place();
    return r;
  };

  /* ---- the bar ---- */
  var bar = document.createElement('div');
  bar.className = 'est-bar no-print';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'កែរចនាប័ទ្ម / Style');
  var btns = {};
  function add(id, label, title, fn){
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
    b.addEventListener('click', fn); bar.appendChild(b); btns[id] = b;
  }
  function val(){ return (cur && est()[cur.key]) || {}; }
  function put(patch){
    if(!cur) return;
    est()[cur.key] = Object.assign({}, val(), patch);
    render();                       // render() saves the data and re-applies every style
  }
  function hide(){
    var old = resume.querySelector('.est-sel'); if(old) old.classList.remove('est-sel');
    cur = null; bar.style.display = 'none';
  }

  var color = document.createElement('input');
  color.type = 'color'; color.title = 'ពណ៌ / Colour'; color.setAttribute('aria-label', 'ពណ៌ / Colour');
  color.addEventListener('input', function(){ put({ c: color.value }); });
  bar.appendChild(color);
  function zoom(d){ put({ z: Math.round(Math.min(2.5, Math.max(.5, (val().z || 1) + d)) * 10) / 10 }); }
  add('big',   'A+', 'ពង្រីកអក្សរ / Larger',  function(){ zoom(.1); });
  add('small', 'A−', 'បង្រួមអក្សរ / Smaller', function(){ zoom(-.1); });
  add('align', '≡',  'តម្រឹម ឆ្វេង → កណ្តាល → ស្តាំ / Align', function(){
    put({ a: { left: 'center', center: 'right', right: 'left' }[val().a || 'left'] });
  });
  add('up',    '↑',  'ឡើងលើ / Up',   function(){ put({ y: (val().y || 0) - 4 }); });
  add('down',  '↓',  'ចុះក្រោម / Down', function(){ put({ y: (val().y || 0) + 4 }); });
  add('hide',  '👁', 'លាក់ ឬបង្ហាញ (មិនចេញក្នុង PDF) / Hide or show (not printed)', function(){ put({ h: val().h ? 0 : 1 }); });
  add('reset', '↺',  'ត្រឡប់ដូចដើម / Reset this item', function(){
    if(!cur) return; delete est()[cur.key]; render();
  });
  document.body.appendChild(bar);

  /* ---- pick an element by clicking the preview ---- */
  resume.addEventListener('click', function(e){
    var roles = ROLES[modeKey()], hit = null;
    for(var n = e.target; n && n !== resume && !hit; n = n.parentElement){
      for(var i = 0; i < roles.length; i++){
        if(n.matches(roles[i])){ hit = { el: n, sel: roles[i] }; break; }
      }
    }
    if(!hit){ hide(); return; }
    var idx = [].indexOf.call(resume.querySelectorAll(hit.sel), hit.el);
    var old = resume.querySelector('.est-sel'); if(old) old.classList.remove('est-sel');
    cur = { key: modeKey() + '|' + hit.sel + '|' + idx, sel: hit.sel, idx: idx };
    hit.el.classList.add('est-sel');
    color.value = val().c || '#8a5a3b';
    btns.hide.style.opacity = val().h ? '.55' : '1';
    place();
  });
  document.addEventListener('click', function(e){
    if(!cur) return;
    if(bar.contains(e.target) || resume.contains(e.target)) return;
    hide();
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') hide(); });

  function place(){
    if(!cur){ bar.style.display = 'none'; return; }
    var f = locate(cur.key);
    if(!f){ hide(); return; }
    var r = f.el.getBoundingClientRect();
    if(r.bottom < 0 || r.top > innerHeight){ bar.style.display = 'none'; return; }
    bar.style.display = 'flex';
    var w = bar.offsetWidth, h = bar.offsetHeight;
    var y = r.top - h - 8;
    if(y < 4) y = Math.min(r.bottom + 8, innerHeight - h - 4);
    bar.style.top = y + 'px';
    bar.style.left = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px';
  }
  window.addEventListener('scroll', place, true);
  window.addEventListener('resize', place);
  // picking a different template / mode rebuilds the preview: the bar follows or closes via render()
})();
