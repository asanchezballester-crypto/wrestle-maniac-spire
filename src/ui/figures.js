// Figuras y escenario del juego (estilo «póster de lucha»): envoltorios de la ilustración de poster.js.
import { posterFigure, posterPortrait, posterReferee, posterRing, posterBackdrop } from './poster.js';

/** Figura de un luchador o rival a partir de su definición (usa su estilo o arquetipo para la pose). */
export const wrestlerSprite = (def, cls = '') => posterFigure(def, { cls });
export const ringSprite = () => posterRing();
export const portraitSprite = (def) => posterPortrait(def);
export const refereeSprite = () => posterReferee();
export const arenaBackdrop = () => posterBackdrop();

/** Compatibilidad: ya no hay sprites que pintar. */
export function paintPixels() {}
