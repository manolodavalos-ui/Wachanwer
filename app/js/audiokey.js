// Clave de audio compartida por las apps y el generador: misma normalización y mismo hash.
export const audioKey = (text) => String(text).replace(/[’‘]/g, "'").toLowerCase().replace(/[^a-z0-9' áéíóúüñ¿¡]/g, ' ').replace(/[¿¡]/g, ' ').replace(/\s+/g, ' ').trim();
export function audioHash(text) {
  let h = 0x811c9dc5; const s = audioKey(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
