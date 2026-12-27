// Pictures from the player's own client files, read through the app's asset server. Hand-written.
// Nothing is copied into the mod. A picture that cannot be read is simply left out.
const MONSTERS = '/data/sprite/' + encodeURIComponent('몬스터') + '/';
const CARD_ART = '/data/texture/' + encodeURIComponent('유저인터페이스') + '/cardbmp/';

// First frame of a .spr file as { width, height, pixels } (RGBA). Layout as in roBrowser's Loaders/Sprite.js.
export function readSprite(buffer) {
    const view = new DataView(buffer);
    if (view.getUint16(0, true) !== 0x5053) throw new Error('not a sprite');
    const version = view.getUint8(3) + view.getUint8(2) / 10;
    let at = 4;
    const count = view.getUint16(at, true);
    at += 2;
    if (version > 1.1) at += 2;
    if (!count || version <= 1.0) throw new Error('no indexed frame');
    const width = view.getUint16(at, true);
    const height = view.getUint16(at + 2, true);
    at += 4;
    const indexes = new Uint8Array(width * height);
    if (version < 2.1) {
        indexes.set(new Uint8Array(buffer, at, indexes.length));
    } else {
        const end = at + 2 + view.getUint16(at, true);
        at += 2;
        let out = 0;
        while (at < end) {
            const value = view.getUint8(at++);
            if (value) indexes[out++] = value;
            else out += view.getUint8(at++) || 2; // a run of transparent pixels
        }
    }
    const palette = new Uint8Array(buffer, buffer.byteLength - 1024, 1024);
    const pixels = new Uint8ClampedArray(width * height * 4);
    indexes.forEach((index, i) => {
        if (!index) return;
        pixels.set([palette[index * 4], palette[index * 4 + 1], palette[index * 4 + 2], 255], i * 4);
    });
    return { width, height, pixels };
}

const cached = new Map();
const once = (key, load) => {
    if (!cached.has(key)) cached.set(key, load().catch(error => { console.warn('Guide Companion: no picture for', key, error.message); return null; }));
    return cached.get(key);
};
const fetchOk = async url => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response;
};

export const monsterPicture = name => once('mob:' + name, async () => {
    const buffer = await (await fetchOk(MONSTERS + encodeURIComponent(name.toLowerCase()) + '.spr')).arrayBuffer();
    const { width, height, pixels } = readSprite(buffer);
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
    return canvas.toDataURL();
});

let cardNames = null;
const cardName = async id => {
    cardNames ||= fetchOk('/data/num2cardillustnametable.txt').then(async response => {
        const text = new TextDecoder('euc-kr').decode(await response.arrayBuffer());
        return new Map([...text.matchAll(/^(\d+)#([^#\r\n]+)#/gm)].map(m => [Number(m[1]), m[2]]));
    });
    return (await cardNames).get(id);
};

export const cardPicture = id => once('card:' + id, async () => {
    const name = await cardName(id);
    if (!name) throw new Error('no art listed');
    const image = new Image();
    image.src = CARD_ART + encodeURIComponent(name) + '.bmp';
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < data.data.length; i += 4) {
        if (data.data[i] > 248 && data.data[i + 1] < 8 && data.data[i + 2] > 248) data.data[i + 3] = 0; // magenta is transparent
    }
    context.putImageData(data, 0, 0);
    return canvas.toDataURL();
});
