// Zonas de cartas de un luchador. La cima del mazo de robo es el FINAL del array.
// Cada carta es una instancia { uid, id } única: nunca se duplica ni se pierde al moverse entre zonas.

export function makeZones() {
  return { drawPile: [], hand: [], discard: [], removed: [] };
}

export function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Saca la carta superior del mazo. Si está vacío, baraja el descarte para formar un mazo nuevo.
 * Devuelve null si no queda ninguna carta disponible.
 */
export function drawOne(zones, rng, onReshuffle) {
  if (zones.drawPile.length === 0) {
    if (zones.discard.length === 0) return null;
    const recycled = zones.discard.splice(0);
    shuffleInPlace(recycled, rng);
    zones.drawPile.push(...recycled);
    onReshuffle?.(recycled.length);
  }
  return zones.drawPile.pop();
}

export function insertAtRandom(pile, card, rng) {
  const i = Math.floor(rng() * (pile.length + 1));
  pile.splice(i, 0, card);
}

export function takeFromHand(zones, uid) {
  const i = zones.hand.findIndex((c) => c.uid === uid);
  return i < 0 ? null : zones.hand.splice(i, 1)[0];
}

export function discardHand(zones) {
  zones.discard.push(...zones.hand.splice(0));
}

/** Cartas que siguen "vivas" en el combate (las eliminadas no cuentan). */
export function activeCards(zones) {
  return [...zones.drawPile, ...zones.hand, ...zones.discard];
}
