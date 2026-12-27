'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('.masthead').classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  const opening = menu.getAttribute('aria-expanded') === 'false';
  toggleMenu(opening);
  if (opening && event.detail === 0) document.querySelector('#nav a').focus();
});
$('.masthead').addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

// Суммы используются только для локального примера работы фильтра.
const products = [
  { title: 'Кухня на заказ', group: 'kitchen', image: 'kitchen', demoPrice: 240000,
    text: 'Для обсуждения кухни подготовьте размеры стен и укажите, где расположены выводы воды, розетки и бытовая техника.' },
  { title: 'Шкаф-купе', group: 'storage', image: 'wardrobe', demoPrice: 120000,
    text: 'Измерьте ширину и глубину ниши, высоту потолка. Подумайте, сколько места нужно для полок, ящиков и одежды на вешалках.' },
  { title: 'Кровать', group: 'bedroom', image: 'bed', demoPrice: 85000,
    text: 'Укажите размер матраса, желаемую высоту изголовья и расстояние от кровати до ближайшей стены.' },
  { title: 'Прикроватная тумба', group: 'bedroom', image: 'nightstand', demoPrice: 25000,
    text: 'Измерьте расстояние от края кровати до стены и высоту матраса от пола. Это поможет подобрать ширину и высоту тумбы.' },
  { title: 'Мебель для гостиной', group: 'living', image: 'living', demoPrice: 175000,
    text: 'Подготовьте размеры стены и техники. Отметьте на плане розетки и места для открытых полок и закрытых секций.' },
  { title: 'Мебель для ванной', group: 'bathroom', image: 'bathroom', demoPrice: 45000,
    text: 'Укажите размеры раковины и свободное место под тумбу. Для обсуждения пригодится фото расположения труб и выводов воды.' }
];
const formatPrice = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
const dialog = $('#detail');
function showProduct(product) {
  $('#detail-title').textContent = product.title;
  $('#detail img').src = 'assets/' + product.image + '.webp';
  $('.detail-text').textContent = product.text;
  $('#detail .product-price').textContent = 'Демо-цена ' + formatPrice(product.demoPrice) + '. Требует подтверждения.';
  dialog.showModal();
}
$('.close').addEventListener('click', () => dialog.close());
$('#detail a').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const cards = products.map(product => {
  const button = $('#product-template').content.firstElementChild.cloneNode(true);
  button.querySelector('img').src = 'assets/' + product.image + '.webp';
  button.querySelector('.product-name span').textContent = product.title;
  button.querySelector('.product-price').textContent = 'Демо-цена ' + formatPrice(product.demoPrice);
  button.addEventListener('click', () => showProduct(product));
  $('#products').append(button);
  return button;
});

const groups = [...document.querySelectorAll('[data-group]')];
const query = $('#query');
const budget = $('#budget');
const prices = {
  all: () => true,
  low: n => n < 50000,
  mid: n => n >= 50000 && n <= 150000,
  high: n => n > 150000
};
const normalize = str => str.toLowerCase().replace(/ё/g, 'е').replace(/[-–—\s]+/g, ' ').trim();

function filter(group = $('[aria-pressed="true"]').dataset.group) {
  const search = normalize(query.value);
  const price = prices[budget.value];
  let count = 0;
  groups.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.group === group)));
  products.forEach((product, index) => {
    const match = (group === 'all' || group === product.group)
      && normalize(product.title).includes(search) && price(product.demoPrice);
    cards[index].hidden = !match;
    if (match) count++;
  });
  $('#empty').hidden = count !== 0;
  $('#reset').hidden = !count || (group === 'all' && !query.value && budget.value === 'all');
  $('#results').textContent = count ? 'Найдено направлений — ' + count : 'Ничего не найдено. Измените условия поиска.';
}
function reset() {
  query.value = '';
  budget.value = 'all';
  filter('all');
  groups[0].focus({preventScroll: true});
}
groups.forEach(button => button.addEventListener('click', () => filter(button.dataset.group)));
query.addEventListener('input', () => filter());
budget.addEventListener('change', () => filter());
$('#reset').addEventListener('click', reset);
$('#empty button').addEventListener('click', reset);
filter();

const carousel = $('#carousel');
const track = $('.review-track');
const total = track.children.length;
let current = 0;
function turn(direction) {
  current = (current + direction + total) % total;
  if (direction > 0) track.append(track.firstElementChild);
  if (direction < 0) track.prepend(track.lastElementChild);
  $('#counter').textContent = String(current + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}
turn(0);
$('#next').addEventListener('click', () => turn(1));
$('#prev').addEventListener('click', () => turn(-1));
carousel.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turn(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
let start;
track.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
track.addEventListener('touchcancel', () => { start = null; });
track.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1);
  start = null;
}, { passive: true });

$('#copy-number').addEventListener('click', async () => {
  const phone = $('.contact-phone');
  try {
    await navigator.clipboard.writeText(phone.getAttribute('href').slice(4));
    $('.copy-status').textContent = 'Номер скопирован';
  } catch {
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.selectAllChildren(phone);
    $('.copy-status').textContent = 'Номер выделен. Скопируйте его вручную.';
  }
});

