// Lumi's music player. The client has one BGM player, so a new track replaces the old one.
// The track list is read from the player's own client; no music file is added or replaced.
const plain = file => file.replace(/\.mp3$/i, '');

export function createMusic(api, toast) {
    const load = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem('lumi.' + key)) ?? fallback; } catch (error) { return fallback; }
    };
    const store = (key, value) => {
        try { localStorage.setItem('lumi.' + key, JSON.stringify(value)); } catch (error) {}
    };
    let everywhere = load('music.everywhere', ''); // one track for all areas
    const byMap = load('music.maps', {}); // map -> track
    let table = null; // map -> the client's own track
    let map = '';
    let timers = [];

    const readTable = () => (table ||= fetch('/data/mp3nametable.txt').then(async response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const text = new TextDecoder('euc-kr').decode(await response.arrayBuffer());
        return new Map([...text.matchAll(/^\s*([^#\r\n/]+)\.rsw#([^#\r\n]+)#/gim)].map(m => [m[1].toLowerCase(), plain(m[2].split(/[\\/]+/).pop())]));
    }).catch(error => { table = null; throw error; }));

    const play = async track => {
        // names go to the server as one command word
        if (!/^[\w-]{1,40}$/.test(track)) return toast('That track name cannot be played this way.', false);
        try {
            await api.server.request('lumibgm', track);
        } catch (error) {
            console.warn('Guide Companion: could not change the music', error);
            toast('Close any NPC window and try again.', false);
        }
    };
    const areaTrack = async () => (await readTable()).get(map) || '01';
    const chosen = () => byMap[map] || everywhere;

    return {
        tracks: async () => {
            const uses = new Map();
            for (const [name, track] of await readTable()) {
                if (!uses.has(track)) uses.set(track, []);
                uses.get(track).push(name);
            }
            return [...uses].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
        },
        everywhere: () => everywhere,
        here: () => byMap[map] || '',
        setMap(name) { map = String(name || '').replace(/\.(gat|rsw)$/, '').toLowerCase(); },
        async playEverywhere(track) {
            everywhere = track;
            delete byMap[map];
            store('music.everywhere', everywhere);
            store('music.maps', byMap);
            await play(track);
        },
        async playHere(track) {
            byMap[map] = track;
            store('music.maps', byMap);
            await play(track);
        },
        // forget the choices that apply here and bring back the area's own music
        async restore() {
            everywhere = '';
            delete byMap[map];
            store('music.everywhere', everywhere);
            store('music.maps', byMap);
            try { await play(await areaTrack()); }
            catch (error) { toast('The area music returns at your next map change.'); }
        },
        forgetAll() {
            everywhere = '';
            for (const name of Object.keys(byMap)) delete byMap[name];
            store('music.everywhere', '');
            store('music.maps', {});
        },
        // The client starts the area's own track on every map, so a chosen one is asked for again.
        entered(name) {
            this.setMap(name);
            timers.forEach(clearTimeout);
            const track = chosen();
            timers = track ? [1200, 4000].map(wait => setTimeout(() => play(track), wait)) : [];
        },
    };
}
