// Lumi's window. Hand-written; all numbers come from data.js and the server's answers.
import { VERSION, MAPS, MOBS, SPAWN, DROPS, JOBS, SRC, BOARDS, GEAR, CARDS, WTYPES, SPRITES, SHOPS, REBIRTH } from './data.js';
import { monsterPicture, cardPicture } from './assets.js';

const PAGE = 40;
const SPAWNS = [['', 'Any amount', 0, 1e9], ['1', 'Lowest (under 20)', 0, 19], ['2', 'Low (20-39)', 20, 39], ['3', 'Medium (40-79)', 40, 79], ['4', 'High (80-149)', 80, 149], ['5', 'Very high (150+)', 150, 1e9]];
const TYPES = [['', 'All but cards'], ['0', 'Loot'], ['1', 'Healing'], ['2', 'Usable'], ['3', 'Equipment'], ['4', 'Card']];
const BOSS = ['', 'Boss', 'MVP'];
const GROUPS = ['First', 'Extended', 'Second', 'Transcendent', 'Third'];
const TABS = [['jobs', 'Job quests'], ['level', 'Leveling'], ['zeny', 'Zeny profits'], ['gear', 'Gear'], ['shops', 'NPC shops'], ['cards', 'Cards'], ['server', 'Server']];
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
.card img.mob{width:52px;height:52px}
.card img.art{width:75px;height:100px}
nav button.theme{margin-top:auto;font-size:11px;text-align:center;padding:5px}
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

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

export function createHub(api, toast) {
    const win = api.ui.window({ id: 'lumi-hub', title: 'Lumi', width: 860, height: 560, resizable: true });
    win.body.innerHTML = `<style>${CSS}</style><div class="lumi"><nav><div class="brand">Lumi</div></nav><main><div class="bar"></div><div class="body"></div></main></div>`;
    const nav = win.body.querySelector('nav');
    const bar = win.body.querySelector('.bar');
    const body = win.body.querySelector('.body');
    let me = null;
    let tab = 'zeny';
    let limit = PAGE;
    let job = null;
    let field = {};
    const saved = {};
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
    const paint = () => {
        root.classList.toggle('mine', mine);
        themeButton.textContent = mine ? 'Colours: my UI' : 'Colours: Lumi blue';
    };
    themeButton.addEventListener('click', () => {
        mine = !mine;
        paint();
        try { localStorage.setItem('lumi.theme', mine ? 'mine' : 'lumi'); } catch (error) {}
    });
    paint();
    nav.append(themeButton, el('small', '', 'v' + VERSION));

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
    const track = async base => {
        if (base < 0) return toast('No route is known for that place.', false);
        try {
            const answer = String(await api.server.request('lumitrack', String(base)));
            if (answer === 'added') toast('Added to your quests.');
            else if (answer === 'renewed') toast('It was already in your quests. Added again so it shows.');
            else toast('The server did not add the quest.', false);
        } catch (error) {
            console.warn('Guide Companion: could not track', base, error);
            toast('Close any NPC window and try again.', false);
        }
    };
    const go = base => {
        const button = el('button', 'go', 'Track');
        if (base < 0) button.disabled = true;
        button.addEventListener('click', () => track(base));
        return button;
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
    const monster = (node, mob) => (SPRITES[mob] ? picture(node, 'mob', () => monsterPicture(SPRITES[mob])) : node);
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
            limit = PAGE; render();
        });
        bar.appendChild(wrap);
        field[key] = node;
    };
    const input = type => Object.assign(el('input'), { type });
    const select = options => { const s = el('select'); for (const [v, l] of options) s.add(new Option(l, v)); return s; };
    const mapSelect = () => select([['', 'All maps'], ...Object.keys(MAPS).sort().map(m => [m, m])]);
    const num = (key, fallback) => (field[key].value === '' ? fallback : Number(field[key].value));
    const mapOk = m => (field.here.checked ? m === me.map : !field.map.value || m === field.map.value);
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
                paged(sorted(match), r => {
                    const title = el('div', 'name', 'Item ' + r.id);
                    const node = card(r.id, [['', title], ['money', `1 = ${r.price}z · 10 = ${r.price * 10}z · 100 = ${r.price * 100}z`],
                        ['', `${r.mobName} Lv${r.level} · ${(r.rate / 100).toFixed(2)}% drop`], ['dim', `${r.map} · ${r.spawns} spawns`]], MAPS[r.map]);
                    item(r.id, null, title);
                    return monster(node, r.mob);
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
                const mine = keys.filter(k => me.mine.includes(k));
                body.appendChild(el('div', 'info', `You are a ${me.className}, Base ${me.level} / Job ${me.jobLevel}, ${me.skillPoint} unused skill points.`));
                if (!text) drawRebirth();
                if (mine.length) { body.appendChild(el('h3', '', 'Your next jobs')); body.appendChild(grid(mine.map(tile))); }
                for (const group of GROUPS) {
                    const rest = keys.filter(k => JOBS[k].group === group && !me.mine.includes(k));
                    if (rest.length) { body.appendChild(el('h3', '', group === 'Transcendent' ? 'Transcendent jobs (after rebirth)' : group + ' jobs')); body.appendChild(grid(rest.map(tile))); }
                }
            },
        },
        gear: {
            filters() {
                control('job', 'Class', select(Object.keys(WTYPES).map(j => [j, j])), me.job);
                control('lv', 'Usable at level', input('number'), me.level);
                control('slot', 'Slot', select([['', 'All slots'], ...[...new Set(GEAR.map(g => g.slot))].map(s => [s, SLOTS[s] || s])]), '');
                order([['power', 'Strength'], ['price', 'Price'], ['lv', 'Required level']]);
            },
            draw() {
                const cls = field.job.value;
                const caster = ['Mage', 'Wizard', 'Sage', 'Priest'].includes(cls);
                const rows = GEAR.filter(g => (g.jobs.includes('All') || g.jobs.includes(cls) || (g.jobs.includes('BardDancer') && ['Bard', 'Dancer'].includes(cls)))
                    && g.lv <= num('lv', 999) && (!field.slot.value || g.slot === field.slot.value)
                    && (g.slot !== 'Weapon' || WTYPES[cls].includes(g.type)) && (g.gender === 'Both' || g.gender === (me.sex ? 'Male' : 'Female')))
                    .map(g => ({ ...g, power: g.slot === 'Weapon' ? (caster ? g.matk * 1000 + g.atk : g.atk) : g.def }));
                body.appendChild(el('div', 'info', 'Gear sold by NPC shops. A refined or carded item you own may be better.'));
                paged(sorted(rows), g => {
                    const title = el('div', 'name', 'Item ' + g.id);
                    const node = card(g.id, [['', title], ['', `${SLOTS[g.slot] || g.slot} · ${g.slot === 'Weapon' ? `ATK ${g.atk}${g.matk ? ` / MATK ${g.matk}` : ''}` : `DEF ${g.def}`}`],
                        ['dim', `Level ${g.lv || 1} · ${g.price}z · ${g.town}`]], g.place);
                    item(g.id, null, title);
                    return node;
                });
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
                    monster(node, from[0].mob);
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
                control('type', 'Kind', select([['', 'Anything'], ...TYPES.slice(1)]), '');
                control('price', 'Costs at most', input('number'), '');
                control('map', 'Town or map', select([['', 'Everywhere'], ...[...new Set(SHOPS.map(s => s[1]))].sort().map(m => [m, m])]), '');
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
                    const node = card(null, [['name', s.name], ['dim', `${s.map} ${s.x},${s.y}`]], s.base);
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
            },
        },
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
        body.appendChild(grid(REBIRTH.map(([text, base, where], i) => card(null,
            [['name', `${i + 1}. ${text}`], ['dim', where], [i === current && ready ? 'money' : 'dim', i < current ? 'Done' : i === current && ready ? 'Your next step' : '']],
            base < 0 ? undefined : base, i === current && ready ? 'mine' : ''))));
    }

    async function drawJob(key) {
        const j = JOBS[key];
        const back = el('button', 'go', 'All jobs');
        back.addEventListener('click', () => { job = null; render(); });
        body.append(back, el('br'), el('h3', '', j.name));
        const head = card(null, [['name', 'Requires: ' + j.req], ['dim', j.note], ['dim', 'Starts at ' + j.where], ['dim', 'Guide: ' + j.wiki]], j.place);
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
        if (current) {
            body.appendChild(el('h3', '', `Your step (stage ${stage}, read from the quest script)`));
            body.appendChild(grid(current.map(([who, where, base, need]) => {
                const node = card(null, [['name', 'Talk to ' + who], ['dim', where]], base, 'mine');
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
        if (a.length < 23) throw new Error('unexpected answer: ' + a.join('|'));
        me = { level: +a[0], jobLevel: +a[1], skillPoint: +a[2], overcharge: +a[3], sex: +a[4], map: a[5], job: a[6],
            mine: a[7].split(',').filter(Boolean), className: a[8], rates: a.slice(9, 14).map(Number), exp: +a[14], jexp: +a[15], reborn: a[16] === '1', second: a[17] === '1', valkyrie: +a[18], zeny: +a[19], weight: +a[20],
            discount: +a[21], boards: a[22].split(',').filter(Boolean).map(Number) };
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
        moved: () => { if (win.isOpen() && me) refresh().then(render).catch(() => {}); },
    };
}
