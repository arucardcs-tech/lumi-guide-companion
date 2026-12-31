// An optional key that opens Lumi. None is set until the player chooses one, and the game's own are refused.
import { TAKEN } from './data.js';

// browsers keep these for themselves
const RESERVED = ['Ctrl+W', 'Ctrl+T', 'Ctrl+N', 'Ctrl+R', 'Alt+F4', 'F5', 'F11', 'F12', 'Escape', 'Enter', 'Tab', 'Space'];

export function nameOf(event) {
    const code = event.code || '';
    if (/^(Control|Alt|Shift|Meta)/.test(code) || !code) return '';
    const key = code.replace(/^Key|^Digit/, '');
    return (event.ctrlKey ? 'Ctrl+' : '') + (event.altKey ? 'Alt+' : '') + (event.shiftKey ? 'Shift+' : '') + key;
}

export function refusal(name, event, api) {
    if (!/^(Ctrl|Alt)\+/.test(name) && !/^F\d+$/.test(name)) return 'Use Ctrl or Alt with a key.';
    if (RESERVED.includes(name)) return `${name} belongs to the browser.`;
    if (TAKEN.includes(name)) return `${name} is already used by the game.`;
    if (api.input?.shortcutConflict?.(event.which || event.keyCode)) return `${name} is on your battle shortcuts.`;
    return '';
}

export function createHotkey(api, toast, toggle) {
    let chosen = '';
    let choosing = null;
    try { chosen = localStorage.getItem('lumi.hotkey') || ''; } catch (error) {}
    const save = name => {
        chosen = name;
        try { localStorage.setItem('lumi.hotkey', name); } catch (error) {}
    };
    const onKey = event => {
        const name = nameOf(event);
        if (!name || event.repeat) return;
        if (choosing) {
            event.preventDefault(); event.stopImmediatePropagation();
            const no = name === 'Escape' ? 'No hotkey changed.' : refusal(name, event, api);
            if (no) toast(no, false);
            else { save(name); toast(`${name} now opens Lumi.`); }
            const done = choosing;
            choosing = null;
            done();
        } else if (name === chosen) {
            event.preventDefault(); event.stopImmediatePropagation();
            toggle();
        }
    };
    addEventListener('keydown', onKey, true);
    api.cleanup(() => removeEventListener('keydown', onKey, true));
    return {
        current: () => chosen,
        clear: () => save(''),
        choose(done) {
            choosing = done;
            toast('Press the key combination for Lumi (Esc cancels).');
        },
    };
}
