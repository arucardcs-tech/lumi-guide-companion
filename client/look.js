// Readable colours on any background, the pixel title, and element badges. Hand-written.

export const parse = text => {
    const n = String(text).match(/[\d.]+/g);
    return n && n.length >= 3 && (n[3] === undefined || Number(n[3]) > 0) ? n.slice(0, 3).map(Number) : null;
};
const luminance = rgb => {
    const [r, g, b] = rgb.map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};
// Keeps the colour's hue, moving it towards black or white until it reads on the background.
export const readable = (color, background, wanted = 4.5) => {
    const target = contrast([0, 0, 0], background) > contrast([255, 255, 255], background) ? 0 : 255;
    for (let mix = 0; mix <= 1; mix += 0.05) {
        const out = color.map(v => Math.round(v + (target - v) * mix));
        if (contrast(out, background) >= wanted) return out;
    }
    return [target, target, target];
};

// Recolours text classes against whatever background the current theme actually paints.
export function keepReadable(root) {
    const css = rgb => `rgb(${rgb.join(',')})`;
    let seen = '';
    const apply = (force = false) => {
        root.classList.remove('fixed');
        const probe = (className, tag = 'div') => {
            const node = document.createElement(tag);
            node.className = className;
            root.appendChild(node);
            const style = getComputedStyle(node);
            const out = { color: parse(style.color), background: parse(style.backgroundColor) };
            node.remove();
            return out;
        };
        const card = probe('card');
        const page = parse(getComputedStyle(root).backgroundColor);
        const background = card.background || page;
        if (!background) return root.classList.add('fixed');
        const signature = [background, card.color, probe('name').color].join('|');
        for (const [key, className] of [['text', 'card'], ['name', 'name'], ['money', 'money'], ['dim', 'dim'], ['link', 'go']]) {
            const found = probe(className);
            const base = key === 'link' ? found.background : found.color;
            if (base) root.style.setProperty('--fix-' + key, css(readable(base, background)));
        }
        const go = probe('go').background;
        if (go) root.style.setProperty('--fix-button', contrast([255, 255, 255], go) >= contrast([20, 22, 28], go) ? '#fff' : '#14161c');
        root.classList.add('fixed');
        if (force || signature !== seen) seen = signature;
    };
    // another mod may restyle the game while the window is open
    let last = '';
    const watch = () => {
        const style = getComputedStyle(root);
        const vars = ['--fw-wb-161b1f', '--fw-wt-e6e8ec', '--fw-wt-f0c85e'].map(v => style.getPropertyValue(v)).join();
        const now = style.backgroundColor + style.color + vars;
        if (now !== last) { last = now; apply(); }
    };
    return { apply: () => { last = ''; watch(); }, watch };
}

// A heavy 5x7 bitmap lettering, drawn as squares so it needs no font file.
const GLYPHS = {
    L: ['11000', '11000', '11000', '11000', '11000', '11111', '11111'],
    u: ['00000', '00000', '11011', '11011', '11011', '11111', '01111'],
    m: ['0000000', '0000000', '1111110', '1111111', '1101011', '1101011', '1101011'],
    i: ['11', '11', '00', '11', '11', '11', '11'],
};
export function pixelTitle(height) {
    let x = 0;
    const squares = [];
    for (const letter of 'Lumi') {
        const rows = GLYPHS[letter];
        rows.forEach((row, y) => [...row].forEach((on, dx) => { if (on === '1') squares.push(`M${x + dx} ${y}h1v1h-1z`); }));
        x += rows[0].length + 1;
    }
    return `<svg viewBox="0 0 ${x - 1} 7" height="${height}" shape-rendering="crispEdges" fill="currentColor" role="img" aria-label="Lumi"><path d="${squares.join('')}"/></svg>`;
}

export const ELEMENTS = {
    Neutral: '#8a8f99', Water: '#2f7fd6', Earth: '#8a6a2f', Fire: '#d4492f', Wind: '#2e9e6b',
    Poison: '#8b46b8', Holy: '#e8c648', Dark: '#4a3b6b', Ghost: '#6f86c9', Undead: '#4f6d5a',
};
export function elementBadge(name, level) {
    const badge = document.createElement('span');
    badge.className = 'element';
    const color = ELEMENTS[name] || ELEMENTS.Neutral;
    badge.style.background = color;
    const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    badge.style.color = contrast([255, 255, 255], rgb) >= contrast([20, 22, 28], rgb) ? '#fff' : '#14161c';
    badge.textContent = `${name} ${level}`;
    return badge;
}
