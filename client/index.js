// Guide Companion: the Lumi button and her window. Hand-written.
import { createHub } from './hub.js';
import { createRoute } from './route.js';
import { createHotkey } from './hotkey.js';
import { createMusic } from './music.js';
import { PLACELIST } from './data.js';
import { pixelTitle } from './look.js';

export default function init(parameters, api) {
    if (api?.version !== 1) throw new Error('Guide Companion requires client API 1');
    const toast = (text, good = true) => {
        const note = document.createElement('div');
        note.textContent = text;
        note.style.cssText = 'position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:100000;padding:10px 18px;border-radius:20px;'
            + 'font:bold 14px system-ui,sans-serif;pointer-events:none;color:#fff;background:' + (good ? '#3a63c8' : '#c2484d');
        document.body.appendChild(note);
        setTimeout(() => note.remove(), 4500);
    };
    const route = createRoute(api, toast);
    let hub = null;
    const hotkey = createHotkey(api, toast, () => hub.toggle());
    const music = createMusic(api, toast);
    hub = createHub(api, toast, route, hotkey, music);

    // A Lumi link clicked in the client's own quest window also starts Lumi's minimap mark.
    const places = new Map(Object.entries(PLACELIST).map(([base, [m, x, y]]) => [`${m},${x},${y}`, Number(base)]));
    const hooked = new Set();
    const onLink = event => {
        const link = event.target.closest?.('.navi-link');
        const base = link && places.get(String(link.dataset.naviInfo).split(',').slice(0, 3).join(','));
        if (base) route.guide(base);
    };
    api.on('ui:append', component => {
        if (!/quest/i.test(component.name) || hooked.has(component.root)) return;
        component.root.addEventListener('click', onLink, true);
        hooked.add(component.root);
    });

    const button = document.createElement('div');
    button.innerHTML = pixelTitle(14);
    button.title = 'Open Lumi. Drag to move.';
    button.style.cssText = 'position:fixed;z-index:1000;padding:8px 16px;border-radius:20px;background:linear-gradient(#5b8de8,#3a63c8);color:#fff;'
        + 'border:2px solid #fff;font:bold 13px system-ui,sans-serif;cursor:pointer;user-select:none;touch-action:none';
    // left edge, halfway down: clear of the default UI's menu icons and the chat box
    let spot = { x: 20, y: Math.round(innerHeight * 0.46) };
    try { spot = JSON.parse(localStorage.getItem('lumi.button')) || spot; } catch (error) {}
    const place = () => {
        spot.x = Math.max(0, Math.min(spot.x, innerWidth - 60));
        spot.y = Math.max(0, Math.min(spot.y, innerHeight - 40));
        button.style.left = spot.x + 'px';
        button.style.top = spot.y + 'px';
    };
    let drag = null;
    button.addEventListener('pointerdown', e => {
        drag = { dx: e.clientX - spot.x, dy: e.clientY - spot.y, x: e.clientX, y: e.clientY, moved: false };
        button.setPointerCapture(e.pointerId);
        e.stopPropagation(); e.preventDefault();
    });
    button.addEventListener('pointermove', e => {
        if (!drag) return;
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true;
        if (drag.moved) { spot = { x: e.clientX - drag.dx, y: e.clientY - drag.dy }; place(); }
    });
    button.addEventListener('pointerup', e => {
        if (drag && !drag.moved) hub.toggle();
        else try { localStorage.setItem('lumi.button', JSON.stringify(spot)); } catch (error) {}
        drag = null; e.stopPropagation();
    });
    for (const type of ['mousedown', 'mouseup', 'click']) button.addEventListener(type, e => e.stopPropagation());
    addEventListener('resize', place);
    place();
    document.body.appendChild(button);

    // @guide, @money and the other commands open the window on their tab.
    api.on('server:event', ({ command, text }) => { if (command === 'lumi') hub.open(text); });
    api.on('map:enter', ({ name }) => { hub.moved(name); route.entered(name); music.entered(name); });
    api.cleanup(() => { removeEventListener('resize', place); button.remove();
        for (const root of hooked) root.removeEventListener('click', onLink, true);
    });
}
