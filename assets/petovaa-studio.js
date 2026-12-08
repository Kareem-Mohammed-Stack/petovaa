/*
 * My Virtual Pet Studio — interface: customiser, live product sidebar, cart.
 * The 3D engine and its parts are downloaded only when the section is near.
 */
const STORE_KEY = 'petovaa-studio-v1';
const PAGE = 24;
const MODE_LABEL = {
  wear: 'Try on', walkies: 'Walk', carrier: 'Ride', chase: 'Play', pounce: 'Play', swat: 'Play', nose: 'Play', hunt: 'Play', splash: 'Splash',
  eat: 'Mealtime', rest: 'Rest', groom: 'Groom', paw: 'Paw care', mouth: 'Care', dry: 'Bath', bath: 'Bath', mist: 'Fresh', calm: 'Calm', admire: 'Display',
};
const ACCESSORIES = [
  ['collar', 'Collar'],
  ['bandana', 'Bandana'],
  ['bowtie', 'Bow tie'],
  ['hat', 'Party hat'],
  ['flowers', 'Flower crown'],
  ['glasses', 'Glasses'],
];
const NECKWEAR = ['collar', 'bandana', 'bowtie'];
const HEADWEAR = ['hat', 'flowers'];

const h = (tag, props = {}, ...children) => {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (v === false || v === null || v === undefined) return;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  });
  children.flat().forEach((c) => c && el.append(c));
  return el;
};
const plainText = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const shortName = (title) => {
  const t = String(title).replace(/^petovaa\s+/i, '').split(/,| for | - /i)[0].trim();
  return t.length > 38 ? `${t.slice(0, 36).trim()}…` : t;
};

class PetovaaPetStudio extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.alive = true;
    this.$ = (sel) => this.querySelector(sel);
    this.state = this.load();
    this.products = [];
    this.filter = { q: '', category: 'all', limit: PAGE };
    this.selected = null;

    /* listeners live as long as the element, so attach them only once */
    if (!this.bound) {
      this.bound = true;
      this.bind();
    }
    this.renderCustomizer();

    this.near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.near.disconnect();
        this.boot();
      },
      { rootMargin: '500px 0px' }
    );
    this.near.observe(this);
  }

  disconnectedCallback() {
    this.alive = false;
    this.ready = false;
    this.near?.disconnect();
    this.onScreen?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.studio) {
      this.studio.dispose();
      this.studio = null;
      /* a released WebGL canvas cannot be reused, so leave a fresh one behind */
      const canvas = this.querySelector('[data-canvas]');
      canvas?.replaceWith(canvas.cloneNode());
    }
    this.querySelector('[data-stage]')?.classList.remove('is-ready', 'is-failed');
    this.shown = null;
  }

  /* ----------------------------------------------------------- settings */
  load() {
    const defaultDogBreed = this.dataset.breed || 'labrador';
    const base = {
      species: this.dataset.species === 'cat' ? 'cat' : 'dog',
      breed: { dog: defaultDogBreed, cat: 'shorthair' },
      color: null,
      size: 'M',
      name: this.dataset.petName || 'Buddy',
      accessories: {},
      accessoryColor: this.dataset.secondary || '#fb7f20',
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if (saved && typeof saved === 'object') {
        return {
          ...base,
          ...saved,
          /* Theme default dog breed always opens selected (Labrador Retriever) */
          breed: {
            dog: defaultDogBreed,
            cat: (saved.breed && saved.breed.cat) || 'shorthair',
          },
          accessories: { ...(saved.accessories || {}) },
        };
      }
    } catch (e) {
      /* private mode or blocked storage: start fresh */
    }
    return base;
  }

  save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.state));
    } catch (e) {
      /* nothing to do */
    }
  }

  petConfig() {
    const s = this.state;
    return { species: s.species, breed: s.breed[s.species], color: s.color, size: s.size };
  }

  accessoryList() {
    return ACCESSORIES.filter(([id]) => this.state.accessories[id]).map(([name]) => ({ name, color: name === 'glasses' ? '#232329' : this.state.accessoryColor }));
  }

  /* --------------------------------------------------------------- boot */
  async boot() {
    this.loadProducts();
    try {
      const d = this.dataset;
      const [THREE, kitModule, petModule, propsModule, sceneModule, catalog] = await Promise.all(
        [d.three, d.kit, d.pet, d.props, d.scene, d.catalog].map((url) => import(url))
      );
      this.catalog = catalog;
      this.breeds = petModule.BREEDS;
      this.furColors = petModule.FUR_COLORS;
      this.renderCustomizer();
      this.renderList();
      if (!this.alive) return;
      const kit = kitModule.createKit(THREE, { primary: d.primary, secondary: d.secondary });
      const lite = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 750;
      const models = await this.loadModels(THREE, petModule);
      if (!this.alive) return;
      /* breeds with a real 3D model use it; the rest (or a failed download) use the code-built pet */
      const makePet = (k, cfg) => {
        const asset = models.assets[petModule.BREEDS[cfg.species]?.[cfg.breed]?.model];
        return asset ? models.module.createModelPet(k, cfg, asset) : petModule.createPet(k, cfg);
      };
      this.studio = sceneModule.createStudio({
        THREE,
        kit,
        createPet: makePet,
        props: propsModule.createProps(kit),
        canvas: this.$('[data-canvas]'),
        lite,
        calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onPetTap: () => this.say(`${this.state.name} loves that!`),
      });
      this.studio.setAccessories(this.accessoryList());
      this.studio.setPet(this.petConfig());
      this.studio.render();
      this.$('[data-stage]').classList.add('is-ready');
      this.say(`Say hello to ${this.state.name}. Tap your pet or pick a product.`);

      this.visible = false;
      this.onVisibility = () => (this.visible && !document.hidden ? this.studio?.start() : this.studio?.stop());
      this.onScreen = new IntersectionObserver(
        (entries) => {
          this.visible = entries[entries.length - 1].isIntersecting;
          this.onVisibility();
        },
        { rootMargin: '60px 0px' }
      );
      this.onScreen.observe(this.$('[data-stage]'));
      document.addEventListener('visibilitychange', this.onVisibility);
      const canvas = this.$('[data-canvas]');
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (this.alive && canvas.isConnected) this.stageFailed();
      });
      if (this.selected) this.present();
    } catch (error) {
      console.warn('[pet-studio]', error);
      this.stageFailed();
    }
  }

  /* download both GLB pets at once; a missing one falls back to the code-built pet */
  async loadModels(THREE, petModule) {
    const d = this.dataset;
    const label = this.$('[data-loading-label]');
    if (label) label.textContent = 'Loading 3D pets…';
    try {
      const [module, loader, meshopt, SkeletonUtils] = await Promise.all([d.model, d.gltfLoader, d.meshopt, d.skeletonUtils].map((u) => import(u)));
      const libs = { GLTFLoader: loader.GLTFLoader, MeshoptDecoder: meshopt.MeshoptDecoder, SkeletonUtils, POSES: petModule.POSES, SIZES: petModule.SIZES };
      const load = (url, species) =>
        url
          ? module.loadPetModel(THREE, libs, url, species).catch((error) => {
              console.warn(`[pet-studio] ${species} model unavailable, using the built-in pet`, error);
              return null;
            })
          : null;
      const [dog, cat] = await Promise.all([load(d.modelDog, 'dog'), load(d.modelCat, 'cat')]);
      return { module, assets: { dog, cat } };
    } catch (error) {
      console.warn('[pet-studio] 3D models unavailable, using the built-in pets', error);
      return { module: null, assets: {} };
    }
  }

  stageFailed() {
    this.studio?.stop();
    this.$('[data-stage]').classList.add('is-failed');
    this.$('[data-stage]').classList.remove('is-ready');
  }

  async loadProducts() {
    const list = this.$('[data-list]');
    list.setAttribute('aria-busy', 'true');
    try {
      if (!this.catalog) this.catalog = await import(this.dataset.catalog);
      const page = async (n) => {
        const url = `${this.dataset.source}?section_id=petovaa-studio-data&page=${n}`;
        const res = await fetch(url, { headers: { Accept: 'text/html' } });
        if (!res.ok) throw new Error(`Products request failed (${res.status})`);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const node = doc.querySelector('script[data-studio-products]');
        if (!node) throw new Error('Product data missing');
        return JSON.parse(node.textContent);
      };
      const first = await page(1);
      const rest = await Promise.all(Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) => page(i + 2)));
      this.products = [first, ...rest].flatMap((p) => p.products);
      this.products.forEach((p) => {
        p.haystack = plainText([p.title, p.type, ...(p.tags || []), ...p.collections.map((c) => c.title)].join(' '));
      });
      list.removeAttribute('aria-busy');
      this.renderFilters();
      this.renderList();
    } catch (error) {
      console.warn('[pet-studio]', error);
      list.removeAttribute('aria-busy');
      list.replaceChildren(
        h('li', { class: 'vps__empty' }, h('p', { text: 'We could not load the products.' }), h('button', { type: 'button', class: 'vps__btn vps__btn--ghost', text: 'Try again', onclick: () => this.loadProducts() }))
      );
    }
  }

  /* ------------------------------------------------------------- events */
  bind() {
    this.addEventListener('click', (e) => {
      const el = e.target.closest('[data-do]');
      if (!el || !this.contains(el)) return;
      const act = el.dataset.do;
      if (act === 'zoom-in') this.studio?.zoom(-0.12);
      else if (act === 'zoom-out') this.studio?.zoom(0.12);
      else if (act === 'turn-left') this.studio?.rotate(-0.28);
      else if (act === 'turn-right') this.studio?.rotate(0.28);
      else if (act === 'reset-view') this.studio?.resetView();
      else if (act === 'close-product') this.deselect();
      else if (act === 'quick-add') this.addToCart(el);
      else if (act === 'quick-open') this.showPanel('shop');
      else this.play(act);
    });
    this.querySelectorAll('[data-panel-tab]').forEach((b) => b.addEventListener('click', () => this.showPanel(b.dataset.panelTab)));
    this.querySelectorAll('[data-custom-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        this.querySelectorAll('[data-custom-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
        this.querySelectorAll('[data-custom-pane]').forEach((x) => (x.hidden = x.dataset.customPane !== b.dataset.customTab));
      })
    );
    const search = this.$('[data-search]');
    search.addEventListener('input', () => {
      this.filter.q = search.value;
      this.filter.limit = PAGE;
      this.renderList();
    });
    search.addEventListener('keydown', (e) => e.key === 'Enter' && e.preventDefault());
    const name = this.$('[data-name]');
    name.value = this.state.name;
    name.addEventListener('input', () => {
      this.state.name = name.value.trim() || this.dataset.petName || 'Buddy';
      this.save();
      this.updateNames();
    });
    this.$('[data-more]').addEventListener('click', () => {
      this.filter.limit += PAGE;
      this.renderList();
    });
    this.updateNames();
  }

  updateNames() {
    this.querySelectorAll('[data-pet-label]').forEach((el) => (el.textContent = this.state.name));
  }

  showPanel(name) {
    this.querySelectorAll('[data-panel-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.panelTab === name)));
    this.dataset.panel = name;
  }

  say(message) {
    this.$('[data-caption]').textContent = message;
  }

  /* built-in activities that need no product */
  play(act) {
    if (!this.studio) return;
    const name = this.state.name;
    const builtin = { play: ['ball', null, `${name} is playing fetch.`], feed: ['bowl', '#fb7f20', `${name} is having a snack.`], nap: ['roundBed', '#d8c3a5', `${name} is taking a nap.`] }[act];
    if (builtin) {
      const [kind, color, message] = builtin;
      this.clearSelection();
      this.studio.showProduct({ kind, color, ...this.catalog.KINDS[kind], variant: {} });
      this.say(message);
    } else if (act === 'love') {
      this.studio.action('love');
      this.say(`${name} loves that!`);
    } else if (act === 'walk' || act === 'trick') {
      this.clearSelection();
      this.studio.action(act);
      this.say(act === 'walk' ? `${name} is going for a stroll.` : `Look at ${name} go!`);
    }
  }

  /* --------------------------------------------------------- customiser */
  changePet(patch) {
    Object.assign(this.state, patch);
    this.save();
    this.renderCustomizer();
    if (!this.studio) return;
    if (this.selected) this.studio.clearProduct();
    this.studio.setPet(this.petConfig());
    if (this.selected) {
      this.shown = null;
      this.present();
      this.renderDetail();
    }
  }

  chips(host, items, current, onPick, extraClass = '') {
    host.replaceChildren(
      ...items.map(([value, label, style]) =>
        h('button', {
          type: 'button',
          class: `vps__chip ${extraClass}`,
          'aria-pressed': String(value === current),
          title: label,
          style,
          onclick: () => onPick(value),
        }, extraClass.includes('swatch') ? h('span', { class: 'visually-hidden', text: label }) : label)
      )
    );
  }

  renderCustomizer() {
    const s = this.state;
    this.chips(this.$('[data-species]'), [['dog', 'Dog'], ['cat', 'Cat']], s.species, (species) => species !== s.species && this.changePet({ species, color: null }));
    this.chips(this.$('[data-size]'), [['S', 'Small'], ['M', 'Medium'], ['L', 'Large']], s.size, (size) => this.changePet({ size }));
    if (!this.breeds) return;
    const breeds = this.breeds[s.species];
    if (!breeds[s.breed[s.species]]) s.breed[s.species] = Object.keys(breeds)[0];
    this.chips(this.$('[data-breed]'), Object.entries(breeds).map(([id, b]) => [id, b.name]), s.breed[s.species], (breed) => this.changePet({ breed: { ...s.breed, [s.species]: breed }, color: null }));
    const natural = breeds[s.breed[s.species]].color;
    this.chips(
      this.$('[data-fur]'),
      this.furColors.map(([label, hex]) => [hex, label, `--swatch:${hex || natural}`]),
      s.color,
      (color) => this.changePet({ color }),
      'vps__chip--swatch'
    );
    this.$('[data-accessories]').replaceChildren(
      ...ACCESSORIES.map(([id, label]) =>
        h('button', {
          type: 'button',
          class: 'vps__chip',
          'aria-pressed': String(Boolean(s.accessories[id])),
          text: label,
          onclick: () => {
            const next = { ...s.accessories, [id]: !s.accessories[id] };
            if (next[id]) [NECKWEAR, HEADWEAR].forEach((set) => set.includes(id) && set.forEach((o) => o !== id && (next[o] = false)));
            s.accessories = next;
            this.save();
            this.renderCustomizer();
            this.studio?.setAccessories(this.accessoryList());
          },
        })
      )
    );
    const colors = [[this.dataset.secondary, 'Orange'], [this.dataset.primary, 'Navy'], ['#d5453f', 'Red'], ['#ec8fa9', 'Pink'], ['#55a868', 'Green'], ['#5fb7d4', 'Sky']];
    this.chips(
      this.$('[data-accessory-color]'),
      colors.map(([hex, label]) => [hex, label, `--swatch:${hex}`]),
      s.accessoryColor,
      (accessoryColor) => {
        s.accessoryColor = accessoryColor;
        this.save();
        this.renderCustomizer();
        this.studio?.setAccessories(this.accessoryList());
      },
      'vps__chip--swatch'
    );
  }

  /* ------------------------------------------------------------ sidebar */
  renderFilters() {
    const found = new Map();
    this.products.forEach((p) => p.collections.forEach((c) => found.set(c.handle, c.title)));
    let handles = (this.dataset.categories || '').split(',').filter((x) => found.has(x));
    if (!handles.length) handles = [...found.keys()].filter((x) => x !== 'all' && x !== 'frontpage');
    this.chips(
      this.$('[data-filters]'),
      [['all', 'All'], ...handles.map((x) => [x, found.get(x)])],
      this.filter.category,
      (category) => {
        this.filter.category = category;
        this.filter.limit = PAGE;
        this.renderFilters();
        this.renderList();
      }
    );
  }

  matches() {
    const words = plainText(this.filter.q).split(/\s+/).filter(Boolean);
    return this.products.filter((p) => (this.filter.category === 'all' || p.collections.some((c) => c.handle === this.filter.category)) && words.every((w) => p.haystack.includes(w)));
  }

  renderList() {
    if (!this.products.length || !this.catalog) return;
    const found = this.matches();
    const list = this.$('[data-list]');
    this.$('[data-count]').textContent = `${found.length} ${found.length === 1 ? 'product' : 'products'}`;
    this.$('[data-more]').hidden = found.length <= this.filter.limit;
    if (!found.length) {
      list.replaceChildren(h('li', { class: 'vps__empty' }, h('p', { text: 'No products match your search.' })));
      return;
    }
    list.replaceChildren(
      ...found.slice(0, this.filter.limit).map((p) => {
        const info = this.catalog.classify(p);
        return h(
          'li',
          {},
          h(
            'button',
            { type: 'button', class: 'vps__card', 'data-id': p.id, 'aria-pressed': String(this.selected?.product.id === p.id), onclick: () => this.select(p) },
            h('span', { class: 'vps__card-media' }, p.image ? h('img', { src: p.image, alt: '', loading: 'lazy', width: 240, height: 240 }) : null, h('span', { class: 'vps__tag', text: MODE_LABEL[info.mode] || '3D' }), p.available ? null : h('span', { class: 'vps__soldout', text: 'Sold out' })),
            h('span', { class: 'vps__card-title', text: p.title }),
            h('span', { class: 'vps__card-price', text: p.price_varies ? `From ${p.price}` : p.price })
          )
        );
      })
    );
  }

  /* ---------------------------------------------------------- selection */
  select(product) {
    const variant = product.variants.find((v) => v.available) || product.variants[0];
    this.selected = { product, variant, quantity: 1 };
    this.shown = null;
    this.classList.add('has-product');
    this.showPanel('shop');
    this.present();
    this.renderDetail();
    this.renderQuick();
    this.querySelectorAll('.vps__card').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === String(product.id))));
    this.$('[data-back]')?.focus({ preventScroll: true });
    this.$('[data-shop]').scrollTop = 0;
    /* on phones the room sits above the list: bring it back into view */
    if (window.matchMedia('(max-width: 989px)').matches) {
      const stage = this.$('[data-stage]');
      const top = stage.getBoundingClientRect().top;
      if (top < -20 || top > window.innerHeight * 0.4) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  clearSelection() {
    this.selected = null;
    this.shown = null;
    this.classList.remove('has-product');
    this.$('[data-detail]').hidden = true;
    this.$('[data-browse]').hidden = false;
    this.$('[data-quick]').hidden = true;
    this.querySelectorAll('.vps__card').forEach((c) => c.setAttribute('aria-pressed', 'false'));
  }

  deselect() {
    const id = this.selected?.product.id;
    this.clearSelection();
    this.studio?.clearProduct();
    this.say(`${this.state.name} is ready for the next thing.`);
    this.querySelector(`.vps__card[data-id="${id}"]`)?.focus({ preventScroll: true });
  }

  representation() {
    const { product, variant } = this.selected;
    const info = this.catalog.classify(product);
    const problem = this.catalog.incompatibility(info, this.petConfig());
    const color = this.catalog.colorFrom(variant.title) || this.catalog.colorFrom(product.title.replace(/christmas.*$/i, ''));
    return { info, problem, color };
  }

  /* send the chosen product to the room (only when what you would see changes) */
  present() {
    if (!this.selected || !this.catalog || !this.studio) return;
    const { product, variant } = this.selected;
    const { info, problem, color } = this.representation();
    const styleWords = /donkey|goat|elephant|giraffe|deer|monkey|duck|goose/i.exec(variant.title);
    const key = [product.id, info.kind, color, styleWords?.[0], Boolean(problem)].join('|');
    const name = this.state.name;
    const label = shortName(product.title);
    this.say(problem ? `${label} is on display. ${problem.reason}` : `${name} ${info.verb} the ${label}${label.endsWith('…') ? '' : '.'}`);
    if (key === this.shown) return;
    this.shown = key;
    this.studio.showProduct({ ...info, color, incompatible: Boolean(problem), variant: { name: variant.title, title: product.title } });
  }

  pickOption(index, value) {
    const { product, variant } = this.selected;
    const wanted = [...variant.options];
    wanted[index] = value;
    const score = (v) => v.options.reduce((n, o, i) => n + (o === wanted[i] ? 1 : 0), 0) + (v.available ? 0.5 : 0);
    this.selected.variant = product.variants.filter((v) => v.options[index] === value).sort((a, b) => score(b) - score(a))[0] || variant;
    this.selected.quantity = 1;
    this.present();
    this.renderDetail(index, value);
    this.renderQuick();
  }

  renderQuick() {
    const { product, variant } = this.selected;
    const quick = this.$('[data-quick]');
    quick.hidden = false;
    quick.replaceChildren(
      product.image ? h('img', { src: variant.image || product.image, alt: '', width: 48, height: 48 }) : h('span'),
      h('button', { type: 'button', class: 'vps__quick-text', 'data-do': 'quick-open' }, h('strong', { text: shortName(product.title) }), h('span', { text: variant.price })),
      h('button', { type: 'button', class: 'vps__btn vps__quick-add', 'data-do': 'quick-add', disabled: !variant.available, text: variant.available ? 'Add' : 'Sold out' }),
      h('button', { type: 'button', class: 'vps__quick-close', 'data-do': 'close-product', 'aria-label': 'Put the product away', text: '×' })
    );
  }

  renderDetail(focusIndex, focusValue) {
    if (!this.selected || !this.catalog) return;
    const { product, variant } = this.selected;
    const { info, problem } = this.representation();
    const detail = this.$('[data-detail]');
    this.$('[data-browse]').hidden = true;
    detail.hidden = false;

    const main = h('img', { class: 'vps__photo', src: variant.image || product.images[0] || product.image || '', alt: product.title, width: 600, height: 600 });
    const thumbs = product.images.length > 1
      ? h('div', { class: 'vps__thumbs' }, product.images.map((src, i) => h('button', { type: 'button', class: 'vps__thumb', 'aria-label': `Show photo ${i + 1}`, onclick: () => (main.src = src) }, h('img', { src, alt: '', loading: 'lazy', width: 56, height: 56 }))))
      : null;

    const options = product.options.map((option, i) =>
      h(
        'fieldset',
        { class: 'vps__option' },
        h('legend', {}, `${option.name}: `, h('strong', { text: variant.options[i] })),
        h(
          'div',
          { class: 'vps__values' },
          option.values.map((value) => {
            const possible = product.variants.some((v) => v.options[i] === value && v.available && v.options.every((o, j) => j === i || o === variant.options[j]));
            return h('button', { type: 'button', class: `vps__chip${possible ? '' : ' is-unavailable'}`, 'aria-pressed': String(variant.options[i] === value), title: possible ? value : `${value} (not available with your other choices)`, 'data-option': i, 'data-value': value, text: value, onclick: () => this.pickOption(i, value) });
          })
        )
      )
    );

    const qty = h('output', { class: 'vps__qty-value', text: String(this.selected.quantity) });
    const step = (d) => {
      this.selected.quantity = Math.max(1, Math.min(99, this.selected.quantity + d));
      qty.textContent = String(this.selected.quantity);
    };

    detail.replaceChildren(
      h('button', { type: 'button', class: 'vps__back', 'data-back': true, 'data-do': 'close-product', text: '← All products' }),
      h('div', { class: 'vps__gallery' }, main, thumbs),
      h('h3', { class: 'vps__title', text: product.title }),
      h('p', { class: 'vps__price' }, h('span', { text: variant.price }), variant.compare ? h('s', { text: variant.compare }) : null, h('span', { class: `vps__stock${variant.available ? '' : ' is-out'}`, text: variant.available ? 'In stock' : 'Sold out' })),
      h(
        'div',
        { class: `vps__note${problem ? ' is-warning' : ''}` },
        h('strong', { text: problem ? 'Shown on a display stand' : info.note }),
        h('span', { text: problem ? problem.reason : 'A stylised 3D representation. Check the photos for the exact design, colour and size.' }),
        problem ? h('button', { type: 'button', class: 'vps__btn vps__btn--ghost', text: problem.label, onclick: () => this.changePet({ ...problem.fix, ...(problem.fix.species ? { color: null } : {}) }) }) : null
      ),
      ...options,
      h(
        'div',
        { class: 'vps__buy' },
        h('div', { class: 'vps__qty' }, h('button', { type: 'button', 'aria-label': 'Decrease quantity', text: '−', onclick: () => step(-1) }), qty, h('button', { type: 'button', 'aria-label': 'Increase quantity', text: '+', onclick: () => step(1) })),
        h('button', { type: 'button', class: 'vps__btn vps__add', 'data-add': true, disabled: !variant.available, text: variant.available ? 'Add to cart' : 'Sold out', onclick: (e) => this.addToCart(e.currentTarget) })
      ),
      h('p', { class: 'vps__message', 'data-message': true, role: 'status' }),
      h('a', { class: 'vps__link', href: `${product.url}?variant=${variant.id}`, text: 'View full product details' })
    );
    if (focusIndex !== undefined) [...detail.querySelectorAll(`[data-option="${focusIndex}"]`)].find((b) => b.dataset.value === focusValue)?.focus({ preventScroll: true });
  }

  /* --------------------------------------------------------------- cart */
  async addToCart(button) {
    if (!this.selected || button.getAttribute('aria-busy') === 'true') return;
    const { variant, quantity, product } = this.selected;
    const cart = document.querySelector('cart-drawer') || document.querySelector('cart-notification');
    const body = new FormData();
    body.append('id', variant.id);
    body.append('quantity', quantity);
    if (cart) {
      body.append('sections', cart.getSectionsToRender().map((s) => s.id));
      body.append('sections_url', window.location.pathname);
      cart.setActiveElement(button);
    }
    const label = button.textContent;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Adding…';
    const tell = (text, isError) => {
      const el = this.$('[data-message]');
      if (el) {
        el.textContent = text;
        el.classList.toggle('is-error', Boolean(isError));
      }
      this.say(text);
    };
    try {
      const res = await fetch(`${this.dataset.cartAdd}`, { method: 'POST', body, headers: { Accept: 'application/javascript', 'X-Requested-With': 'XMLHttpRequest' } });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message || 'That could not be added.');
      /* tell the theme, then let its own cart drawer show the result */
      if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') publish(PUB_SUB_EVENTS.cartUpdate, { source: 'pet-studio', productVariantId: variant.id, cartData: data });
      tell(`Added ${shortName(product.title)} to your cart.`);
      if (cart) {
        cart.classList.remove('is-empty');
        cart.renderContents(data);
      } else {
        this.$('[data-message]')?.append(' ', h('a', { href: this.dataset.cartUrl, text: 'View cart' }));
      }
    } catch (error) {
      tell(error.message || 'Something went wrong. Please try again.', true);
    } finally {
      button.removeAttribute('aria-busy');
      button.textContent = label;
    }
  }
}

if (!customElements.get('petovaa-pet-studio')) {
  customElements.define('petovaa-pet-studio', PetovaaPetStudio);
}
