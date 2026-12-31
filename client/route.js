// Lumi's own way-finding, for any UI: a minimap mark on the next portal or the destination, and Warp.
import { PLACELIST, WARPS } from './data.js';

// The first portal to take from one map towards another, or null when portals do not connect them.
export function nextPortal(from, to, at) {
    const seen = new Set([from]);
    let edge = (WARPS[from] || []).map(([x, y, dest]) => ({ first: [x, y], map: dest }));
    if (at) edge.sort((a, b) => Math.hypot(a.first[0] - at[0], a.first[1] - at[1]) - Math.hypot(b.first[0] - at[0], b.first[1] - at[1]));
    while (edge.length) {
        const later = [];
        for (const step of edge) {
            if (step.map === to) return step.first;
            if (seen.has(step.map)) continue;
            seen.add(step.map);
            for (const [, , dest] of WARPS[step.map] || []) later.push({ first: step.first, map: dest });
        }
        edge = later;
    }
    return null;
}

export function createRoute(api, toast) {
    let goal = null; // base id of the place being guided to
    let map = '';
    let retry = 0;
    const ask = (command, text) => api.server.request(command, text).then(String);
    const mark = async quiet => {
        const place = PLACELIST[goal];
        if (!place) return;
        const [target, x, y, label] = place;
        try {
            if (!map) map = (await ask('lumiwhere', '')).trim();
            const portal = map === target ? [x, y] : nextPortal(map, target);
            if (!portal) {
                await ask('lumimark', '0 0 2');
                if (!quiet) toast(`No portal route to ${label}. Use Warp, a Kafra or an NPC.`, false);
                return;
            }
            await ask('lumimark', `${portal[0]} ${portal[1]} 1`);
            if (!quiet) toast(map === target ? `${label} is marked on your minimap.` : `Follow the minimap mark towards ${target}.`);
        } catch (error) {
            console.warn('Guide Companion: could not mark the route', error);
        }
    };
    return {
        guide(base) {
            goal = base;
            map = '';
            return mark(false);
        },
        stop() {
            goal = null;
            clearTimeout(retry);
            return ask('lumimark', '0 0 2').catch(() => {});
        },
        // a new map: mark its next portal once the server is ready for commands again
        entered(name) {
            map = String(name || '').replace(/\.(gat|rsw)$/, '');
            clearTimeout(retry);
            if (goal) retry = setTimeout(() => mark(true), 1200);
        },
        async warp(base) {
            try {
                const answer = await ask('lumiwarp', String(base));
                if (answer !== 'ok') toast('Warping is not allowed here or to that place.', false);
            } catch (error) {
                toast('Close any NPC window and try again.', false);
            }
        },
    };
}
