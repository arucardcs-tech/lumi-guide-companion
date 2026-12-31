// Pictures from the player's own client files, read through the app's asset server. Hand-written.
// Nothing is copied into the mod. A picture that cannot be read is simply left out.
const MONSTERS = '/data/sprite/' + encodeURIComponent('몬스터') + '/';
const CARD_ART = '/data/texture/' + encodeURIComponent('유저인터페이스') + '/cardbmp/';

// a frame whose pixels are made on first use
const later = (width, height, make) => {
    let pixels = null;
    return { width, height, get pixels() { return (pixels ||= make()); } };
};

// All frames of a .spr file as { indexed, rgba }, each { width, height, pixels }. Layout as in roBrowser's Loaders/Sprite.js.
export function readSprite(buffer) {
    const view = new DataView(buffer);
    if (view.getUint16(0, true) !== 0x5053) throw new Error('not a sprite');
    const version = view.getUint8(3) * 10 + view.getUint8(2);
    let at = 4;
    const indexedCount = view.getUint16(at, true);
    at += 2;
    let rgbaCount = 0;
    if (version > 11) { rgbaCount = view.getUint16(at, true); at += 2; }
    const palette = new Uint8Array(buffer, buffer.byteLength - 1024, 1024);
    const size = () => {
        const out = { width: view.getUint16(at, true), height: view.getUint16(at + 2, true) };
        at += 4;
        return out;
    };
    const indexed = [];
    for (let n = 0; n < indexedCount; n++) {
        const { width, height } = size();
        const indexes = new Uint8Array(width * height);
        if (version < 21) {
            indexes.set(new Uint8Array(buffer, at, indexes.length));
            at += indexes.length;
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
        indexed.push(later(width, height, () => {
            const pixels = new Uint8ClampedArray(width * height * 4);
            indexes.forEach((index, i) => {
                if (index) pixels.set([palette[index * 4], palette[index * 4 + 1], palette[index * 4 + 2], 255], i * 4);
            });
            return pixels;
        }));
    }
    const rgba = [];
    for (let n = 0; n < rgbaCount; n++) {
        const { width, height } = size();
        const source = new Uint8Array(buffer, at, width * height * 4); // stored A,B,G,R with the bottom row first
        at += source.length;
        rgba.push(later(width, height, () => {
            const pixels = new Uint8ClampedArray(source.length);
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const from = ((height - 1 - y) * width + x) * 4;
                    pixels.set([source[from + 3], source[from + 2], source[from + 1], source[from]], (y * width + x) * 4);
                }
            }
            return pixels;
        }));
    }
    return { indexed, rgba };
}

// The first action of an .act file (idle, facing the camera): frames of layers. Layout as in Loaders/Action.js.
export function readIdle(buffer) {
    const view = new DataView(buffer);
    if (view.getUint16(0, true) !== 0x4341) throw new Error('not an action file');
    const version = view.getUint8(3) * 10 + view.getUint8(2);
    let at = 4;
    const actionCount = view.getUint16(at, true);
    at += 12;
    const int = () => { at += 4; return view.getInt32(at - 4, true); };
    const float = () => { at += 4; return view.getFloat32(at - 4, true); };
    let idle = null;
    let delay = 150;
    for (let action = 0; action < actionCount; action++) {
        const frames = [];
        const frameCount = int();
        for (let frame = 0; frame < frameCount; frame++) {
            at += 32;
            const layers = [];
            const layerCount = int();
            for (let n = 0; n < layerCount; n++) {
                const layer = { x: int(), y: int(), index: int(), mirror: int(), alpha: 1, scaleX: 1, scaleY: 1, angle: 0, type: 0 };
                if (version >= 20) {
                    layer.alpha = view.getUint8(at + 3) / 255;
                    at += 4;
                    layer.scaleX = float();
                    layer.scaleY = version <= 23 ? layer.scaleX : float();
                    layer.angle = int();
                    layer.type = int();
                    if (version >= 25) at += 8;
                }
                layers.push(layer);
            }
            if (version >= 20) at += 4;
            if (version >= 23) at += 4 + 16 * view.getInt32(at, true);
            frames.push(layers);
        }
        if (action === 0) idle = frames;
    }
    if (version >= 21) {
        const sounds = int();
        at += sounds * 40;
        if (version >= 22 && at + 4 <= buffer.byteLength) delay = view.getFloat32(at, true) * 25 || delay;
    }
    return { frames: idle || [], delay };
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

const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
const bytes = async url => (await fetchOk(url)).arrayBuffer();

// Sprites are built one at a time with a pause in between, so the game keeps drawing.
let line = Promise.resolve();
const inTurn = work => {
    const result = line.then(() => new Promise(resolve => setTimeout(resolve, 30))).then(work);
    line = result.catch(() => {});
    return result;
};

// Draws every idle frame onto canvases of one shared size.
export const monsterFrames = name => once('mob:' + name, async () => {
    const base = MONSTERS + encodeURIComponent(name.toLowerCase());
    const [spr, act] = await Promise.all([bytes(base + '.spr'), bytes(base + '.act')]);
    return inTurn(() => compose(readSprite(spr), readIdle(act)));
});

function compose(sprite, idle) {
    const images = new Map();
    const imageOf = layer => {
        const list = layer.type === 1 ? sprite.rgba : sprite.indexed;
        const key = layer.type + ':' + layer.index;
        if (!images.has(key) && list[layer.index]) {
            const { width, height, pixels } = list[layer.index];
            const canvas = canvasOf(width, height);
            canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
            images.set(key, canvas);
        }
        return images.get(key);
    };
    let left = 0, top = 0, right = 1, bottom = 1;
    for (const layers of idle.frames) {
        for (const layer of layers) {
            const image = layer.index >= 0 && imageOf(layer);
            if (!image) continue;
            const w = (image.width * Math.abs(layer.scaleX)) / 2, h = (image.height * Math.abs(layer.scaleY)) / 2;
            left = Math.min(left, layer.x - w); right = Math.max(right, layer.x + w);
            top = Math.min(top, layer.y - h); bottom = Math.max(bottom, layer.y + h);
        }
    }
    const frames = idle.frames.map(layers => {
        const canvas = canvasOf(Math.ceil(right - left), Math.ceil(bottom - top));
        const context = canvas.getContext('2d');
        for (const layer of layers) {
            const image = layer.index >= 0 && imageOf(layer);
            if (!image) continue;
            context.save();
            context.globalAlpha = layer.alpha;
            context.translate(layer.x - left, layer.y - top);
            context.rotate((layer.angle * Math.PI) / 180);
            context.scale(layer.scaleX * (layer.mirror ? -1 : 1), layer.scaleY);
            context.drawImage(image, -image.width / 2, -image.height / 2);
            context.restore();
        }
        return canvas;
    });
    return { frames, delay: Math.max(80, idle.delay) };
}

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
