(function () {
  // Fade things in as they scroll into view.
  var items = document.querySelectorAll('.fx');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { seen.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Phone menu.
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 767 && !menu.hidden) setMenu(false); });

  // Contact form: posts to the form service if one is set, otherwise opens the visitor's email app.
  document.querySelectorAll('form.contact').forEach(function (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form._gotcha.value) return;
      var action = form.getAttribute('action'), to = form.dataset.mailto;
      var name = form.first_name.value.trim() + ' ' + form.last_name.value.trim();
      if (action) {
        note.textContent = 'Sending…';
        fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(); form.reset(); note.textContent = 'Thank you! Your message was sent.'; })
          .catch(function () { note.textContent = 'Sorry, that did not send. Please try again.'; });
      } else if (to) {
        location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Message from ' + name) +
          '&body=' + encodeURIComponent(form.message.value + '\n\n' + name + '\n' + form.email.value);
        note.textContent = 'Your email app should open with the message ready to send.';
      } else {
        note.textContent = 'This form is not connected yet.';
      }
    });
  });

  // Arrows on carousels and slideshows.
  document.querySelectorAll('.carousel, .slides').forEach(function (box) {
    var strip = box.querySelector('ul'), prev = box.querySelector('.car-prev'), next = box.querySelector('.car-next');
    function step() {
      var first = strip.querySelector('li');
      return first ? first.getBoundingClientRect().width + (parseFloat(getComputedStyle(strip).columnGap) || 0) : strip.clientWidth;
    }
    function update() {
      prev.disabled = strip.scrollLeft < 4;
      next.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
    }
    prev.addEventListener('click', function () { strip.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { strip.scrollBy({ left: step(), behavior: 'smooth' }); });
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
  // Home headline spotlight: a soft light follows the pointer across the sentence. Left alone, it wanders by itself.
  // Skipped for visitors who ask for reduced motion, and on browsers that can't mask; the headline then stays plain white.
  (function () {
    var canon = document.querySelector('link[rel="canonical"]'), home = false;
    try { home = !!canon && new URL(canon.href).pathname === '/'; } catch (e) {}
    var h1 = home && document.querySelector('main > section:first-child .txt > h1');
    if (!h1 || !window.requestAnimationFrame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!(window.CSS && (CSS.supports('mask-image', 'none') || CSS.supports('-webkit-mask-image', 'none')))) return;
    var box = h1.parentNode, lit = h1.cloneNode(true);
    lit.className = 'lit'; lit.setAttribute('aria-hidden', 'true');
    lit.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
    function place() { lit.style.left = h1.offsetLeft + 'px'; lit.style.top = h1.offsetTop + 'px'; lit.style.width = h1.offsetWidth + 'px'; }
    box.appendChild(lit); box.classList.add('spot'); place();
    // If an older stylesheet is still cached, the rules for this aren't there yet: put everything back as it was.
    if (getComputedStyle(lit).position !== 'absolute') { box.removeChild(lit); box.classList.remove('spot'); return; }
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

    var px = -400, py = 0, steered = 0, born = performance.now(), cx = null, cy = null;
    function steer(e) { var t = e.touches ? e.touches[0] : e; px = t.clientX; py = t.clientY; steered = performance.now(); }
    window.addEventListener('pointermove', steer, { passive: true });
    window.addEventListener('touchmove', steer, { passive: true });
    // Keyboard: the light jumps to whichever link has focus.
    h1.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('focus', function () { var r = a.getBoundingClientRect(); px = r.left + r.width / 2; py = r.top + r.height / 2; steered = performance.now() + 4000; });
    });
    function frame(now) {
      if (!document.hidden) {
        var r = h1.getBoundingClientRect(), tx = px, ty = py;
        if (now - steered > 2500) {   // nobody is steering: sweep in from the left, then drift along the sentence
          var t = (now - born) / 1000;
          tx = r.left + r.width * (.5 - .5 * Math.cos(t * .5) * .92); ty = r.top + r.height * (.5 + .4 * Math.sin(t * .8));
        }
        cx = cx === null ? r.left - 300 : cx + (tx - cx) * .12; cy = cy === null ? ty : cy + (ty - cy) * .12;   // ease toward the target
        lit.style.setProperty('--mx', (cx - r.left) + 'px'); lit.style.setProperty('--my', (cy - r.top) + 'px');
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
