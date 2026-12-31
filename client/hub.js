// Lumi's window. Hand-written; all numbers come from data.js and the server's answers.
import { VERSION, MAPS, MOBS, SPAWN, DROPS, JOBS, SRC, BOARDS, CARDS, SPRITES, SHOPS, REBIRTH, MVPS, AREA, STORY, EDEN } from './data.js';
import { monsterFrames, cardPicture } from './assets.js';
import { keepReadable, pixelTitle, elementBadge } from './look.js';

const PAGE = 40;
const SPAWNS = [['', 'Any amount', 0, 1e9], ['1', 'Lowest (under 20)', 0, 19], ['2', 'Low (20-39)', 20, 39], ['3', 'Medium (40-79)', 40, 79], ['4', 'High (80-149)', 80, 149], ['5', 'Very high (150+)', 150, 1e9]];
const TYPES = [['', 'All but cards'], ['0', 'Loot'], ['1', 'Healing'], ['2', 'Usable'], ['3', 'Equipment'], ['4', 'Card']];
const BOSS = ['', 'Boss', 'MVP'];
const GROUPS = ['First', 'Extended', 'Second', 'Transcendent', 'Third'];
const TABS = [['jobs', 'Job quests'], ['story', 'Story'], ['path', 'Gear path'], ['level', 'Leveling'], ['zeny', 'Zeny profits'], ['shops', 'NPC shops'], ['cards', 'Cards'], ['mobs', 'Mobs'], ['mvp', 'MVPs'], ['music', 'Music'], ['server', 'Server']];
const SLOTS = { Weapon: 'Weapon', Right_Hand: 'Weapon', Left_Hand: 'Shield', Armor: 'Armor', Garment: 'Garment', Shoes: 'Shoes', Head_Top: 'Headgear (top)', Head_Mid: 'Headgear (mid)', Head_Low: 'Headgear (low)', Right_Accessory: 'Accessory', Left_Accessory: 'Accessory', Both_Accessory: 'Accessory' };

const CSS = `
.lumi{display:flex;height:100%;font:13px system-ui,sans-serif;color:#1f3566;background:#f7fbff}
nav{width:150px;padding:10px 8px;background:linear-gradient(#5b8de8,#9cc3f5);display:flex;flex-direction:column;gap:6px}
nav .brand{font:bold 22px Georgia,serif;color:#fff;text-align:center;margin:2px 0 8px;text-shadow:0 1px 3px #23427f}
nav button{background:#eaf3ff;border:2px solid transparent;border-radius:10px;padding:9px;font:bold 13px system-ui;color:#1f3566;cursor:pointer;text-align:left}
nav button.on{background:#fff;border-color:#2f55b5}
nav small{margin-top:auto;color:#1f3566;text-align:center}
main{flex:1;display:flex;flex-direction:column;min-width:0}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;padding:10px;border-bottom:1px solid #cfdcf3;background:#fff}
.bar label{display:flex;flex-direction:column;font-size:11px;color:#5a6d99}
.bar label.check{flex-direction:row;gap:5px;align-items:center;font-size:12px;padding-bottom:5px}
input,select{font:12px system-ui;border:1px solid #b9ccee;border-radius:14px;padding:4px 9px;background:#fff;color:#1f3566}
input[type=number]{width:62px}
.body{flex:1;overflow:auto;padding:10px}
.info{color:#5a6d99;margin-bottom:8px}
h3{display:inline-block;background:#3a63c8;color:#fff;border-radius:4px;padding:3px 14px;margin:8px 0;font-size:14px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px}
.card{background:#fff;border:1px solid #cfdcf3;border-radius:12px;padding:9px 11px;display:flex;gap:10px;align-items:flex-start}
.card.mine{border:2px solid #f0b43c}
.card img{width:32px;height:32px;object-fit:contain}
.card .t{flex:1;min-width:0}.name{font-weight:700}.dim{color:#5a6d99;font-size:12px}.money{color:#1d8a46;font-size:12px}
.go{background:#3a63c8;color:#fff;border:0;border-radius:14px;padding:5px 12px;cursor:pointer;font:bold 12px system-ui}
.more{margin-top:10px}
.desc{white-space:pre-line;font-size:12px;margin-top:4px}
a{color:#2f55b5;cursor:pointer;text-decoration:underline}
.card{align-items:center}
.src{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:6px;padding-top:6px;border-top:1px solid rgba(128,128,128,.3)}
.src .what{flex:1;min-width:0}.src .pair{flex-direction:row}.src .go{padding:3px 10px}
.pair{display:flex;flex-direction:column;gap:5px;align-self:center}
.v-detail .pair{flex-direction:row}
.card>img,.card .pic{flex:none;display:flex;align-items:center;justify-content:center;object-fit:contain;margin:auto 0}
.card .pic{width:64px;height:64px}.card .pic canvas{max-width:100%;max-height:100%}
.card .t{text-align:left;align-self:center}.card>.go{align-self:center}
.v-large .cards{grid-template-columns:repeat(auto-fill,minmax(380px,1fr))}
.v-large .card{font-size:15px}.v-large .card>img{width:48px;height:48px}.v-large .card>img.art{width:112px;height:150px}.v-large .card .pic{width:120px;height:120px}
.v-small .cards{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:5px}
.v-small .card{padding:6px 8px;gap:6px;font-size:12px}.v-small .card>img{width:24px;height:24px}.v-small .card>img.art{width:38px;height:50px}.v-small .card .pic{width:36px;height:36px}
.v-detail .cards{grid-template-columns:1fr;gap:3px}
.v-detail .card{padding:5px 10px;border-radius:6px}.v-detail .card img,.v-detail .card .pic{display:none}
.v-detail .card .t{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:center}
.frame.lumi-mine{background:var(--fw-wb-161b1f,#1b1e24);border-color:var(--fw-wl-32373f,#3a3f4b)}
.frame.lumi-mine .title{background:var(--fw-wb-161b1f,#15171c);border-color:var(--fw-wl-32373f,#32373f);color:var(--fw-wt-f0c85e,#f0c85e)}
.frame.lumi-mine .close{background:transparent;border-color:var(--fw-wl-32373f,#4a5060);color:var(--fw-wt-e6e8ec,#e6e8ec)}
.frame.lumi-mine .body{background:var(--fw-wb-161b1f,#1b1e24)}
.frame .body{padding:0}
.lumi{font-size:14px;line-height:1.45}
.card .t>*{margin-bottom:2px}.name{font-size:1.07em}.dim,.money{font-size:.92em}
.traits,.places{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.places{margin-top:6px;padding-top:6px;border-top:1px dashed rgba(128,128,128,.45)}
.chip{border:1px solid rgba(128,128,128,.55);border-radius:10px;padding:0 8px;font-size:.88em}
.element{border-radius:4px;padding:0 8px;font-weight:700;font-size:.88em}
nav .brand{display:flex;justify-content:center;margin:6px 0 12px}
.lumi.fixed .card,.lumi.fixed .bar,.lumi.fixed input,.lumi.fixed select{color:var(--fix-text)}
.lumi.fixed .name{color:var(--fix-name)}.lumi.fixed .money{color:var(--fix-money)}
.lumi.fixed .dim,.lumi.fixed .info,.lumi.fixed .bar label{color:var(--fix-dim)}
.lumi.fixed a{color:var(--fix-link)}.lumi.fixed .go{color:var(--fix-button)}
.lumi.mine.fixed nav button{color:var(--fix-text)}.lumi.mine.fixed nav .brand,.lumi.mine.fixed nav small{color:var(--fix-name)}
.card img.art{width:75px;height:100px}
nav select{margin-top:auto}
nav button.theme{font-size:11px;text-align:center;padding:5px}
nav small{margin-top:4px}
.lumi.mine{color:var(--fw-wt-e6e8ec,#e6e8ec);background:var(--fw-wb-161b1f,#1b1e24)}
.mine nav{background:var(--fw-wb-161b1f,#15171c);border-right:1px solid var(--fw-wl-32373f,#32373f)}
.mine nav .brand,.mine nav small{color:var(--fw-wt-f0c85e,#f0c85e);text-shadow:none}
.mine nav button,.mine .card,.mine .bar,.mine input,.mine select{background:var(--fw-wb-161b1f,#23262e);color:var(--fw-wt-e6e8ec,#e6e8ec);border-color:var(--fw-wl-32373f,#3a3f4b)}
.mine nav button.on,.mine .card.mine{border-color:var(--fw-wl-dfbb50,#dfbb50)}
.mine .dim,.mine .info,.mine .bar label{color:var(--fw-wt-a7acb8,#a7acb8)}
.mine .money{color:#6fd67f}.mine a,.mine .name{color:var(--fw-wt-f0c85e,#f0c85e)}
.mine h3,.mine .go{background:var(--fw-wl-c9a749,#c9a749);color:#1b1e24}
`;

// the server names classes as other regions do; show the iRO names
const IRO_NAMES = { Magician: 'Mage', Professor: 'Scholar', Whitesmith: 'Mastersmith', Creator: 'Biochemist', Clown: 'Minstrel', Minstrel: 'Maestro', Genetic: 'Geneticist', 'Star Gladiator': 'TaeKwon Master', Rebellion: 'Rebel' };
const iroName = name => name.replace(/Magician|Professor|Whitesmith|Creator|Clown|Minstrel|Genetic\b|Star Gladiator|Rebellion/g, found => IRO_NAMES[found]);

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

const recall = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem('lumi.' + key)) ?? fallback; } catch (error) { return fallback; }
};
const remember = (key, value) => {
    try { localStorage.setItem('lumi.' + key, JSON.stringify(value)); } catch (error) {}
};

export function createHub(api, toast, route, hotkey, music) {
    const size = recall('size', { width: 860, height: 560 });
    const win = api.ui.window({ id: 'lumi-hub', title: 'Lumi', width: Math.max(520, Math.min(size.width, innerWidth)), height: Math.max(360, Math.min(size.height, innerHeight)), resizable: true });
    win.body.innerHTML = `<style>${CSS}</style><div class="lumi"><nav><div class="brand">${pixelTitle(30)}</div></nav><main><div class="bar"></div><div class="body"></div></main></div>`;
    const nav = win.body.querySelector('nav');
    const bar = win.body.querySelector('.bar');
    const body = win.body.querySelector('.body');
    let me = null;
    let view = 'medium';
    let tab = recall('tab', 'zeny');
    let limit = PAGE;
    let job = null;
    let field = {};
    const saved = recall('filters', {});
    const frame = win.body.getRootNode().querySelector?.('.frame');
    if (frame && typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => {
            if (win.isOpen() && frame.offsetWidth) remember('size', { width: frame.offsetWidth, height: frame.offsetHeight });
        });
        observer.observe(frame);
        api.cleanup(() => observer.disconnect());
    }
    const buttons = {};
    for (const [key, label] of TABS) {
        buttons[key] = el('button', '', label);
        buttons[key].addEventListener('click', () => show(key));
        nav.appendChild(buttons[key]);
    }
    const root = win.body.querySelector('.lumi');
    const themeButton = el('button', 'theme');
    let mine = false;
    try { mine = localStorage.getItem('lumi.theme') === 'mine'; } catch (error) {}
    const colours = keepReadable(root);
    const watcher = setInterval(() => { if (win.isOpen()) colours.watch(); }, 1000);
    api.cleanup(() => clearInterval(watcher));
    const paint = () => {
        root.classList.toggle('mine', mine);
        // the frame and title bar belong to the client; this window's shadow root lets us restyle them
        win.body.getRootNode().querySelector?.('.frame')?.classList.toggle('lumi-mine', mine);
        themeButton.textContent = mine ? 'Colours: my UI' : 'Colours: Lumi blue';
        colours.apply();
    };
    themeButton.addEventListener('click', () => {
        mine = !mine;
        paint();
        try { localStorage.setItem('lumi.theme', mine ? 'mine' : 'lumi'); } catch (error) {}
    });
    paint();
    const viewSelect = document.createElement('select');
    for (const [value, label] of [['large', 'Large view'], ['medium', 'Medium view'], ['small', 'Small view'], ['detail', 'Detailed list']]) viewSelect.add(new Option(label, value));
    try { view = localStorage.getItem('lumi.view') || view; } catch (error) {}
    viewSelect.value = view;
    root.classList.add('v-' + view);
    viewSelect.addEventListener('change', () => {
        root.classList.replace('v-' + view, 'v-' + viewSelect.value);
        view = viewSelect.value;
        try { localStorage.setItem('lumi.view', view); } catch (error) {}
        render();
    });
    const reload = el('button', 'theme', 'Refresh');
    reload.addEventListener('click', () => update().then(ok => { if (!ok) toast('The server did not answer. Close any NPC window and try again.', false); }));
    nav.append(viewSelect, reload, themeButton, el('small', '', 'v' + VERSION));

    // ---- shared pieces
    const names = new Map();
    const item = (id, image, label, extra) => {
        if (!names.has(id)) {
            names.set(id, Promise.all([api.items.get(id), api.items.icon(id)]).catch(error => {
                console.warn('Guide Companion: no item data for', id, error);
                return [null, null];
            }));
        }
        names.get(id).then(([data, url]) => {
            if (label && data?.name) label.textContent = data.name;
            if (image && url) image.src = url;
            extra?.(data);
        });
    };
    const itemName = id => {
        const span = el('span', '', 'Item ' + id);
        item(id, null, span);
        return span;
    };
    // chain: the other places of the same quest, whose trackers this one replaces
    const track = async (base, chain = []) => {
        if (base < 0) return toast('No route is known for that place.', false);
        try {
            const others = [...new Set(chain)].filter(p => p >= 0 && p !== base);
            const answer = String(await api.server.request('lumitrack', others.length ? `${base} ${others.join(',')}` : String(base)));
            if (answer === 'added') toast('Added to your quests.');
            else if (answer === 'renewed') toast('It was already in your quests. Added again so it shows.');
            else return toast('The server did not add the quest.', false);
            route.guide(base);
        } catch (error) {
            console.warn('Guide Companion: could not track', base, error);
            toast('Close any NPC window and try again.', false);
        }
    };
    const go = base => {
        const button = el('button', 'go', 'Track');
        if (base < 0) button.disabled = true;
        button.addEventListener('click', () => track(base));
        if (base < 0 || !recall('warp', true)) return button;
        const jump = el('button', 'go', 'Warp');
        jump.addEventListener('click', () => route.warp(base));
        const both = el('div', 'pair');
        both.append(button, jump);
        return both;
    };
    const card = (icon, lines, base, className = '') => {
        const node = el('div', 'card ' + className);
        let image = null;
        if (icon) { image = el('img'); image.alt = ''; node.appendChild(image); }
        const text = el('div', 't');
        for (const [cls, value] of lines) text.appendChild(typeof value === 'string' ? el('div', cls, value) : value);
        node.appendChild(text);
        if (base !== undefined) node.appendChild(go(base));
        if (icon) item(icon, image, null);
        return node;
    };
    // puts a client picture in front of a card's text once it has loaded
    const picture = (node, className, load) => {
        const image = el('img', className);
        image.alt = '';
        image.hidden = true;
        node.insertBefore(image, node.querySelector('.t'));
        load().then(url => { if (url) { image.src = url; image.hidden = false; } });
        return node;
    };
    // an idle-animated sprite; all of them share one timer
    const animated = new Set();
    const tick = now => {
        for (const a of animated) {
            if (!a.canvas.isConnected) { animated.delete(a); continue; }
            if (a.node.dataset.offscreen) continue;
            const frame = a.frames[Math.floor(now / a.delay) % a.frames.length];
            if (frame === a.shown) continue;
            a.shown = frame;
            const context = a.canvas.getContext('2d');
            context.clearRect(0, 0, a.canvas.width, a.canvas.height);
            context.drawImage(frame, 0, 0);
        }
    };
    const timer = setInterval(() => tick(Date.now()), 80);
    api.cleanup(() => clearInterval(timer));
    const monster = (node, mob) => {
        if (!SPRITES[mob]) return node;
        const box = el('div', 'pic mob');
        node.insertBefore(box, node.querySelector('.t'));
        // only load once the card scrolls into view
        const load = () => monsterFrames(SPRITES[mob]).then(art => {
            if (!art?.frames.length) return;
            const canvas = el('canvas');
            canvas.width = art.frames[0].width;
            canvas.height = art.frames[0].height;
            box.appendChild(canvas);
            canvas.getContext('2d').drawImage(art.frames[0], 0, 0);
            animated.add({ canvas, node: box, ...art });
            // stop redrawing sprites scrolled out of sight
            if (typeof IntersectionObserver !== 'undefined') {
                new IntersectionObserver(entries => { box.dataset.offscreen = entries[0].isIntersecting ? '' : '1'; }).observe(box);
            }
        });
        if (view === 'detail') return node;
        if (typeof IntersectionObserver === 'undefined') load();
        else {
            const seen = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { seen.disconnect(); load(); } });
            seen.observe(box);
        }
        return node;
    };
    const grid = nodes => { const g = el('div', 'cards'); g.append(...nodes); return g; };
    const paged = (rows, draw) => {
        body.appendChild(grid(rows.slice(0, limit).map(draw)));
        if (rows.length > limit) {
            const more = el('button', 'go more', 'Show more');
            more.addEventListener('click', () => { limit += PAGE; render(); });
            body.appendChild(more);
        }
    };

    // ---- filters
    const control = (key, label, node, initial) => {
        const wrap = el('label', node.type === 'checkbox' ? 'check' : '');
        if (node.type === 'checkbox') { wrap.append(node, label); node.checked = !!(saved[tab + key] ?? initial); }
        else { wrap.append(label, node); node.value = saved[tab + key] ?? initial ?? node.value; }
        node.addEventListener(node.tagName === 'INPUT' && node.type !== 'checkbox' ? 'input' : 'change', () => {
            saved[tab + key] = node.type === 'checkbox' ? node.checked : node.value;
            remember('filters', saved);
            limit = PAGE; render();
        });
        bar.appendChild(wrap);
        field[key] = node;
    };
    const input = type => Object.assign(el('input'), { type });
    const select = options => { const s = el('select'); for (const [v, l] of options) s.add(new Option(l, v)); return s; };
    const mapSelect = () => select([['', 'All maps'], ...Object.keys(MAPS).sort().map(m => [m, m])]);
    const num = (key, fallback) => (field[key].value === '' ? fallback : Number(field[key].value));
    // a town includes its indoor maps
    const areaOf = m => AREA[m] || m;
    const mapOk = m => (field.here.checked ? areaOf(m) === areaOf(me.map) : !field.map.value || m === field.map.value || areaOf(m) === field.map.value);
    const spawnOk = n => { const s = SPAWNS.find(x => x[0] === field.spawn.value) || SPAWNS[0]; return n >= s[2] && n <= s[3]; };
    const place = () => {
        control('map', 'Map', mapSelect(), '');
        control('spawn', 'Spawn amount', select(SPAWNS.map(s => [s[0], s[1]])), '');
        control('here', 'Only my current area', input('checkbox'), false);
    };
    const order = list => {
        control('sort', 'Sort by', select(list), list[0][0]);
        control('dir', 'Order', select([['desc', 'Highest first'], ['asc', 'Lowest first']]), 'desc');
    };
    const sorted = rows => { const sign = field.dir.value === 'asc' ? 1 : -1; const k = field.sort.value; return rows.sort((a, b) => sign * (a[k] - b[k])); };
    const rateOf = (base, type) => Math.min(10000, Math.floor(base * me.rates[type] / 100));

    // How strong a map is: the average level of what lives there, ignoring bosses.
    const strength = new Map();
    {
        const sum = new Map();
        for (const [mob, map, spawns] of SPAWN) {
            const [, level, , , , boss] = MOBS[mob];
            if (boss) continue;
            const [total, count] = sum.get(map) || [0, 0];
            sum.set(map, [total + level * spawns, count + spawns]);
        }
        for (const [map, [total, count]] of sum) strength.set(map, Math.round(total / count));
    }
    // Up to three sources of one item: the most profitable, the easiest safe one, and a good alternative.
    function choose(list) {
        for (const r of list) { r.area = strength.get(r.map) || r.level; r.risky = r.area > r.level + 15; r.tag = ''; }
        const ranked = [...list].sort((a, b) => b.score - a.score);
        const picks = [ranked[0]];
        ranked[0].tag = 'Best';
        // an easy monster in a strong area counts only when nothing calmer offers a fair return
        const fair = ranked.filter(r => r.score >= ranked[0].score * 0.1);
        const calm = fair.filter(r => !r.risky);
        const easiest = [...(calm.length ? calm : fair)].sort((a, b) => a.level - b.level || b.score - a.score)[0];
        if (easiest && easiest.level < ranked[0].level) { easiest.tag = 'Easiest'; picks.push(easiest); }
        // a handful of spawns is no place to farm, so those come only when nothing else is left
        for (const r of [...fair.filter(x => x.spawns >= 10), ...fair]) { // never pad with a poor source
            if (picks.length >= 3) break;
            if (!picks.includes(r) && !picks.some(p => p.mobName === r.mobName)) picks.push(r);
        }
        return picks;
    }

    // ---- tabs: each sets up its filters once, then draws
    const views = {
        zeny: {
            filters() {
                control('text', 'Item or monster', input('text'), '');
                control('price', 'Sells for at least', input('number'), '');
                control('rate', 'Drop % at least', input('number'), '');
                control('low', 'Monster Lv from', input('number'), '');
                control('high', 'to', input('number'), me.level);
                control('type', 'Item type', select(TYPES), '');
                place(); order([['score', 'Best profit'], ['price', 'Sell price'], ['rate', 'Drop rate'], ['level', 'Monster level'], ['spawns', 'Spawn amount']]);
            },
            draw() {
                const text = field.text.value.trim().toLowerCase();
                const rows = [];
                for (const [mob, map, spawns] of SPAWN) {
                    const [mobName, level, , , , boss, kill] = MOBS[mob];
                    if (boss || level < num('low', 0) || level > num('high', 999) || !spawnOk(spawns) || !mapOk(map)) continue;
                    for (const [id, base, npc, type] of DROPS[mob]) {
                        if (field.type.value === '' ? type === 4 : type !== Number(field.type.value)) continue;
                        const price = Math.floor(npc * (100 + me.overcharge) / 100);
                        const rate = rateOf(base, type);
                        if (price <= 0 || price < num('price', 0) || rate < num('rate', 0) * 100 || !rate) continue;
                        rows.push({ id, mob, mobName, level, map, spawns, price, rate, score: price * rate * Math.min(spawns, 150) / kill });
                    }
                }
                body.appendChild(el('div', 'info', `${rows.length} drops. NPC sale value${me.overcharge ? ' with Overcharge' : ''}, at this server's rates.`));
                // item names arrive one by one, so the name filter looks only at monsters unless names are known
                const match = text ? rows.filter(r => r.mobName.toLowerCase().includes(text) || (known.get(r.id) || '').includes(text)) : rows;
                // one card per item: the sources worth choosing between, not every copy of the same drop
                const groups = new Map();
                for (const r of match) {
                    if (!groups.has(r.id)) groups.set(r.id, []);
                    groups.get(r.id).push(r);
                }
                const cards = [...groups.values()].map(list => {
                    const picks = choose(list);
                    const best = picks[0];
                    return { id: best.id, list, picks, price: best.price, rate: best.rate, level: best.level, spawns: best.spawns, score: best.score };
                });
                body.firstChild.textContent = `${cards.length} items. NPC sale value${me.overcharge ? ' with Overcharge' : ''}, at this server's rates. Each shows its best sources.`;
                paged(sorted(cards), g => {
                    const title = el('div', 'name', 'Item ' + g.id);
                    const node = card(g.id, [['', title], ['money', `1 = ${g.price}z · 10 = ${g.price * 10}z · 100 = ${g.price * 100}z`]]);
                    const holder = node.querySelector('.t');
                    const line = r => {
                        const row = el('div', 'src');
                        const text = el('div', 'what');
                        text.append(el('div', '', `${r.tag ? r.tag + ': ' : ''}${r.mobName} Lv${r.level} · ${(r.rate / 100).toFixed(2)}%`),
                            el('div', 'dim', `${r.map} · ${r.spawns} spawns${r.risky ? ` · strong area (about Lv${r.area})` : ''}`));
                        row.append(text, go(MAPS[r.map]));
                        return row;
                    };
                    g.picks.forEach(r => holder.appendChild(line(r)));
                    const rest = g.list.filter(r => !g.picks.includes(r)).sort((x, y) => y.score - x.score);
                    if (rest.length) {
                        const more = el('a', '', `${rest.length} other places`);
                        more.addEventListener('click', () => { more.remove(); rest.slice(0, 12).forEach(r => holder.appendChild(line(r))); });
                        holder.appendChild(more);
                    }
                    item(g.id, null, title);
                    return node;
                });
            },
        },
        level: {
            filters() {
                control('text', 'Monster', input('text'), '');
                control('low', 'Monster Lv from', input('number'), Math.max(1, me.level - 10));
                control('high', 'to', input('number'), me.level + 5);
                place(); order([['exp', 'Base EXP per kill'], ['job', 'Job EXP per kill'], ['level', 'Monster level'], ['spawns', 'Spawn amount']]);
            },
            draw() {
                const boards = BOARDS.filter(b => me.level >= b[1] && me.level <= b[2] && (b[5] || me.boards.includes(b[6])));
                if (boards.length) {
                    body.appendChild(el('h3', '', 'Hunting boards for your level'));
                    body.appendChild(grid(boards.map(([town, lo, hi, base, mobs, eden]) => card(null,
                        [['name', `${town} ${lo}-${hi}`], ['dim', eden ? 'Eden Group mission board' : mobs.map(m => MOBS[m]?.[0]).filter(Boolean).join(', ')],
                            ['dim', eden ? '' : 'Town bounty board on your server']], base))));
                }
                const text = field.text.value.trim().toLowerCase();
                const rows = [];
                for (const [mob, map, spawns] of SPAWN) {
                    const [name, level, hp, exp, jobExp, boss] = MOBS[mob];
                    if (boss || level < num('low', 0) || level > num('high', 999) || !spawnOk(spawns) || !mapOk(map) || !name.toLowerCase().includes(text)) continue;
                    rows.push({ mob, name, level, hp, map, spawns, exp: Math.floor(exp * me.exp / 100), job: Math.floor(jobExp * me.jexp / 100) });
                }
                body.appendChild(el('h3', '', 'Monsters'));
                body.appendChild(el('div', 'info', `${rows.length} spawns. EXP at this server's rates, before level adjustments.`));
                paged(sorted(rows), r => monster(card(null, [['name', `${r.name} Lv${r.level}`], ['money', `Base ${r.exp} · Job ${r.job}`], ['dim', `HP ${r.hp}`], ['dim', `${r.map} · ${r.spawns} spawns`]], MAPS[r.map]), r.mob));
            },
        },
        jobs: {
            filters() { control('text', 'Find a job', input('text'), ''); },
            draw() {
                if (job) return drawJob(job);
                const text = field.text.value.trim().toLowerCase();
                const tile = key => {
                    const j = JOBS[key];
                    const node = card(null, [['name', j.name], ['dim', j.req]], undefined, me.mine.includes(key) ? 'mine' : '');
                    const open = el('button', 'go', 'Open');
                    open.addEventListener('click', () => { job = key; render(); });
                    node.appendChild(open);
                    return node;
                };
                const keys = Object.keys(JOBS).filter(k => JOBS[k].name.toLowerCase().includes(text));
                const mine = keys.filter(k => me.mine.includes(k) && !me.active[k]);
                body.appendChild(el('div', 'info', `You are a ${me.className}, Base ${me.level} / Job ${me.jobLevel}, ${me.skillPoint} unused skill points.`));
                if (!text) drawRebirth();
                const doing = keys.filter(k => me.active[k] && me.mine.includes(k));
                if (doing.length) { body.appendChild(el('h3', '', 'Quests in progress')); body.appendChild(grid(doing.map(tile))); }
                if (mine.length) { body.appendChild(el('h3', '', 'Your next jobs')); body.appendChild(grid(mine.map(tile))); }
                for (const group of GROUPS) {
                    const rest = keys.filter(k => JOBS[k].group === group && !me.mine.includes(k));
                    if (rest.length) { body.appendChild(el('h3', '', group === 'Transcendent' ? 'Transcendent jobs (after rebirth)' : group + ' jobs')); body.appendChild(grid(rest.map(tile))); }
                }
            },
        },
        cards: {
            filters() {
                control('text', 'Name or effect (e.g. MaxHP, fire)', input('text'), '');
                control('slot', 'Goes on', select([['', 'Anything'], ...[...new Set(CARDS.flatMap(c => c[1].map(s => SLOTS[s] || s)))].map(s => [s, s])]), '');
                control('boss', 'Dropped by', select([['', 'Any monster'], ['0', 'Normal monsters'], ['1', 'Bosses'], ['2', 'MVPs']]), '');
                place();
            },
            draw() {
                const sources = new Map();
                for (const [mob, map, spawns] of SPAWN) {
                    const [mobName, level, , , , boss] = MOBS[mob];
                    if ((field.boss.value !== '' && boss !== Number(field.boss.value)) || !spawnOk(spawns) || !mapOk(map)) continue;
                    for (const [id, base, , type] of DROPS[mob]) {
                        if (type !== 4) continue;
                        if (!sources.has(id)) sources.set(id, []);
                        sources.get(id).push({ mob, mobName, level, boss, map, spawns, rate: rateOf(base, 4) });
                    }
                }
                const text = field.text.value.trim().toLowerCase();
                const rows = CARDS.filter(([id, slots]) => sources.has(id) && (!field.slot.value || slots.some(s => (SLOTS[s] || s) === field.slot.value))
                    && (!text || (known.get(id) || '').includes(text) || (about.get(id) || '').includes(text)));
                body.appendChild(el('div', 'info', `${rows.length} cards you can find with these filters.`));
                paged(rows, ([id, slots]) => {
                    const title = el('div', 'name', 'Card ' + id);
                    const desc = el('div', 'desc');
                    const from = sources.get(id).sort((a, b) => b.spawns - a.spawns).slice(0, 2);
                    const node = card(id, [['', title], ['dim', [...new Set(slots.map(s => SLOTS[s] || s))].join(' / ')], ['', desc],
                        ...from.map(f => ['dim', `${f.mobName} Lv${f.level}${f.boss ? ' (' + BOSS[f.boss] + ')' : ''} · ${(f.rate / 100).toFixed(2)}% · ${f.map}, ${f.spawns} spawns`])], MAPS[from[0].map]);
                    item(id, null, title, data => { desc.textContent = plain(data?.description); });
                    // the card art replaces the small icon when the client has it
                    const icon = node.querySelector('img:not(.mob)');
                    cardPicture(id).then(url => { if (url && icon) { icon.className = 'art'; icon.src = url; } });
                    return node;
                });
            },
        },
        shops: {
            filters() {
                control('text', 'Item sold', input('text'), '');
                control('type', 'Type', select([['', 'Anything'], ...TYPES.slice(1)]), '');
                control('price', 'Costs at most', input('number'), '');
                control('map', 'Town or map', select([['', 'Everywhere'], ...[...new Set(SHOPS.flatMap(s => [s[1], areaOf(s[1])]))].sort().map(m => [m, m])]), '');
                control('here', 'Only my current area', input('checkbox'), false);
            },
            draw() {
                const text = field.text.value.trim().toLowerCase();
                const rows = [];
                for (const [name, map, x, y, base, goods] of SHOPS) {
                    if (!mapOk(map)) continue;
                    const list = goods.map(([id, price, type]) => ({ id, type, price: Math.floor(price * (100 - me.discount) / 100) }))
                        .filter(g => (field.type.value === '' || g.type === Number(field.type.value)) && g.price <= num('price', Infinity)
                            && (!text || (known.get(g.id) || '').includes(text)));
                    if (list.length) rows.push({ name, map, x, y, base, list });
                }
                body.appendChild(el('div', 'info', `${rows.length} shops. Prices ${me.discount ? 'with your Discount skill' : 'before any Discount skill'}.`
                    + (text && !learned ? ' Item names are still loading.' : '')));
                paged(rows, s => {
                    const node = card(null, [['name', s.name], ['dim', `${s.map} ${s.x},${s.y}${areaOf(s.map) !== s.map ? ` · indoors, ${areaOf(s.map)}` : ''}`]], s.base);
                    const holder = node.querySelector('.t');
                    const add = g => {
                        const line = el('div', 'desc');
                        const icon = el('img');
                        icon.alt = '';
                        icon.style.cssText = 'width:18px;height:18px;vertical-align:middle;margin-right:4px';
                        const label = el('span', '', 'Item ' + g.id);
                        line.append(icon, label, ` - ${g.price}z`);
                        item(g.id, icon, label);
                        holder.appendChild(line);
                    };
                    s.list.slice(0, 8).forEach(add);
                    if (s.list.length > 8) {
                        const more = el('a', '', `Show ${s.list.length - 8} more`);
                        more.addEventListener('click', () => { more.remove(); s.list.slice(8).forEach(add); });
                        holder.appendChild(more);
                    }
                    return node;
                });
            },
        },
        mobs: mobView(false),
        mvp: mobView(true),
        story: {
            filters() {
                control('open', 'Hide finished questlines', input('checkbox'), false);
                const again = el('button', 'go', 'Check progress');
                again.addEventListener('click', () => loadStory().then(render));
                bar.appendChild(again);
                loadStory().then(() => { if (tab === 'story') render(); });
            },
            draw() {
                if (!story) { body.appendChild(el('div', 'info', 'Checking your progress...')); return; }
                body.appendChild(el('div', 'info', 'The New World arc, in order. Progress belongs to this character. Steps are read from the quest scripts.'));
                const done = i => story.values[i] >= STORY[i].done || story.start >= 100 && i === 0;
                let last = '';
                let cards = null;
                STORY.forEach((q, i) => {
                    if (field.open.checked && done(i)) return;
                    if (q.ep !== last) { last = q.ep; body.appendChild(el('h3', '', 'Episode ' + q.ep)); cards = el('div', 'cards'); body.appendChild(cards); }
                    const value = story.values[i];
                    const needLevel = q.level && me.level < q.level;
                    const needQuest = q.needs !== null && !done(q.needs) && value === 0 && !(q.var === 'ep13_2_rhea' && (story.values[q.needs] > 2 || story.start === 100));
                    const state = done(i) ? 'Finished' : value > 0 ? `In progress (stage ${value})`
                        : needLevel ? `Needs Base ${q.level}` : needQuest ? `Finish "${STORY[q.needs].title}" first` : 'Ready to start';
                    // the script may skip numbers: use the closest step at or below the current one
                    const known = Object.keys(q.steps).map(Number).filter(n => n <= value).sort((a, b) => b - a)[0];
                    const step = done(i) || known === undefined ? null : q.steps[known].find(s => s[2] >= 0) || q.steps[known][0];
                    const lines = [['name', q.title], [done(i) || (!needLevel && !needQuest) ? 'money' : 'dim', state]];
                    if (q.level) lines.push(['dim', 'Base ' + q.level + ' or higher']);
                    if (q.note) lines.push(['dim', q.note]);
                    if (step) lines.push(['', `${value > 0 ? 'Next' : 'Start'}: ${step[0]}`], ['dim', step[1]]);
                    const node = card(null, lines, undefined, value > 0 && !done(i) ? 'mine' : '');
                    if (step && !needLevel && !needQuest) {
                        const follow = el('button', 'go', value > 0 ? 'Track my step' : 'Start tracker');
                        follow.disabled = step[2] < 0;
                        follow.addEventListener('click', () => track(step[2], Object.values(q.steps).flatMap(l => l.map(s => s[2]))));
                        node.appendChild(follow);
                    }
                    cards.appendChild(node);
                });
            },
        },
        music: {
            filters() {
                control('text', 'Track number or map', input('text'), '');
                const restore = el('button', 'go', "Area's own music");
                restore.addEventListener('click', () => music.restore().then(render));
                const forget = el('button', 'go', 'Forget all choices');
                forget.addEventListener('click', () => { music.forgetAll(); music.restore().then(render); });
                bar.append(restore, forget);
                if (!tracks) {
                    music.tracks().then(list => { tracks = list; if (tab === 'music') render(); })
                        .catch(error => {
                            console.warn('Guide Companion: no music list', error);
                            if (tab === 'music') body.textContent = 'The client music list could not be read.';
                        });
                }
            },
            draw() {
                if (!tracks) { body.appendChild(el('div', 'info', 'Reading your music list...')); return; }
                music.setMap(me.map);
                const all = music.everywhere(), here = music.here();
                body.appendChild(el('div', 'info', here ? `This area (${me.map}) plays track ${here}.` : all ? `Track ${all} plays in every area.` : 'Each area plays its own music.'));
                const text = field.text.value.trim().toLowerCase();
                paged(tracks.filter(([track, maps]) => track.toLowerCase().includes(text) || maps.some(m => m.includes(text))), ([track, maps]) => {
                    const node = card(null, [['name', `Track ${track}`], ['dim', maps.slice(0, 5).join(', ') + (maps.length > 5 ? `, +${maps.length - 5} more` : '')]],
                        undefined, track === (here || all) ? 'mine' : '');
                    const buttons = el('div', 'pair');
                    const everywhere = el('button', 'go', 'Play');
                    everywhere.addEventListener('click', () => music.playEverywhere(track).then(render));
                    const only = el('button', 'go', 'Only here');
                    only.addEventListener('click', () => music.playHere(track).then(render));
                    buttons.append(everywhere, only);
                    node.appendChild(buttons);
                    return node;
                });
            },
        },
        path: {
            filters() {
                const again = el('button', 'go', 'Check progress');
                again.addEventListener('click', () => loadEden().then(render));
                bar.appendChild(again);
                loadEden().then(() => { if (tab === 'path') render(); });
            },
            draw() {
                if (!eden) { body.appendChild(el('div', 'info', 'Checking your progress...')); return; }
                const { member, value, ur, thorn, worn, have } = eden;
                const chain = [EDEN.join, EDEN.boya, EDEN.michael, ...Object.values(EDEN.steps).flat()].map(s => s[2]);
                const follow = (spot, label) => {
                    const button = el('button', 'go', label);
                    button.disabled = spot[2] < 0;
                    button.addEventListener('click', () => track(spot[2], chain));
                    return button;
                };
                const gear = (id) => {
                    const line = el('div', 'desc');
                    const icon = el('img');
                    icon.alt = '';
                    icon.style.cssText = 'width:20px;height:20px;vertical-align:middle;margin-right:5px';
                    const label = el('span', '', 'Item ' + id);
                    line.append(icon, label, el('span', worn.includes(id) ? 'money' : 'dim', worn.includes(id) ? ' - wearing' : have.get(id) ? ' - in your bag' : ''));
                    item(id, icon, label);
                    return line;
                };
                body.appendChild(el('div', 'info', 'Free equipment from the Eden Group, in order. Progress belongs to this character.'));
                if (!member) {
                    const node = card(null, [['name', 'Join the Eden Group'], ['dim', `${EDEN.join[0]} - ${EDEN.join[1]}`]], undefined, 'mine');
                    node.appendChild(follow(EDEN.join, 'Track'));
                    body.appendChild(grid([node]));
                }
                let next = true;
                body.appendChild(grid(EDEN.sets.map(set => {
                    const done = value > set.claim;
                    const locked = me.level < set.level;
                    const open = !done && value >= set.from;
                    let spot = EDEN.boya;
                    if (value === set.claim) spot = EDEN.michael;
                    else if (value > set.from) {
                        const known = Object.keys(EDEN.steps).map(Number).filter(n => n <= value && n >= set.from).sort((a, b) => b - a)[0];
                        if (known !== undefined) spot = EDEN.steps[known].find(s => s[2] >= 0) || spot;
                    }
                    const state = done ? 'Collected' : value === set.claim ? 'Ready to collect' : locked ? `Needs Base ${set.level}`
                        : !open ? 'Finish the set before' : value > set.from ? 'In progress' : 'Ready to start';
                    const mine = open && !locked && member && next;
                    if (mine) next = false;
                    const node = card(null, [['name', `${set.title} · Base ${set.level}`], [done || mine ? 'money' : 'dim', mine ? `Your next upgrade: ${state.toLowerCase()}` : state]], undefined, mine ? 'mine' : '');
                    const holder = node.querySelector('.t');
                    set.items.forEach(id => holder.appendChild(gear(id)));
                    if (mine) {
                        holder.append(el('div', '', `Go to ${spot[0]}`), el('div', 'dim', spot[1]));
                        node.appendChild(follow(spot, value > set.from ? 'Track my step' : 'Start tracker'));
                    }
                    return node;
                })));
                body.appendChild(el('h3', '', 'After the three sets'));
                body.appendChild(grid(EDEN.more.map((m, i) => {
                    const stage = i === 0 ? ur : thorn;
                    const node = card(null, [['name', `${m.title} · Base ${m.level}`], [me.level >= m.level ? 'money' : 'dim', me.level < m.level ? `Needs Base ${m.level}` : stage ? `In progress (stage ${stage})` : 'Available'],
                        ['dim', m.note], ['dim', `${m.spot[0]} - ${m.spot[1]}`]]);
                    if (me.level >= m.level) node.appendChild(follow(m.spot, 'Track'));
                    return node;
                })));
                body.appendChild(el('h3', '', 'Wearing now'));
                const now = card(null, [['name', 'Armor, shoes, garment, head, weapon']]);
                worn.filter(id => id > 0).forEach(id => now.querySelector('.t').appendChild(gear(id)));
                body.appendChild(grid([now]));
            },
        },
        server: {
            filters() {},
            draw() {
                const labels = ['Etc item drops', 'Healing drops', 'Usable drops', 'Equipment drops', 'Card drops'];
                body.appendChild(el('h3', '', 'This server (100 = x1.00)'));
                body.appendChild(grid([['Base EXP', me.exp], ['Job EXP', me.jexp], ...labels.map((l, i) => [l, me.rates[i]])].map(([l, v]) => card(null, [['name', l], ['money', String(v)]]))));
                const clear = el('button', 'go more', 'Remove all Lumi quests');
                clear.addEventListener('click', async () => {
                    try { toast(`Removed ${await api.server.request('lumiclear', '')} Lumi quests.`); }
                    catch (error) { toast('Close any NPC window and try again.', false); }
                });
                body.appendChild(clear);
                const stop = el('button', 'go more', 'Stop the minimap route');
                stop.addEventListener('click', () => route.stop());
                const toggle = el('button', 'go more', recall('warp', true) ? 'Warp buttons: on' : 'Warp buttons: off');
                toggle.addEventListener('click', () => { remember('warp', !recall('warp', true)); render(); });
                body.append(' ', stop, ' ', toggle);
                const pick = el('button', 'go more', hotkey.current() ? `Hotkey: ${hotkey.current()}` : 'Set a hotkey');
                pick.addEventListener('click', () => { pick.blur(); hotkey.choose(render); });
                body.append(' ', pick);
                if (hotkey.current()) {
                    const none = el('button', 'go more', 'Remove hotkey');
                    none.addEventListener('click', () => { hotkey.clear(); render(); });
                    body.append(' ', none);
                }
            },
        },
    };

    const pick = (i, all) => select([['', all], ...[...new Set(Object.values(MOBS).map(v => v[i]))].sort().map(v => [v, v])]);
    const clock = seconds => (seconds >= 3600 ? `${Math.floor(seconds / 3600)} h ${Math.round((seconds % 3600) / 60)} min` : `${Math.max(1, Math.round(seconds / 60))} min`);
    // Mobs and MVPs: who lives where. MVPs add respawn times and whether one is alive.
    function mobView(mvp) {
        return {
            filters() {
                control('text', 'Name', input('text'), '');
                control('low', 'Lv from', input('number'), '');
                control('high', 'to', input('number'), '');
                control('race', 'Race', pick(7, 'Any race'), '');
                control('size', 'Size', pick(8, 'Any size'), '');
                control('element', 'Element', pick(9, 'Any element'), '');
                control('map', 'Map', mapSelect(), '');
                control('here', 'Only my current area', input('checkbox'), false);
                control('sort', 'Sort by', select([['level', 'Level'], ['name', 'Name']]), 'level');
                control('dir', 'Order', select([['asc', 'Lowest first'], ['desc', 'Highest first']]), 'asc');
            },
            draw() {
                const text = field.text.value.trim().toLowerCase();
                const rows = new Map();
                const add = (mob, map, extra) => {
                    const [name, level, , , , boss, , race, size, element, elementLevel] = MOBS[mob];
                    if ((mvp ? false : boss === 2) || !name.toLowerCase().includes(text) || level < num('low', 0) || level > num('high', 999) || !mapOk(map)
                        || (field.race.value && race !== field.race.value) || (field.size.value && size !== field.size.value)
                        || (field.element.value && element !== field.element.value)) return;
                    const key = mvp ? `${mob}@${map}` : mob;
                    if (!rows.has(key)) rows.set(key, { mob, name, level, race, size, element, elementLevel, maps: [], ...extra });
                    rows.get(key).maps.push(map);
                };
                if (mvp) {
                    for (const [mob, map, delay, spread] of MVPS) add(mob, map, { delay, spread });
                } else for (const [mob, map] of SPAWN) add(mob, map);
                const sign = field.dir.value === 'asc' ? 1 : -1;
                const list = [...rows.values()].sort((a, b) => sign * (field.sort.value === 'name' ? a.name.localeCompare(b.name) : a.level - b.level));
                body.appendChild(el('div', 'info', `${list.length} ${mvp ? 'MVP spawns' : 'monsters'}.`));
                paged(list, r => {
                    const traits = el('div', 'traits');
                    traits.append(elementBadge(r.element, r.elementLevel), el('span', 'dim', `${r.race} · ${r.size}`));
                    const lines = [['name', `${r.name}  Lv${r.level}`], ['', traits]];
                    if (mvp) {
                        const from = r.delay * me.spawnDelay / 100, to = (r.delay + r.spread) * me.spawnDelay / 100;
                        lines.push(['money', `Respawns ${clock(from)}${r.spread ? ` to ${clock(to)}` : ''} after death`]);
                    }
                    const maps = [...new Set(r.maps)];
                    const where = el('div', 'places');
                    where.append(el('span', 'dim', maps.length > 1 ? 'Locations' : 'Location'), ...maps.slice(0, 4).map(m => el('span', 'chip', m)));
                    if (maps.length > 4) {
                        const more = el('a', 'chip', `+${maps.length - 4} more`);
                        more.addEventListener('click', () => { more.replaceWith(...maps.slice(4).map(m => el('span', 'chip', m))); });
                        where.appendChild(more);
                    }
                    lines.push(['', where]);
                    const chosen = field.map.value && maps.includes(field.map.value) ? field.map.value : field.here.checked ? me.map : maps[0];
                    return monster(card(null, lines, MAPS[chosen]), r.mob);
                });
            },
        };
    }
    let story = null;
    const loadStory = async () => {
        try {
            const [start, values = ''] = String(await api.server.request('lumistory', '')).split('|');
            story = { start: Number(start) || 0, values: values.split(',').map(v => Number(v) || 0) };
        } catch (error) {
            console.warn('Guide Companion: no story progress', error);
            toast('Close any NPC window and try again.', false);
        }
    };

    let tracks = null;

    let eden = null;
    const loadEden = async () => {
        const ids = [15009, 2456, 2560, 5583, 15010, 2457, 13050, 15011, 2458];
        try {
            const [member, vars, worn, counts] = String(await api.server.request('lumieden', '')).split('|');
            const [value, ur, thorn] = vars.split(',').map(Number);
            const owned = counts.split(',').map(Number);
            eden = { member: member === '1', value, ur, thorn, worn: worn.split(',').map(Number), have: new Map(ids.map((id, i) => [id, owned[i] || 0])) };
        } catch (error) {
            console.warn('Guide Companion: no Eden progress', error);
            toast('Close any NPC window and try again.', false);
        }
    };

    // names and descriptions of items, loaded in the background for the text filters
    const known = new Map();
    const about = new Map();
    const plain = text => String(Array.isArray(text) ? text.join('\n') : text || '').replace(/\^[0-9a-fA-F]{6}/g, '');
    let learned = false;
    const learn = async () => {
        if (learned) return;
        learned = true;
        const ids = new Set(CARDS.map(c => c[0]));
        for (const list of Object.values(DROPS)) for (const d of list) ids.add(d[0]);
        for (const shop of SHOPS) for (const g of shop[5]) ids.add(g[0]);
        for (const id of ids) {
            try {
                const data = await api.items.get(id);
                if (data?.name) known.set(id, data.name.toLowerCase());
                if (data?.description) about.set(id, plain(data.description).toLowerCase());
            } catch (error) {}
        }
    };

    // Rebirth (transcendence): explained to second classes, tracked once started, then the reborn path.
    function drawRebirth() {
        if (me.reborn) {
            body.appendChild(el('h3', '', 'Reborn'));
            body.appendChild(grid([card(null, [['name', 'You have been reborn'],
                ['dim', 'High Novice: reach Job 10, then return to your first class guild. High first class: at Job 40 or more, go back to Valhalla through the Heart of Ymir for your transcendent second job.']])]));
            return;
        }
        if (!me.second) return;
        const ready = me.level >= 99 && me.jobLevel >= 50;
        const near = me.level >= 90;
        body.appendChild(el('h3', '', ready ? 'Rebirth: you are ready' : near ? 'Rebirth: coming up soon' : 'Rebirth (transcendence)'));
        const about = card(null, [['name', `Needs Base 99 (you: ${me.level}) and Job 50 (you: ${me.jobLevel})`],
            ['desc', 'Rebirth turns you into a High Novice at level 1. You level your first class again, then your second class can become its stronger transcendent form. A third job is also possible without rebirth.'],
            ['dim', `You carry ${me.zeny}z and ${me.weight} weight. The fee is 1,285,000z, and you must arrive in Valhalla with nothing.`]], undefined, near ? 'mine' : '');
        body.appendChild(grid([about]));
        // valkyrie_Q: 0 not started, 1 donated, 2 has read the book
        const current = Math.min(me.valkyrie, 2);
        const follow = el('button', 'go', current ? 'Track my rebirth step' : 'Start rebirth tracker');
        follow.addEventListener('click', () => track(REBIRTH[current][1], REBIRTH.map(r => r[1])));
        about.querySelector('.t').appendChild(follow);
        body.appendChild(grid(REBIRTH.map(([text, , where], i) => card(null,
            [['name', `${i + 1}. ${text}`], ['dim', where], [i === current && ready ? 'money' : 'dim', i < current ? 'Done' : i === current && ready ? 'Your next step' : '']],
            undefined, i === current && ready ? 'mine' : ''))));
    }

    async function drawJob(key) {
        const j = JOBS[key];
        const back = el('button', 'go', 'All jobs');
        back.addEventListener('click', () => { job = null; render(); });
        body.append(back, el('br'), el('h3', '', j.name));
        const head = card(null, [['name', 'Requires: ' + j.req], ['dim', j.note], ['dim', 'Starts at ' + j.where], ['dim', 'Guide: ' + j.wiki]]);
        const wiki = el('a', '', 'Copy wiki address');
        wiki.addEventListener('click', () => { navigator.clipboard?.writeText('https://' + j.wiki).then(() => toast('Address copied.'), () => {}); });
        head.querySelector('.t').appendChild(wiki);
        body.appendChild(grid([head]));
        const status = el('div', 'info', 'Checking your progress...');
        body.appendChild(status);
        const stageItems = Object.values(j.stages).flatMap(l => l.flatMap(s => s[3]));
        const ids = [...new Set([...j.need, ...stageItems])];
        let stage = 0;
        const have = new Map();
        try {
            const answer = String(await api.server.request('lumijob', `${key} ${ids.join(',') || '0'}`)).split('|');
            stage = Number(answer[0]) || 0;
            const counts = (answer[1] || '').split(',');
            ids.forEach((id, i) => have.set(id, Number(counts[i]) || 0));
        } catch (error) {
            status.textContent = 'The server did not answer. Close any NPC window and try again.';
        }
        if (job !== key || tab !== 'jobs' || !status.isConnected) return;
        if (have.size || !ids.length) status.textContent = '';
        const current = me.mine.includes(key) && stage > 0 ? j.stages[stage] : null;
        const chain = [j.place, ...Object.values(j.stages).flatMap(l => l.map(s => s[2]))];
        const target = current?.find(s => s[2] >= 0)?.[2] ?? j.place;
        const follow = el('button', 'go', current ? 'Track my current step' : 'Start quest tracker');
        follow.disabled = target < 0;
        follow.addEventListener('click', () => track(target, chain));
        head.querySelector('.t').appendChild(follow);
        if (current) {
            body.appendChild(el('h3', '', `Your step (stage ${stage}, read from the quest script)`));
            body.appendChild(grid(current.map(([who, where, base, need]) => {
                const node = card(null, [['name', 'Talk to ' + who], ['dim', where]], undefined, 'mine');
                for (const id of need) { const line = el('div', 'dim'); line.append(itemName(id), ` · you have ${have.get(id) ?? 0}`); node.querySelector('.t').appendChild(line); }
                return node;
            })));
        }
        for (const [title, list] of j.sets) {
            body.appendChild(el('h3', '', title));
            body.appendChild(grid(list.map(([id, qty]) => {
                const count = have.get(id) ?? 0;
                const name = el('div', 'name'); name.append(itemName(id));
                const node = card(id, [['', name], [count >= qty ? 'money' : 'dim', `You have ${count} / ${qty}${count >= qty ? ' ✓' : ''}`]]);
                for (const [text, base] of SRC[id] || []) {
                    const line = el('div', 'dim', text + ' ');
                    if (base >= 0) { const a = el('a', '', 'Track'); a.addEventListener('click', () => track(base)); line.appendChild(a); }
                    node.querySelector('.t').appendChild(line);
                }
                return node;
            })));
        }
    }

    function render() {
        if (!me) return;
        body.replaceChildren();
        views[tab].draw();
    }
    function show(next) {
        tab = views[next] ? next : 'zeny';
        limit = PAGE; job = null; field = {};
        remember('tab', tab);
        for (const [key, button] of Object.entries(buttons)) button.classList.toggle('on', key === tab);
        bar.replaceChildren();
        body.replaceChildren();
        if (!me) return;
        views[tab].filters();
        bar.style.display = bar.children.length ? '' : 'none';
        render();
    }

    const refresh = async () => {
        const a = String(await api.server.request('lumiinfo', '')).split('|');
        if (a.length < 24) throw new Error('unexpected answer: ' + a.join('|'));
        me = { level: +a[0], jobLevel: +a[1], skillPoint: +a[2], overcharge: +a[3], sex: +a[4], map: a[5], job: a[6],
            mine: a[7].split(',').filter(Boolean), active: {}, className: iroName(a[8]), rates: a.slice(9, 14).map(Number), exp: +a[14], jexp: +a[15], reborn: a[16] === '1', second: a[17] === '1', valkyrie: +a[18], zeny: +a[19], weight: +a[20],
            discount: +a[21], spawnDelay: +a[22] || 100, boards: a[23].split(',').filter(Boolean).map(Number) };
        const active = String(await api.server.request('lumiactive', ''));
        me.active = Object.fromEntries(active.split(',').filter(Boolean).map(p => p.split(':')));
    };
    let pending = 0;
    // asks the server again and redraws, leaving every filter as it was
    const update = async () => {
        try {
            const map = me?.map;
            await refresh();
            const at = body.scrollTop;
            render();
            if (map === me.map) body.scrollTop = at;
            return true;
        } catch (error) {
            console.warn('Guide Companion: could not refresh', error);
            return false;
        }
    };
    const open = async next => {
        win.show();
        if (!me) body.textContent = 'Asking the server...';
        try {
            await refresh();
            show(next || tab);
            learn();
        } catch (error) {
            console.warn('Guide Companion: could not load', error);
            body.textContent = 'The server did not answer. Close any NPC window and open Lumi again.';
        }
    };
    return {
        open,
        toggle: () => (win.isOpen() ? win.hide() : open()),
        // The client names the new map at once; the server is asked again when it is ready to answer.
        moved: name => {
            if (!me) return;
            me.map = String(name || me.map).replace(/\.(gat|rsw)$/, '');
            if (!win.isOpen()) return;
            render();
            clearTimeout(pending);
            const later = (wait, left) => {
                pending = setTimeout(() => update().then(ok => { if (!ok && left) later(2500, left - 1); }), wait);
            };
            later(800, 3);
        },
    };
}
