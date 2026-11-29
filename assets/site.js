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
})();
