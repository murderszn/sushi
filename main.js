window.products = {
  tuna: {
    title:'Tuna nigiri', category:'nigiri', price:4.5, img:'images/tuna-nigiri.webp',
    desc:'A slice of translucent strawberry chew tied to a crunchy marshmallow rice pillow with black licorice.',
    flavor:'Wild strawberry'
  },
  salmon: {
    title:'Salmon nigiri', category:'nigiri', price:4.5, img:'images/salmon-nigiri.webp',
    desc:'Peach gummy marbled with sugar and dusted with sour crystals, draped over puffed rice.',
    flavor:'White peach'
  },
  dragon: {
    title:'Dragon roll', category:'roll', price:6, img:'images/dragon-roll.webp',
    desc:'Layers of green apple and lime fruit leather wrap a watermelon center. Finished with a fleck of gold leaf.',
    flavor:'Apple & watermelon'
  },
  ikura: {
    title:'Ikura roll', category:'roll', price:5.5, img:'images/ikura-roll.webp',
    desc:'A licorice cup filled to the brim with popping mango pearls. A squeeze of tart yuzu cuts the sweetness.',
    flavor:'Yuzu & mango'
  },
  ebi: {
    title:'Ebi shrimp', category:'nigiri', price:5, img:'images/ebi-shrimp.webp',
    desc:'Pink and white grapefruit candy shaped into a prawn, with a crunchy tail dipped in sour sugar.',
    flavor:'Pink grapefruit'
  },
  kappa: {
    title:'Kappa maki', category:'roll', price:4, img:'images/kappa-maki.webp',
    desc:'A cool lime and cucumber jelly center wrapped in puffed rice and a thin layer of black licorice.',
    flavor:'Lime & cucumber'
  },
  edamame: {
    title:'Edamame gummy', category:'side', price:4, img:'images/edamame-gummy.webp',
    desc:'Chewy candy pods tossed in matcha and a mix of coarse sugar and sea salt.',
    flavor:'Matcha & sea salt'
  },
  uni: {
    title:'Uni boro', category:'side', price:5.5, img:'images/uni-boro.webp',
    desc:'Whipped grape foam piped over a charcoal candy crisp and dotted with golden honey boba.',
    flavor:'Kyoho grape'
  },
  solo: {
    title:'The solo run', pieces:4, price:18, img:'images/hero-bolster.jpg',
    desc:'Tuna and salmon nigiri, a dragon roll and a kappa maki. Comes with sour candy soy dip.'
  },
  omakase: {
    title:'The omakase', pieces:8, price:32, img:'images/box.webp',
    desc:'One of every piece on the menu, from strawberry tuna to grape uni. Includes a pair of acrylic chopsticks.'
  },
  boat: {
    title:'Midnight boat', pieces:16, price:60, img:'images/omakase-spread.jpg',
    desc:'Two of every signature piece, two sour candy dips and a reusable wooden sushi board.'
  }
};

const $ = selector => document.querySelector(selector);
const sound = $('#soundBtn');
let context;
sound.addEventListener('click', () => {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  context ??= new Audio();
  sound.setAttribute('aria-pressed', enabled);
  sound.title = enabled ? 'Sound on' : 'Sound off';
  if (enabled) {
    context.resume();
    playSound(520);
  }
});

window.playSound = pitch => {
  if (!context || sound.getAttribute('aria-pressed') !== 'true') return;
  const wave = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  wave.frequency.value = pitch;
  wave.frequency.exponentialRampToValueAtTime(pitch * 1.4, now + .09);
  gain.gain.setValueAtTime(.055, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .13);
  wave.connect(gain).connect(context.destination);
  wave.start(now);
  wave.stop(now + .14);
};

const menu = $('#nav');
const toggle = $('#hamburger');
function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.onclick = () => {
  const open = !menu.classList.contains('open');
  showMenu(open);
  if (open) menu.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && e.target !== toggle) showMenu(false);
});

const featured = ['tuna', 'dragon', 'ikura'];
const slides = document.querySelectorAll('.stage img');
let slide = 0;
function changeSlide(step) {
  slide = (slide + step + slides.length) % slides.length;
  slides.forEach((img,i) => {
    img.classList.toggle('current', i === slide);
    img.setAttribute('aria-hidden', i !== slide);
  });
  $('.position').textContent = String(slide + 1).padStart(2, '0');
  $('.feature-name').textContent = products[featured[slide]].title;
  playSound(360 + slide * 65);
}
$('.next').onclick = () => changeSlide(1);
$('.prev').onclick = () => changeSlide(-1);
$('.feature').onclick = () => openQuickView(featured[slide]);
$('.controls').onkeydown = event => {
  if (event.key === 'ArrowLeft') changeSlide(-1);
  if (event.key === 'ArrowRight') changeSlide(1);
};
let touch;
$('.hero').addEventListener('touchstart', e => { touch = e.touches[0] }, {passive:true});
$('.hero').addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.4)) changeSlide(Math.sign(-dx));
  touch = null;
});
$('.ribbon').append($('.ribbon div').cloneNode(true));

const grid = $('#productGrid');
const boxes = $('#boxes');
for (const [id, item] of Object.entries(products)) {
  if (item.category) {
    grid.insertAdjacentHTML('beforeend', `
      <article class="card" data-id="${id}" data-category="${item.category}">
        <button class="product" aria-haspopup="dialog">
          <span class="photo"><img loading="lazy" src="${item.img}" alt=""></span>
          <span class="product-name">${item.title}</span>
          <span class="product-flavor">${item.flavor}</span>
          <b>$${item.price.toFixed(2)}</b>
        </button>
        <button class="add" aria-label="Add ${item.title} to tray">+</button>
      </article>`);
  } else {
    boxes.insertAdjacentHTML('beforeend', `
      <div class="box">
        <button data-id="${id}" aria-controls="description-${id}">
          <span class="box-name">${item.title}</span>
          <span>${item.pieces} pcs</span>
          <b>$${item.price}</b>
        </button>
        <p id="description-${id}">${item.desc}</p>
      </div>`);
  }
}
grid.onclick = e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.closest('article').dataset.id;
  if (btn.classList.contains('product')) openQuickView(id);
  else addToCart(id);
};
$('.filters').onclick = e => {
  const category = e.target.dataset.category;
  if (!category) return;
  for (const button of e.currentTarget.children) button.setAttribute('aria-pressed', button === e.target);
  for (const card of grid.children) card.hidden = category !== 'all' && category !== card.dataset.category;
  playSound(480);
};

function selectBox(id) {
  for (const button of boxes.querySelectorAll('button')) {
    const active = button.dataset.id === id;
    button.setAttribute('aria-expanded', active);
    button.setAttribute('aria-disabled', active);
    button.nextElementSibling.hidden = !active;
  }
  $('#addBox').innerHTML = `Add to tray <span>$${products[id].price} +</span>`;
  $('#addBox').onclick = () => addToCart(id);
}
boxes.onclick = e => {
  const button = e.target.closest('button');
  if (button && button.getAttribute('aria-disabled') !== 'true') {
    selectBox(button.dataset.id);
    playSound(460);
  }
};
selectBox('omakase');
