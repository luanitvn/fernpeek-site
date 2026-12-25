'use strict';
const root = document.documentElement;
const one = (selector, scope = document) => scope.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = one('.motion');
const mode = one('.mode');
const menu = one('.menu');
root.classList.add('js');

function theme(day) {
  if (day) all('.day[data-src]').forEach(image => {
    image.onload = () => image.classList.add('ready');
    image.src = image.dataset.src;
    image.removeAttribute('data-src');
  });
  root.classList.toggle('morning', day);
  mode.setAttribute('aria-label', day ? 'Switch to Night' : 'Switch to Morning');
  mode.title = mode.getAttribute('aria-label');
  all('.switch button').forEach((button, i) => button.setAttribute('aria-pressed', Boolean(i) === day));
}
mode.onclick = () => theme(!root.classList.contains('morning'));
all('.switch button').forEach((button, i) => button.onclick = () => theme(Boolean(i)));
function navigation(open) {
  menu.setAttribute('aria-expanded', open);
  one('nav').classList.toggle('open', open);
}
menu.onclick = () => {
  const open = !one('nav').classList.contains('open');
  navigation(open);
  if (open) one('nav a').focus();
};
one('nav').onclick = () => navigation(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && one('nav').classList.contains('open')) {
    navigation(false);
    menu.focus();
  }
});

function quiet() {
  return document.hidden || reduced.matches || root.classList.contains('paused');
}
toggle.onclick = () => {
  const label = root.classList.toggle('paused') ? 'Resume motion' : 'Pause motion';
  one('span', toggle).textContent = label;
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  updateDepth();
};
document.addEventListener('visibilitychange', () => root.classList.toggle('hidden', document.hidden));
const watcher = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('off', !entry.isIntersecting);
    if (entry.isIntersecting) entry.target.classList.add('entered');
  }
});
all('.track').forEach(section => watcher.observe(section));

const hero = one('.hero');
let pending = false;
function updateDepth() {
  if (!hero || pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    if (scrollY > hero.offsetHeight + 150) return;
    const distance = quiet() ? 0 : Math.min(scrollY, 850);
    for (const [key, factor] of [['scroll', .09], ['near', .044], ['front', -.08]]) {
      hero.style.setProperty('--' + key, distance * factor + 'px');
    }
  });
}
addEventListener('scroll', updateDepth, {passive:true});
reduced.addEventListener('change', updateDepth);
const eyes = all('.eyes');
addEventListener('pointermove', event => {
  if (quiet() || event.pointerType !== 'mouse') return;
  eyes.forEach(eye => {
    if (eye.closest('.off')) return;
    const box = eye.getBoundingClientRect();
    const offset = delta => Math.max(-3, Math.min(3, delta / 80)) + '%';
    eye.style.setProperty('--x', offset(event.clientX - box.left - box.width / 2));
    eye.style.setProperty('--y', offset(event.clientY - box.top - box.height / 2));
  });
});

if (hero) {
  const air = one('.air');
  for (let i = 0; i < 54; i++) {
    const leaf = i < 5;
    const mote = document.createElement(leaf ? 'img' : 'span');
    const size = 2 + i % 4;
    if (leaf) {
      mote.src = 'assets/leaf' + (i % 2 ? 'A' : 'B') + '.webp';
      mote.alt = '';
      mote.width = 22;
      mote.height = 34;
    } else {
      mote.style.width = mote.style.height = size + 'px';
      mote.style.top = (i * 31.7 % 100) + '%';
    }
    mote.style.left = (leaf ? 50 + i * 11 : (i * 39.3 + 5) % 100) + '%';
    mote.style.animationDuration = (leaf ? 14 + i : 3 + i % 6) + 's';
    mote.style.animationDelay = -i * 3.27 + 's';
    air.append(mote);
  }
  const plants = all('.plant');
  const specimen = one('.specimen');
  const rig = one('.rig');
  let index = 0;
  function change(step) {
    index = (index + step + plants.length) % plants.length;
    const plant = plants[index];
    const portrait = one('img+img', plant).cloneNode();
    portrait.loading = 'eager';
    specimen.replaceChildren(index ? portrait : rig);
    one('.plate div').replaceChildren(one('strong', plant).cloneNode(true), one('i', plant).cloneNode(true));
  }
  one('.prev').onclick = () => change(-1);
  one('.next').onclick = () => change(1);
  plants.forEach(plant => {
    plant.onclick = () => {
      plants.forEach(card => card.classList.remove('touch'));
      plant.classList.add('touch');
    };
  });
  const phone = one('.phone');
  one('.shutter').onclick = () => {
    phone.classList.add('scanned');
    one('.result').focus({preventScroll:true});
  };
  one('.result button').onclick = () => {
    phone.classList.remove('scanned');
    one('.shutter').focus({preventScroll:true});
  };
  const pot = one('.care .pot');
  const answers = [
    ['watered', 'Watered today. Check again in 7 days.'],
    ['damp', 'Still moist. Check again tomorrow.'],
    ['thirsty', 'Watered today. Check sooner, in 5 days.']
  ];
  all('.answers button').forEach((button, index, buttons) => {
    button.onclick = () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
      const [state, message] = answers[index];
      pot.className = 'pot ' + state;
      if (state !== 'damp' && !quiet()) {
        void pot.offsetWidth;
        pot.classList.add('pouring');
      }
      one('#check').textContent = message;
    };
  });
  pot.addEventListener('animationend', e => {
    if (e.animationName === 'spring') pot.classList.remove('pouring');
  });
}
