import { posterFigure, posterPortrait, posterReferee, posterRing, posterBackdrop } from './poster.js';

// Arte definitivo (PNG con transparencia, ver docs/ASSET_CATALOG.md). Quien no tenga imagen
// sigue usando la figura SVG de póster. `head` = [x, y, lado] del recuadro del retrato, en píxeles.
const ART = {
  kid_maniac: { src: 'assets/wrestlers/kid_maniac.png', w: 1024, h: 1536, head: [370, 20, 290] },
  titan: { src: 'assets/wrestlers/titan.png', w: 1024, h: 1536, head: [385, 15, 260] },
  icaro: { src: 'assets/wrestlers/icaro.png', w: 1024, h: 1536, head: [520, 40, 320] },
  duque: { src: 'assets/wrestlers/duque.png', w: 1024, h: 1536, head: [355, 0, 270] },
  brutus: { src: 'assets/wrestlers/brutus.png', w: 1024, h: 1536, head: [340, 0, 280] },
  vile: { src: 'assets/wrestlers/vile.png', w: 1024, h: 1536, head: [325, 0, 290] },
};

function artSVG(art, cls, viewBox) {
  return `<svg viewBox="${viewBox}" class="wrestler-svg poster art-img ${cls}" aria-hidden="true">
    <image href="${art.src}" width="${art.w}" height="${art.h}"/></svg>`;
}

export const wrestlerSprite = (def, cls = '') => {
  const art = ART[def.id];
  return art ? artSVG(art, cls, `0 0 ${art.w} ${art.h}`) : posterFigure(def, { cls });
};
export const portraitSprite = (def) => {
  const art = ART[def.id];
  return art ? artSVG(art, 'portrait-svg', art.head.slice(0, 2).concat(art.head[2], art.head[2]).join(' ')) : posterPortrait(def);
};
export const ringSprite = () => posterRing();
export const refereeSprite = () => posterReferee();
export const arenaBackdrop = () => posterBackdrop();
export function paintPixels() {}
