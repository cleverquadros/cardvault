// CardVault — formato do link do fichário (igual ao ShareCodec.kt do app).
// Link: <base>/#v1.<base64url( deflate-raw( JSON ) )>
// JSON: { v:1, t:<segundos>, fx:<R$ por US$>, fxd:"dd/mm/aaaa", n:<título>,
//         s:[nomes de coleção], c:[ [jogo, id, índiceColeção, número, qtd, preçoUSD|null, nome, versão, imagem, idioma?, refPreço?] ] }
// imagem: "" = montar pelo id; só dígitos = passcode do Yu-Gi-Oh!; senão = URL.
// v2.5 (opcionais, só no fim): idioma "PT"/"JP"/"KR" ("" ou ausente = inglês); refPreço "EN"/"JP" = o preço é de
// referência de outra versão (ex.: carta japonesa com preço da inglesa). Links antigos não têm esses campos.
(function (root) {
  'use strict';

  function b64urlToBytes(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function pipe(bytes, stream) {
    const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await res.arrayBuffer());
  }

  const LANGS = { EN: 'EN', PT: 'PT', JP: 'JP', JA: 'JP', KR: 'KR', KO: 'KR' };

  function parseJson(text) {
    const o = JSON.parse(text);
    if (o.v !== 1) throw new Error('versão desconhecida');
    const sets = Array.isArray(o.s) ? o.s : [];
    const items = (Array.isArray(o.c) ? o.c : []).map(a => ({
      game: a[0] === 'D' ? 'DIGIMON' : a[0] === 'Y' ? 'YUGIOH' : 'POKEMON',
      cardId: a[1] == null ? '' : String(a[1]),
      setName: sets[a[2]] || '',
      number: a[3] == null ? '' : String(a[3]),
      quantity: Number.isFinite(+a[4]) ? +a[4] : 1,
      priceUsd: a[5] == null ? null : +a[5],
      name: a[6] == null ? '' : String(a[6]),
      variant: a[7] || null,
      image: a[8] || null,
      lang: LANGS[String(a[9] || '').toUpperCase()] || 'EN',
      priceRef: a[10] ? String(a[10]).toUpperCase() : null,
    }));
    return {
      items,
      snapshotAt: (o.t || 0) * 1000,
      fxRate: o.fx == null ? null : +o.fx,
      fxDate: o.fxd || null,
      title: o.n || null,
    };
  }

  function toJson(snap) {
    const sets = [];
    const idx = new Map();
    for (const i of snap.items) if (!idx.has(i.setName)) { idx.set(i.setName, sets.length); sets.push(i.setName); }
    const o = { v: 1, t: Math.floor(snap.snapshotAt / 1000) };
    if (snap.fxRate != null) o.fx = snap.fxRate;
    if (snap.fxDate) o.fxd = snap.fxDate;
    if (snap.title) o.n = snap.title;
    o.s = sets;
    o.c = snap.items.map(i => [
      i.game === 'DIGIMON' ? 'D' : i.game === 'YUGIOH' ? 'Y' : 'P', i.cardId, idx.get(i.setName), i.number, i.quantity,
      i.priceUsd == null ? null : Math.round(i.priceUsd * 100) / 100, i.name, i.variant || '', i.image || '',
    ].concat((i.lang && i.lang !== 'EN') || i.priceRef ? [i.lang && i.lang !== 'EN' ? i.lang : ''] : [])
     .concat(i.priceRef ? [i.priceRef] : []));
    return JSON.stringify(o);
  }

  async function decodeFragment(fragment) {
    let f = String(fragment || '').trim().replace(/^#/, '');
    if (f.startsWith('d=')) f = f.slice(2);
    if (!f.startsWith('v1.')) throw new Error('formato desconhecido');
    const bytes = b64urlToBytes(f.slice(3));
    const raw = await pipe(bytes, new DecompressionStream('deflate-raw'));
    return parseJson(new TextDecoder().decode(raw));
  }

  async function encodeFragment(snap) {
    const raw = new TextEncoder().encode(toJson(snap));
    const z = await pipe(raw, new CompressionStream('deflate-raw'));
    return 'v1.' + bytesToB64url(z);
  }

  function imageUrl(item) {
    if (item.image) {
      if (/^\d+$/.test(item.image)) return 'https://images.ygoprodeck.com/images/cards_small/' + item.image + '.jpg';
      if (/^https:\/\//.test(item.image)) return item.image;
    }
    const id = item.cardId || '';
    if (item.game === 'POKEMON') {
      const k = id.lastIndexOf('-');
      if (k > 0) return 'https://images.pokemontcg.io/' + id.slice(0, k) + '/' + id.slice(k + 1) + '.png';
    }
    if (item.game === 'DIGIMON' && id) return 'https://world.digimoncard.com/images/cardlist/card/' + id + '.png';
    return null;
  }

  const api = { decodeFragment, encodeFragment, imageUrl, parseJson, toJson };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CardVaultCodec = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
