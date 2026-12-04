const get = id => document.getElementById(id);
const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const starter = [
  {title:'Oak wall refinishing', qty:18, unit:'m²', rate:48, x:79, y:35},
  {title:'Island countertop installation', qty:3.5, unit:'m²', rate:420, x:52, y:58},
  {title:'Limestone floor sealing', qty:24, unit:'m²', rate:32, x:36, y:82}
];
let items = structuredClone(starter);
try {
  const saved = JSON.parse(localStorage.getItem('dramap-items'));
  if (Array.isArray(saved)) items = saved;
} catch {}
let editIndex = -1;
let pendingPoint;
let placing = false;
let photoUrl;
const form = get('form');
const editor = get('editor');
const hint = get('hint');
const lineTotal = item => Math.round(item.qty * item.rate * 100) / 100;

function make(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render() {
  get('markers').replaceChildren();
  get('items').replaceChildren();
  get('printItems').replaceChildren();
  for (const [index, item] of items.entries()) {
    const number = index + 1;
    const pin = make('button', number, 'pin');
    pin.style.left = item.x + '%';
    pin.style.top = item.y + '%';
    pin.setAttribute('aria-label', 'Edit ' + item.title);
    pin.onclick = () => openItem(index);
    get('markers').append(pin);
    const row = make('button', '', 'item');
    const description = make('span', item.title);
    description.append(make('small', item.qty + ' ' + item.unit + ' × ' + money.format(item.rate)));
    row.append(make('span', number, 'num'), description, make('strong', money.format(lineTotal(item))));
    row.onclick = () => openItem(index);
    get('items').append(row);
    get('printItems').append(make('li', item.title + ' · ' + item.qty + ' ' + item.unit + ' × ' + money.format(item.rate) + ' = ' + money.format(lineTotal(item))));
  }
  const total = money.format(items.reduce((sum, item) => sum + lineTotal(item), 0));
  get('total').textContent = total;
  get('count').textContent = items.length + (items.length === 1 ? ' item' : ' items');
  get('printTotal').textContent = 'Estimated total: ' + total;
  if (!items.length) get('items').append(make('p', 'Add a marker to start your estimate.', 'hint'));
}

function save() {
  // A custom photo and its markers live only in the current session.
  if (!photoUrl) {
    try { localStorage.setItem('dramap-items', JSON.stringify(items)); } catch {}
  }
  render();
}

function openItem(index, point) {
  editIndex = index;
  pendingPoint = point;
  form.reset();
  const item = items[index] ?? {title:'', qty:1, unit:'m²', rate:0};
  for (const key of ['title','qty','unit','rate']) form.elements.namedItem(key).value = item[key];
  get('remove').hidden = index < 0;
  editor.showModal();
}

function setPlacing(value) {
  placing = value;
  get('canvas').classList.toggle('placing', value);
  get('add').setAttribute('aria-pressed', String(value));
  hint.textContent = value ? 'Click the photo to place a marker.' : 'Select a marker to edit its estimate item.';
}

get('add').onclick = () => setPlacing(!placing);
get('canvas').onclick = event => {
  if (!placing || event.target.closest('button')) return;
  const bounds = get('canvas').getBoundingClientRect();
  const point = {
    x:100 * (event.clientX - bounds.left) / bounds.width,
    y:100 * (event.clientY - bounds.top) / bounds.height
  };
  setPlacing(false);
  openItem(-1, point);
};
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const title = data.get('title').trim();
  const unit = data.get('unit').trim();
  if (!title || !unit) return;
  const position = editIndex < 0 ? pendingPoint : items[editIndex];
  const item = {x:position.x, y:position.y, title, unit, qty:Number(data.get('qty')), rate:Number(data.get('rate'))};
  if (editIndex < 0) items.push(item);
  else items[editIndex] = item;
  editor.close();
  save();
};
get('remove').onclick = () => {
  if (editIndex < 0) return;
  items.splice(editIndex, 1);
  editor.close();
  save();
};
get('cancel').onclick = () => editor.close();
get('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const candidate = URL.createObjectURL(file);
  const preview = new Image();
  preview.src = candidate;
  try { await preview.decode(); }
  catch {
    URL.revokeObjectURL(candidate);
    hint.textContent = 'This image could not be opened. Try a JPG, PNG or WebP.';
    event.target.value = '';
    return;
  }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = candidate;
  get('room').src = candidate;
  get('room').alt = 'Uploaded room photo';
  get('canvas').style.aspectRatio = preview.naturalWidth + ' / ' + preview.naturalHeight;
  items = [];
  setPlacing(false);
  render();
  event.target.value = '';
};
get('export').onclick = async () => {
  const printPhoto = get('printPhoto');
  printPhoto.src = get('room').src;
  try { await printPhoto.decode(); } catch {}
  window.print();
};
render();
