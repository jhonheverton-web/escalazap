/* Escala Zap — núcleo: utilidades, API, shell e conversas */
const HOOK = 'https://n8n-7nyi.srv1956981.hstgr.cloud/webhook/';
const API = HOOK + 'zap/api';
const MEDIA = HOOK + 'zap/m?id=';
const S = { tk: localStorage.getItem('zap_tk') || '', me: null, ws: null, insts: [], users: [], flows: [], tags: [], chats: new Map(), msgs: {}, cur: null, maxid: 0, view: 'chats', filtro: 'tudo', busca: '', unread: 0 };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = {
  chat: 'M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.38 5.06L2 22l5.06-1.33A9.96 9.96 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.6 0-3.1-.43-4.39-1.18l-.31-.18-3.01.79.8-2.93-.2-.32A7.95 7.95 0 0 1 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z',
  kanban: 'M3 5v14h18V5H3zm5 12H5V7h3v10zm5 0h-3V7h3v10zm6 0h-4V7h4v10z',
  people: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  flow: 'M22 11V3h-7v3H9V3H2v8h7V8h2v10h4v3h7v-8h-7v3h-2V8h2v3z',
  bolt: 'M7 2v11h3v9l7-12h-4l4-8z',
  mega: 'M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z',
  phone: 'M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z',
  chart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
  money: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', minus: 'M19 13H5v-2h14v2z',
  back: 'M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  clip: 'M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z',
  mic: 'M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z',
  send: 'M1.101 21.757 23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  dcheck: 'M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z',
  clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  video: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z',
  doc: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
  headset: 'M12 3a9 9 0 0 0-9 9v7c0 1.1.9 2 2 2h4v-8H5v-1c0-3.87 3.13-7 7-7s7 3.13 7 7v1h-4v8h4c1.1 0 2-.9 2-2v-7a9 9 0 0 0-9-9z',
  tag: 'M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z', play: 'M8 5v14l11-7z',
  user: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  moon: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
  logout: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
  help: 'M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z',
  split: 'M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4zm-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3z',
  timer: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z',
  dots: 'M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  http: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  ai: 'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z',
  flag: 'M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z',
  shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  vari: 'M4 7v2c0 .55-.45 1-1 1H2v4h1c.55 0 1 .45 1 1v2c0 1.65 1.35 3 3 3h3v-2H7c-.55 0-1-.45-1-1v-2c0-1.3-.84-2.42-2-2.83v-.34C5.16 11.42 6 10.3 6 9V7c0-.55.45-1 1-1h3V4H7C5.35 4 4 5.35 4 7zm17 3c-.55 0-1-.45-1-1V7c0-1.65-1.35-3-3-3h-3v2h3c.55 0 1 .45 1 1v2c0 1.3.84 2.42 2 2.83v.34c-1.16.41-2 1.52-2 2.83v2c0 .55-.45 1-1 1h-3v2h3c1.65 0 3-1.35 3-3v-2c0-.55.45-1 1-1h1v-4h-1z',
  funnel: 'M4.25 5.61C6.27 8.2 10 13 10 13v6c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-6s3.72-4.8 5.74-7.39A.998.998 0 0 0 18.95 4H5.04c-.83 0-1.3.95-.79 1.61z',
  bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
  start: 'M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
  menu: 'M12 7a2 2 0 1 0-.001-4.001A2 2 0 0 0 12 7zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 12 9zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 12 15z',
  info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
  save: 'M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z',
  ham: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  center: 'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm-7 7H3v4c0 1.1.9 2 2 2h4v-2H5v-4zM5 5h4V3H5c-1.1 0-2 .9-2 2v4h2V5zm14-2h-4v2h4v4h2V5c0-1.1-.9-2-2-2zm0 16h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4z',
  biz: 'M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z',
  refresh: 'M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  upload: 'M5 20h14v-2H5v2zm0-10h4v6h6v-6h4l-7-7-7 7z', download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  filter: 'M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z',
  qr: 'M3 11h8V3H3v8zm2-6h4v4H5V5zm-2 16h8v-8H3v8zm2-6h4v4H5v-4zm8-12v8h8V3h-8zm6 6h-4V5h4v4zm0 10h2v2h-2zm-6-6h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm2 2h2v2h-2zm2-2h2v2h-2zm0-4h2v2h-2zm2 2h2v2h-2z',
  newchat: 'M19.005 3.175H4.674C3.642 3.175 3 3.789 3 4.821V21.02l3.544-3.514h12.461c1.033 0 2.064-1.06 2.064-2.093V4.821c-.001-1.032-1.032-1.646-2.064-1.646zm-4.989 9.869H7.041V11.1h6.975v1.944zm3-4H7.041V7.1h9.975v1.944z',
};
const I = (n, s = 24, st = '') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" style="${st}"><path d="${P[n] || ''}"/></svg>`;
function toast(t, ms = 2600) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms) }
async function api(op, data = {}, tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const ac = new AbortController(); const to = setTimeout(() => ac.abort(), op === 'upload' || op === 'send' ? 90000 : 30000);
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ op, tk: S.tk }, data)), signal: ac.signal }).finally(() => clearTimeout(to));
      const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null } catch (e) { j = null }
      if (j && j.erro === 'auth' && op !== 'login') { sair(true); throw new Error('Sessão expirada') }
      if (r.status >= 500 && i < tries - 1) { await new Promise(r => setTimeout(r, 800)); continue }
      return j;
    } catch (e) { if (e.message === 'Sessão expirada') throw e; if (i === tries - 1) throw new Error(e.name === 'AbortError' || /fetch/i.test(e.message) ? 'Sem conexão com o servidor, tente de novo' : e.message); await new Promise(r => setTimeout(r, 800)) }
  }
}
function mediaUrl(m) { return !m ? '' : (/^https?:/.test(m) ? m : MEDIA + encodeURIComponent(m)) }
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms) } };
function d0(x) { const d = new Date(x); d.setHours(0, 0, 0, 0); return d }
function fmtH(x) { const d = new Date(x); return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }
function fmtLista(x) {
  if (!x) return ''; const d = new Date(x), hoje = d0(Date.now()), dd = d0(x), dif = (hoje - dd) / 864e5;
  if (dif < 1) return fmtH(x); if (dif < 2) return 'Ontem';
  if (dif < 7) return d.toLocaleDateString('pt-BR', { weekday: 'long' }); return d.toLocaleDateString('pt-BR')
}
function fmtDia(x) { const dif = (d0(Date.now()) - d0(x)) / 864e5; if (dif < 1) return 'Hoje'; if (dif < 2) return 'Ontem'; if (dif < 7) return new Date(x).toLocaleDateString('pt-BR', { weekday: 'long' }); return new Date(x).toLocaleDateString('pt-BR') }
function fmtNum(n) { n = String(n || '').replace(/\D/g, ''); if (n.startsWith('55') && n.length >= 12) { const dd = n.slice(2, 4), r = n.slice(4); return '+55 ' + dd + ' ' + (r.length === 9 ? r.slice(0, 5) + '-' + r.slice(5) : r.slice(0, 4) + '-' + r.slice(4)) } return n ? '+' + n : '' }
function nomeC(c) { return c.nome || (String(c.jid || '').endsWith('@g.us') ? '👥 Grupo' : fmtNum(c.numero)) || c.jid }
const ehGrupo = c => String((c && c.jid) || '').endsWith('@g.us');
function avatar(c, cls = '') { const f = c && c.foto; return f ? `<div class="av ${cls}" style="background-image:url('${esc(f)}')"></div>` : `<div class="av ${cls}">${I('user', cls === 'g' ? 150 : cls === 'p' ? 28 : 34, 'color:#fff;opacity:.95;margin-top:' + (cls === 'g' ? 30 : 8) + 'px')}</div>` }
function fileB64(f) { return new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = err; r.readAsDataURL(f) }) }
/*ZAP-IMG: qualquer formato de imagem vira JPEG (HEIC/TIFF por biblioteca, carregada só quando precisa)*/
const EXT_IMG = /\.(jpe?g|jfif|pjpeg|pjp|png|apng|webp|gif|bmp|dib|ico|cur|avif|heic|heif|hif|tiff?|svg)$/i;
const ACC_IMG = 'image/*,.jfif,.bmp,.ico,.avif,.heic,.heif,.hif,.tif,.tiff,.svg';
const ehImg = f => /^image\//.test(f.type) || ((!f.type || f.type === 'application/octet-stream') && EXT_IMG.test(f.name || ''));
const _libs = {};
function lib(u) { return _libs[u] = _libs[u] || new Promise((ok, err) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete _libs[u]; s.remove(); err(new Error('Falha ao carregar o conversor de imagem, tente de novo')) }; document.head.appendChild(s) }) }
function lerImg(blob) { return new Promise(ok => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => ok(i); i.onerror = () => { URL.revokeObjectURL(u); ok(null) }; i.src = u }) }
async function compImg(file, max = 1600, q = .82) {
  const h8 = new Uint8Array(await file.slice(0, 32).arrayBuffer()), asc = String.fromCharCode(...h8);
  const jpg = h8[0] === 0xFF && h8[1] === 0xD8, tiff = asc.startsWith('II*\0') || asc.startsWith('MM\0*'), heic = asc.slice(4, 8) === 'ftyp' && /hei|hev|hex|mif1|msf1/.test(asc.slice(8)) && !/avi[fs]/.test(asc.slice(8));
  const nome = (file.name || 'foto').replace(/\.\w+$/, '') + '.jpg';
  if (jpg && file.size < 400000) return file.type === 'image/jpeg' ? file : new File([file], nome, { type: 'image/jpeg' });
  let src = file;
  if (/svg/.test(file.type) || /\.svg$/i.test(file.name || '')) src = new Blob([file], { type: 'image/svg+xml' });
  let img = await lerImg(src);
  if (!img && heic) { await lib('lib/heic.js'); const b = await HeicTo({ blob: file, type: 'image/jpeg', quality: .92 }).catch(() => null); if (b) img = await lerImg(b) }
  if (!img && tiff) {
    await lib('lib/pako.js'); await lib('lib/utif.js');
    try { const buf = await file.arrayBuffer(), p = UTIF.decode(buf).find(x => x.t256); UTIF.decodeImage(buf, p); const px = UTIF.toRGBA8(p); img = document.createElement('canvas'); img.width = p.width; img.height = p.height; img.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), p.width, p.height), 0, 0) } catch (e) { img = null }
  }
  if (!img) return null;
  let w = img.width || 1024, h = img.height || 1024; const k = Math.min(1, max / Math.max(w, h)); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
  const b = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', q)); return b && new File([b], nome, { type: 'image/jpeg' })
}
async function subir(file, doc) {
  if (ehImg(file)) { const c = await compImg(file); if (c) file = c; else if (!doc) throw new Error('Não consegui abrir essa imagem (arquivo corrompido ou formato desconhecido)') }
  if (file.size > 11.5 * 1024 * 1024) throw new Error('Arquivo maior que 11 MB');
  const b64 = await fileB64(file);
  const r = await api('upload', { b64, mime: file.type || 'application/octet-stream', nome: file.name || 'arquivo' }, 1);
  if (!r || !r.id) throw new Error('Falha no upload');
  return { id: r.id, mime: file.type, nome: file.name, tipo: tipoDe(file.type) };
}
function tipoDe(m) { m = m || ''; return m.startsWith('image/') ? 'imagem' : m.startsWith('video/') ? 'video' : m.startsWith('audio/') ? 'audio' : 'documento' }
function modal(titulo, corpo, botoes = [], cls = '') {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box ${cls}"><div class="mh2"><span>${titulo}</span><button class="ic" data-x>${I('close')}</button></div><div class="mb"></div><div class="mf"></div></div>`;
  const mb = $('.mb', m); if (typeof corpo === 'string') mb.innerHTML = corpo; else mb.appendChild(corpo);
  const fechar = () => { m.remove(); m.onclose && m.onclose() };
  botoes.forEach(b => { const e = document.createElement('button'); e.className = 'btn ' + (b.cls || ''); e.innerHTML = b.t; e.onclick = async () => { if (b.f) { e.disabled = true; try { const r = await b.f(m); if (r !== false) fechar() } catch (x) { toast(x.message || 'Erro') } e.disabled = false } else fechar() }; $('.mf', m).appendChild(e) });
  $('[data-x]', m).onclick = fechar; m.addEventListener('mousedown', e => { if (e.target === m) fechar() });
  document.body.appendChild(m); m.fechar = fechar; return m;
}
function confirma(txt, ok = 'Confirmar', perigo = true) { return new Promise(res => { const m = modal('Confirmar', `<p style="color:var(--txt2);line-height:1.5">${txt}</p>`, [{ t: 'Cancelar', cls: 'sec', f: () => res(false) }, { t: ok, cls: perigo ? 'perigo' : '', f: () => res(true) }]); m.onclose = () => res(false) }) }
let audioCtx;
function bip() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.connect(g); g.connect(audioCtx.destination); o.frequency.value = 880; g.gain.setValueAtTime(.08, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + .25); o.start(); o.stop(audioCtx.currentTime + .25) } catch (e) { } }
function sw(checked, id = '') { return `<label class="sw"><input type="checkbox" ${checked ? 'checked' : ''} ${id ? 'id="' + id + '"' : ''}><span></span></label>` }
const isAdm = () => S.me && (S.me.papel === 'admin' || S.me.papel === 'super');
const etapas = () => (S.ws && S.ws.cfg && S.ws.cfg.etapas && S.ws.cfg.etapas.length) ? S.ws.cfg.etapas : ['Novo', 'Em atendimento', 'Qualificado', 'Fechado', 'Perdido'];

/* ---------- login ---------- */
if (localStorage.getItem('zap_dark') === '1' || (localStorage.getItem('zap_dark') == null && matchMedia('(prefers-color-scheme: dark)').matches)) document.body.classList.add('dark');
$('#fLogin').onsubmit = async e => {
  e.preventDefault(); const b = $('#lBtn'); b.disabled = true; b.textContent = 'Entrando...'; $('#lErro').textContent = '';
  try {
    const r = await api('login', { login: $('#lUser').value, senha: $('#lPass').value });
    if (!r || !r.token) throw new Error(r && r.erro ? 'Usuário ou senha incorretos' : 'Servidor instável, tente de novo em alguns segundos');
    zeraEstado(); Object.keys(localStorage).filter(k => k.startsWith('zc_')).forEach(k => localStorage.removeItem(k)); S.tk = r.token; localStorage.setItem('zap_tk', S.tk); await iniciar();
  } catch (x) { $('#lErro').textContent = x.message || 'Erro ao entrar' }
  b.disabled = false; b.textContent = 'Entrar';
};
/*ZAP-ISOLA*/function zeraEstado() { clearInterval(S._sync); clearTimeout(S._sync); S._ger = (S._ger || 0) + 1; S.me = null; S.ws = null; S.insts = []; S.users = []; S.flows = []; S.tags = []; S.chats = new Map(); S.msgs = {}; S.cur = null; S.maxid = 0; S._lista = []; S.busca = ''; S.filtro = 'tudo'; S.unread = 0; const a = document.getElementById('app'); if (a) a.innerHTML = '' }
function sair(exp) { if (!exp) api('logout').catch(() => { }); zeraEstado(); Object.keys(localStorage).filter(k => k.startsWith('zc_')).forEach(k => localStorage.removeItem(k)); S.tk = ''; localStorage.removeItem('zap_tk'); $('#app').classList.add('hide'); $('#login').classList.remove('hide'); clearInterval(S._sync); if (exp) toast('Faça login novamente') }
const cacheK = k => 'zc_' + k + '_' + String(S.tk || '').slice(0, 12);
const cacheGet = k => { try { return JSON.parse(localStorage.getItem(cacheK(k)) || 'null') } catch (e) { return null } };
const cacheSet = (k, v) => { try { localStorage.setItem(cacheK(k), JSON.stringify(v)) } catch (e) { } };
function aplicaBoot(r) { S.me = r.me; S.ws = r.ws; S.insts = r.insts || []; S.users = r.users || []; S.flows = r.flows || []; S.tags = r.tags || [] }
async function boot() {
  const r = await api('boot', {}, 4); if (!r || !r.me) throw new Error(r && r.erro === 'auth' ? 'auth' : 'servidor'); cacheSet('boot', r);
  S.me = r.me; S.ws = r.ws; S.insts = r.insts || []; S.users = r.users || []; S.flows = r.flows || []; S.tags = r.tags || [];
  if (!S.maxid) S.maxid = r.maxid || 0;
  /*ZAP-CONTATOS*/ setTimeout(() => puxaContatos(), 1500);
}
async function iniciar() {
  if (location.hash.startsWith('#qr=')) return paginaQR();
  if (!S.tk) { $('#login').classList.remove('hide'); return }
  const cb = cacheGet('boot'), cc = cacheGet('chats');
  if (cb && cb.me) {
    aplicaBoot(cb); if (Array.isArray(cc)) { cc.forEach(c => S.chats.set(c.id, c)); S._lista = cc.map(c => c.id) }
    boot().then(() => { if (S.view === 'conexoes' || S.view === 'fluxos') ir(S.view) }).catch(e => { if (e.message === 'auth') { $('#app').classList.add('hide'); $('#login').classList.remove('hide') } });
  } else { try { await boot() } catch (e) { if (e.message === 'Sessão expirada' || e.message === 'auth') { $('#login').classList.remove('hide'); return } toast('Conectando...', 2000); setTimeout(iniciar, 2000); return } }
  $('#login').classList.add('hide'); $('#app').classList.remove('hide'); window._tApp = Math.round(performance.now());
  const h = location.hash.replace('#', ''); ir(VIEWS[h] ? h : 'chats');
  setTimeout(() => { if (typeof preFluxos === 'function') preFluxos() }, 1200);
  clearInterval(S._sync); clearTimeout(S._sync); /*ZAP-RAPIDO*/ const ger = S._ger = (S._ger || 0) + 1; const laco = async () => { if (S._ger !== ger || !S.tk) return; await sync(); if (S._ger === ger) S._sync = setTimeout(laco, document.hidden ? 4000 : $('#editor') ? 8000 : S.view === 'chats' ? 700 : 3000) }; laco();
  if (!S._vis) { S._vis = 1; document.addEventListener('visibilitychange', () => { if (!document.hidden && S.tk) { S.unread = 0; titulo(); sync() } }) }
}
function titulo() { const n = [...S.chats.values()].reduce((a, c) => a + (c.nao_lidas || 0), 0); document.title = (n ? '(' + n + ') ' : '') + 'Escala Zap'; const b = $('#rail [data-v=chats] .badge'); if (b) { b.textContent = n > 99 ? '99+' : n; b.classList.toggle('hide', !n) } }

/* ---------- shell ---------- */
const VIEWS = {
  chats: { n: 'Conversas', i: 'chat' }, kanban: { n: 'Funil (Kanban)', i: 'kanban' }, vendas: { n: 'Vendas', i: 'money' }, contatos: { n: 'Contatos', i: 'people' },
  fluxos: { n: 'Chatbots e fluxos', i: 'flow' }, automacoes: { n: 'Automações', i: 'bolt' }, disparos: { n: 'Disparos', i: 'mega' },
  conexoes: { n: 'Conexões (números)', i: 'phone' }, painel: { n: 'Painel', i: 'chart' }, config: { n: 'Configurações', i: 'gear' }, clientes: { n: 'Clientes', i: 'biz' },
};
function rail() {
  const vs = Object.keys(VIEWS).filter(v => v !== 'clientes' || (S.me && S.me.papel === 'super'));
  const mob = ['chats', 'kanban', 'vendas', 'fluxos', 'conexoes'];
  return `<nav id="rail"><img class="logo" src="logo.svg" alt="">${vs.map(v => `<button data-v="${v}" class="${S.view === v ? 'on' : ''} ${mob.includes(v) ? '' : 'so-desk'}" title="${VIEWS[v].n}">${I(VIEWS[v].i)}${v === 'chats' ? '<span class="badge hide"></span>' : ''}<span class="tip">${VIEWS[v].n}</span></button>`).join('')}
  <button class="so-mob" data-v="mais" title="Mais">${I('ham')}</button><div class="sp"></div>
  <button data-dark title="Tema">${I('moon')}<span class="tip">Tema claro/escuro</span></button>
  <button data-v="config" title="Perfil" class="so-desk"><div class="av p" style="width:32px;height:32px;background:#00a884;font-size:14px">${esc((S.me && S.me.nome || '?')[0].toUpperCase())}</div><span class="tip">${esc(S.me && S.me.nome)}</span></button></nav>`
}
function ir(v) {
  if (v === 'mais') { return maisMob() }
  S.view = v; history.replaceState(null, '', '#' + v);
  const app = $('#app'); app.className = '';
  app.innerHTML = rail() + '<div id="view" style="flex:1;display:flex;min-width:0;min-height:0"></div>';
  $$('#rail [data-v]').forEach(b => b.onclick = () => ir(b.dataset.v));
  $('#rail [data-dark]').onclick = () => { document.body.classList.toggle('dark'); localStorage.setItem('zap_dark', document.body.classList.contains('dark') ? '1' : '0') };
  VIEWS[v].r ? VIEWS[v].r($('#view')) : (window['pg_' + v] || pg_chats)($('#view'));
  titulo();
}
function maisMob() {
  const vs = ['contatos', 'automacoes', 'disparos', 'painel', 'config'].concat(S.me && S.me.papel === 'super' ? ['clientes'] : []);
  const m = modal('Menu', `<div>${vs.map(v => `<div class="linha-acao v" data-v="${v}" style="border-radius:10px">${I(VIEWS[v].i)} ${VIEWS[v].n}</div>`).join('')}<div class="linha-acao" data-sair style="border-radius:10px">${I('logout')} Sair</div></div>`);
  $$('[data-v]', m).forEach(e => e.onclick = () => { m.fechar(); ir(e.dataset.v) }); $('[data-sair]', m).onclick = () => { m.fechar(); sair() };
}
function pgHead(t, extra = '') { return `<div class="pg-h"><h2>${t}</h2>${extra}</div>` }

/* ---------- sync ---------- */
let syncing = false;
async function sync() {
  if (syncing || !S.tk || document.hidden && Date.now() - (S._ls || 0) < 15000) return; syncing = true; S._ls = Date.now();
  try {
    const tk0 = S.tk; const r = await api('sync', { since: S.maxid }, 1); if (!r || !r.msgs || S.tk !== tk0) return;
    let novaIn = false;
    (r.contacts || []).forEach(c => { const o = S.chats.get(c.id); if (S.cur === c.id && !document.hidden) c.nao_lidas = 0; S.chats.set(c.id, Object.assign(o || {}, c)) });
    (r.msgs || []).forEach(m => {
      S.maxid = Math.max(S.maxid, m.id);
      const arr = S.msgs[m.contact_id];
      if (arr) { const k = arr.findIndex(x => x.id === m.id || (x._tmp && m.dir === 'out' && x.texto === m.texto && x.tipo === m.tipo && !x.id_real)); if (k >= 0) { arr[k] = m } else arr.push(m) }
      if (m.dir === 'in' && (m.contact_id !== S.cur || document.hidden)) novaIn = true;
    });
    (r.upd || []).forEach(u => { for (const k in S.msgs) { const x = S.msgs[k].find(m => m.id === u.id); if (x) x.status = u.status } });
    /*ZAP-HIST*/ if (r.insts) { const antes = JSON.stringify(S.insts.map(i => [i.id, i.status])); const ids = new Set(r.insts.map(i => i.id)); S.insts = S.insts.filter(i => ids.has(i.id)); r.insts.forEach(i => { const o = S.insts.find(x => x.id === i.id); if (o) Object.assign(o, i); else S.insts.push(i) }); if (antes !== JSON.stringify(S.insts.map(i => [i.id, i.status])) && S.view === 'conexoes' && !document.querySelector('.modal')) pg_conexoes($('#view'));
    if (antes !== JSON.stringify(S.insts.map(i => [i.id, i.status])) && !S.cur && S.view === 'chats') { const b = document.querySelector('#main .bem [data-escqr]'); if (b && !semConexao()) b.remove(); if (S.insts.some(i => i.status === 'open')) puxaContatos(true) } }
    if ((r.contacts || []).length >= 20 || (S.chats.size === 0 && (r.contacts || []).length)) { carregarChats(); S.maxid = Math.max(S.maxid, ...(r.msgs || []).map(m => m.id)) }
    if (novaIn) { bip(); if (document.hidden) S.unread++ }
    if (S.cur && (r.msgs || []).some(m => m.contact_id === S.cur)) { if (!document.hidden) api('msgs', { cid: S.cur, before: 1 }).catch(() => { }); renderMsgs(true) }
    if (S.view === 'chats' && ((r.contacts || []).length || (r.msgs || []).length)) renderLista();
    else if ((r.upd || []).length && S.cur) renderMsgs(false, true);
    titulo();
  } catch (e) { } finally { syncing = false }
}

/* ---------- conversas ---------- */
function pg_chats(v) {
  v.innerHTML = `<aside id="side"><div class="side-h"><h2 class="verde">Conversas</h2><div><button class="ic" id="bNovo" title="Nova conversa">${I('newchat')}</button><button class="ic" id="bFiltro" title="Filtrar">${I('filter')}</button></div></div>
  <div class="busca"><div class="box">${I('search', 20)}<input id="busca" placeholder="Pesquisar ou começar uma nova conversa" value="${esc(S.busca)}"></div></div>
  <div class="chips" id="chips"></div><div id="lista"><div class="vazio"><div class="spin" style="margin:auto"></div></div></div></aside>
  <main id="main" class="chat"><div class="bem"><img src="logo.svg" width="96" height="96" alt=""><h1>Escala Zap</h1><p>Responda seus clientes, deixe os chatbots trabalharem por você e acompanhe tudo em um só lugar.<br>Conecte quantos números quiser em <b>Conexões</b>.</p>${semConexao() ? '<button class="btn" data-escqr style="margin-top:18px">Escanear QR Code do WhatsApp</button>' : ''}
  <p style="margin-top:24px;font-size:13px">🔒 Mensagens salvas com segurança no seu CRM</p></div></main><aside id="drawer" class="hide"></aside>`;
  $('#busca').oninput = debounce(e => { S.busca = e.target.value; carregarChats() }, 350);
  $('#bNovo').onclick = novaConversa;
  $('#bFiltro').onclick = () => { S.filtro = S.filtro === 'naolidas' ? 'tudo' : 'naolidas'; carregarChats() };
  renderChips(); carregarChats();
  if (S.cur && S.chats.get(S.cur)) abrirChat(S.cur);
}
function renderChips() {
  const fs = [['tudo', 'Tudo'], ['naolidas', 'Não lidas'], ['bot', 'Bot pausado']].concat(etapas().map(e => ['e:' + e, e])).concat((S.tags || []).map(t => ['t:' + t, '#' + t]));
  if (S.insts.length > 1) S.insts.forEach(i => fs.push(['i:' + i.nome, '📱 ' + (i.rotulo || i.numero)]));
  $('#chips').innerHTML = fs.map(([k, n]) => `<button class="chip ${S.filtro === k ? 'on' : ''}" data-f="${esc(k)}">${esc(n)}</button>`).join('');
  $$('#chips .chip').forEach(b => b.onclick = () => { S.filtro = b.dataset.f; renderChips(); carregarChats() });
}
async function carregarChats() {
  if (S.chats.size && S.filtro === 'tudo' && !S.busca) renderLista();
  const f = S.filtro, q = { q: S.busca };
  if (f === 'naolidas') q.naolidas = true; if (f.startsWith('e:')) q.etapa = f.slice(2); if (f.startsWith('t:')) q.tag = f.slice(2); if (f.startsWith('i:')) q.inst = f.slice(2);
  try { const tk0 = S.tk; const r = await api('chats', q); if (Array.isArray(r) && S.tk === tk0) { if (!S.busca && f === 'tudo') { S.chats.clear(); cacheSet('chats', r.slice(0, 300)) } r.forEach(c => S.chats.set(c.id, Object.assign(S.chats.get(c.id) || {}, c))); S._lista = r.map(c => c.id) } } catch (e) { }
  renderLista();
}
function filtraLocal(c) {
  const f = S.filtro;
  if (f === 'naolidas' && !c.nao_lidas) return false; if (f === 'bot' && !c.bot_pausado) return false;
  if (f.startsWith('e:') && c.etapa !== f.slice(2)) return false; if (f.startsWith('t:') && !(c.tags || []).includes(f.slice(2))) return false;
  if (f.startsWith('i:') && c.inst !== f.slice(2)) return false;
  if (S.busca) { const b = S.busca.toLowerCase(); if (!(String(c.nome || '').toLowerCase().includes(b) || String(c.numero || '').includes(b))) return false }
  return true
}
function renderLista() {
  const el = $('#lista'); if (!el) return;
  const cs = [...S.chats.values()].filter(filtraLocal).sort((a, b) => new Date(b.ultima_em || 0) - new Date(a.ultima_em || 0));
  if (!cs.length) { el.innerHTML = `<div class="vazio">${S.busca ? 'Nenhuma conversa encontrada.<br><br><button class="btn peq" id="bNovaB">Conversar com ' + esc(S.busca) + '</button>' : 'Nenhuma conversa ainda.<br>Quando alguém mandar mensagem para o seu número, aparece aqui.'}</div>`; const nb = $('#bNovaB'); if (nb) nb.onclick = () => novaConversa(S.busca); return }
  el.innerHTML = cs.slice(0, 400).map(c => `<div class="item ${c.id === S.cur ? 'on' : ''} ${c.nao_lidas ? 'unread' : ''}" data-id="${c.id}">${avatar(c)}<div class="meio">
   <div class="l1"><span class="nm">${esc(nomeC(c))}</span><span class="hr">${fmtLista(c.ultima_em)}</span></div>
   <div class="l2"><span class="ul">${c.bot_pausado ? '<span class="tg bot">bot pausado</span>' : ''}${(c.tags || []).slice(0, 2).map(t => `<span class="tg">${esc(t)}</span>`).join('')}${esc(c.ultima || '')}</span>${c.nao_lidas ? `<span class="bd">${c.nao_lidas}</span>` : ''}</div></div></div>`).join('');
  $$('.item', el).forEach(i => i.onclick = () => abrirChat(+i.dataset.id));
  /*ZAP-FOTOS*/ clearTimeout(S._ft); S._ft = setTimeout(() => puxaFotos(cs.slice(0, 60)), 800);
}
async function abrirChat(id) {
  S.cur = id; const c = S.chats.get(id); if (!c) return; c.nao_lidas = 0;
  $('#app').classList.add('chat-open'); renderLista(); titulo();
  const etp = etapas(); if (c.etapa && !etp.includes(c.etapa)) etp.push(c.etapa);
  $('#main').innerHTML = `<div class="wall"></div><header class="mh"><button class="ic so-mob" id="bVolta">${I('back')}</button>${avatar(c, 'p')}<div class="inf" id="bInfo"><div class="nm">${esc(nomeC(c))}</div><div class="sub">${ehGrupo(c) ? 'Grupo do WhatsApp' : esc(fmtNum(c.numero))}${c.inst && S.insts.length > 1 ? ' · via ' + esc((S.insts.find(i => i.nome === c.inst) || {}).rotulo || '') : ''}</div></div>
   <select id="selEtapa" class="so-desk" title="Etapa do funil">${etp.map(e => `<option ${e === c.etapa ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select>
   <button class="pill ${c.bot_pausado ? 'on' : ''}" id="bBot" title="Liga/desliga o robô para este contato">${I(c.bot_pausado ? 'pause' : 'ai', 16)} <span>${c.bot_pausado ? 'Bot pausado' : 'Bot ativo'}</span></button>
   <button class="ic" id="bMenu" title="Mais opções">${I('menu')}</button></header>
   <div id="msgs">${S.msgs[id] ? '' : '<div class="spin" style="margin:auto"></div>'}</div>
   <footer class="compose" id="compose"><button class="ic" id="bAnexo" title="Anexar">${I('clip')}</button><div class="in"><textarea id="txt" rows="1" placeholder="${innerWidth < 760 ? "Mensagem" : "Digite uma mensagem  ( / = respostas rápidas )"}"></textarea></div><button class="ic" id="bEnv" title="Gravar áudio">${I('mic')}</button></footer>`;
  $('#bVolta').onclick = () => { S.cur = null; $('#app').classList.remove('chat-open'); renderLista() };
  $('#bInfo').onclick = () => abrirDrawer(c);
  $('#selEtapa').onchange = e => salvarContato(c, { etapa: e.target.value });
  $('#bBot').onclick = () => salvarContato(c, { bot_pausado: !c.bot_pausado, parar_fluxos: !c.bot_pausado }).then(() => abrirChat(c.id));
  $('#bMenu').onclick = () => menuChat(c);
  $('#bAnexo').onclick = menuAnexo;
  const tx = $('#txt');
  tx.oninput = () => { tx.style.height = '22px'; tx.style.height = Math.min(120, tx.scrollHeight) + 'px'; $('#bEnv').innerHTML = tx.value.trim() ? I('send') : I('mic'); $('#bEnv').title = tx.value.trim() ? 'Enviar' : 'Gravar áudio'; rapidas(tx) };
  tx.onkeydown = e => {
    const rp = $('.rapidas'); if (rp && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key)) { const it = $$('div', rp); let k = it.findIndex(x => x.classList.contains('on')); if (e.key === 'ArrowDown') k = Math.min(it.length - 1, k + 1); else if (e.key === 'ArrowUp') k = Math.max(0, k - 1); else { e.preventDefault(); it[Math.max(0, k)] && it[Math.max(0, k)].click(); return } it.forEach((x, i) => x.classList.toggle('on', i === k)); e.preventDefault(); return }
    if (e.key === 'Enter' && !e.shiftKey && innerWidth > 760) { e.preventDefault(); enviarTexto() }
  };
  $('#bEnv').onclick = () => tx.value.trim() ? enviarTexto() : gravar();
  if (innerWidth > 760) tx.focus();
  if (!$('#drawer').classList.contains('hide')) abrirDrawer(c);
  if (S.msgs[id]) renderMsgs(true);
  try { const ms = await api('msgs', { cid: id }); if (S.cur !== id) return; if (Array.isArray(ms)) S.msgs[id] = ms; else throw new Error('srv') } catch (e) { if (S.cur !== id) return; if (!S.msgs[id]) { const el = $('#msgs'); if (el) el.innerHTML = '<div class="dia" style="text-transform:none">Carregando... servidor lento, tentando de novo</div>'; setTimeout(() => { if (S.cur === id) abrirChat(id) }, 3000); return } }
  renderMsgs(true);
}
function bolha(m, prev) {
  const o = m.dir === 'out'; const first = !prev || prev.dir !== m.dir || (new Date(m.criado) - new Date(prev.criado)) > 6e5;
  let corpo = ''; const u = mediaUrl(m.media);
  if (m.media) {
    if (m.tipo === 'imagem') corpo += `<img src="${esc(u)}" loading="lazy" onclick="window.open(this.src)">`;
    else if (m.tipo === 'video') corpo += `<div class="vid" data-v="${esc(u)}" style="width:260px;height:180px;border-radius:8px">${I('play', 46)}</div>`;
    else if (m.tipo === 'bolinha') corpo += `<div class="vid" data-v="${esc(u)}" data-b="1" style="width:220px;height:220px;border-radius:50%">${I('play', 46)}</div>`;
    else if (m.tipo === 'audio') corpo += `<audio src="${esc(u)}" controls preload="none"></audio>`;
    else corpo += `<a class="doc" href="${esc(u)}" target="_blank">${I('doc', 30, 'color:#7f66ff')}<span>${esc(m.texto || 'Documento')}</span></a>`;
  } else if (m.tipo !== 'texto' && !m.texto) corpo += `<i style="color:var(--txt2)">${{ imagem: '📷 Foto', video: '🎥 Vídeo', bolinha: '⚪ Vídeo bolinha', audio: '🎤 Áudio', documento: '📄 Documento' }[m.tipo] || 'Mídia'}</i>`;
  let txt = (m.tipo === 'documento' && m.media) ? '' : (m.texto || '');
  const bts = []; txt = txt.replace(/\n*^🔘 (.+?) → (https?:\/\/\S+)$/gm, (_, t, u) => { bts.push([t, u]); return '' }).trimEnd();
  const btH = bts.length ? '<div class="mbts">' + bts.map(([t, u]) => `<a class="mbt" href="${esc(u)}" target="_blank" rel="noopener">🔗 ${esc(t)}</a>`).join('') + '</div>' : '';
  const fmt = esc(txt).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, '<i>$1</i>').replace(/~([^~\n]+)~/g, '<s>$1</s>');
  const ck = !o ? '' : m.status === 'erro' ? `<span class="ck erro" title="Não enviada">⚠</span>` : m.status === 'enviando' ? `<span class="ck cinza">${I('clock', 14)}</span>` : `<span class="ck">${I('dcheck', 16)}</span>`;
  const org = o && first && m.origem ? `<span class="org">${m.origem === 'bot' ? '🤖 Robô' : m.origem === 'celular' ? '📱 Celular' : esc(m.origem)}</span>` : '';
  const aut = !o && m.autor && (first || !prev || prev.autor !== m.autor) ? `<span class="org" style="color:#00a884;font-weight:600">${esc(m.autor)}</span>` : '';
  return `<div class="m ${o ? 'o' : 'i'} ${first ? 'first' : ''}" data-id="${m.id || ''}">${org}${aut}${corpo}${fmt}<span class="meta">${fmtH(m.criado)}${ck}</span>${btH}</div>`;
}
function renderMsgs(scroll, keep) {
  const el = $('#msgs'); if (!el || !S.cur) return; const ms = S.msgs[S.cur] || [];
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  let h = '', ld = '';
  if (!ms.length) h = `<div class="dia" style="text-transform:none">Nenhuma mensagem ainda. Mande a primeira! 👋</div>`;
  ms.forEach((m, i) => { const dl = fmtDia(m.criado); if (dl !== ld) { h += `<div class="dia">${dl}</div>`; ld = dl } h += bolha(m, ms[i - 1]) });
  if (ms.length >= 80) h = `<button class="dia" id="bMais" style="cursor:pointer;text-transform:none">Carregar mensagens anteriores</button>` + h;
  const st = el.scrollTop, sh = el.scrollHeight; el.innerHTML = h;
  const bm = $('#bMais'); if (bm) bm.onclick = async () => { const ant = await api('msgs', { cid: S.cur, before: ms[0].id }); if (Array.isArray(ant) && ant.length) { S.msgs[S.cur] = ant.concat(ms); const oh = el.scrollHeight; renderMsgs(false, true); el.scrollTop = el.scrollHeight - oh } };
  if ((scroll && nearBottom) || scroll === 'force' || el._first !== S.cur) { el.scrollTop = el.scrollHeight; el._first = S.cur } else if (keep) el.scrollTop = st + (el.scrollHeight - sh) * 0;
}
async function enviar(dados) {
  const c = S.chats.get(S.cur); if (!c) return;
  const tmp = { _tmp: 1, id: 't' + Date.now(), dir: 'out', tipo: dados.tipo || 'texto', texto: dados.texto || null, media: dados.media || null, status: 'enviando', origem: S.me.nome, criado: new Date().toISOString() };
  (S.msgs[c.id] = S.msgs[c.id] || []).push(tmp); renderMsgs('force');
  c.ultima = dados.texto || '[' + (dados.tipo || 'mídia') + ']'; c.ultima_em = tmp.criado; renderLista();
  try {
    const r = await api('send', Object.assign({ cid: c.id }, dados), 1);
    if (!r || r.erro && !r.id) throw new Error(r && r.erro || 'falha');
    const arr = S.msgs[c.id]; const k = arr.indexOf(tmp); const ja = arr.findIndex(x => x.id === r.id);
    if (ja >= 0 && k >= 0) arr.splice(k, 1); else if (k >= 0) arr[k] = r;
    if (r.status === 'erro') toast(/closed|not connected|desconect|connection|instance/i.test(r.erro || '') || !(S.insts || []).some(i => i.status === 'open') ? '⚠ Nenhum WhatsApp conectado. Conecte o número em Conexões.' : 'Não foi possível enviar: ' + (r.erro || 'tente de novo'), 5000);
    if (!c.bot_pausado && ((S.ws.cfg || {}).pausa_humano !== false)) { c.bot_pausado = true; const bb = $('#bBot'); if (bb) { bb.classList.add('on'); bb.innerHTML = I('pause', 16) + ' <span>Bot pausado</span>' } }
  } catch (e) { tmp.status = 'erro'; toast('Falha ao enviar: ' + e.message) }
  renderMsgs('force');
}
function enviarTexto() { const tx = $('#txt'); const t = tx.value.trim(); if (!t) return; tx.value = ''; tx.oninput(); enviar({ tipo: 'texto', texto: t }) }
function rapidas(tx) {
  const old = $('.rapidas'); if (old) old.remove();
  const v = tx.value; if (!v.startsWith('/')) return;
  const q = v.slice(1).toLowerCase(); const rs = ((S.ws.cfg || {}).rapidas || []).filter(r => (r.atalho + ' ' + r.texto).toLowerCase().includes(q));
  if (!rs.length) return;
  const d = document.createElement('div'); d.className = 'rapidas';
  d.innerHTML = rs.map((r, i) => `<div class="${i ? '' : 'on'}"><b>/${esc(r.atalho)}</b> — ${esc(r.texto.slice(0, 120))}</div>`).join('');
  $$('div', d).forEach((e, i) => e.onclick = () => { tx.value = rs[i].texto.replace(/\{\{\s*(primeiro_)?nome\s*\}\}/g, (m, p) => { const n = (S.chats.get(S.cur) || {}).nome || ''; return p ? n.split(' ')[0] : n }); d.remove(); tx.oninput(); tx.focus() });
  $('#main').appendChild(d);
}
function menuAnexo() {
  const old = $('.menu-anexo'); if (old) { old.remove(); return }
  const d = document.createElement('div'); d.className = 'menu-anexo';
  d.innerHTML = `<button data-a="midia"><span class="bol" style="background:#007bfc">${I('image', 18)}</span>Fotos e vídeos</button><button data-a="doc"><span class="bol" style="background:#7f66ff">${I('doc', 18)}</span>Documento</button><button data-a="audio"><span class="bol" style="background:#ff2e74">${I('headset', 18)}</span>Áudio (arquivo)</button><button data-a="fluxo"><span class="bol" style="background:#00a884">${I('flow', 18)}</span>Iniciar fluxo</button>`;
  $('#main').appendChild(d);
  const fi = document.createElement('input'); fi.type = 'file';
  $$('button', d).forEach(b => b.onclick = () => {
    d.remove(); const a = b.dataset.a;
    if (a === 'fluxo') return iniciarFluxoModal([S.cur]);
    fi.accept = a === 'midia' ? ACC_IMG + ',video/*' : a === 'audio' ? 'audio/*' : '*/*'; fi.multiple = a === 'midia';
    fi.onchange = async () => {
      for (const f of fi.files) {
        let leg = '';
        if (fi.files.length === 1 && a !== 'audio') leg = await new Promise(res => { const m = modal('Enviar ' + esc(f.name), `<div class="campo"><label>Legenda (opcional)</label><input id="leg"></div>`, [{ t: 'Cancelar', cls: 'sec', f: () => res(null) }, { t: I('send', 18) + ' Enviar', f: () => res($('#leg').value) }]); m.onclose = () => res(null); setTimeout(() => $('#leg') && $('#leg').focus(), 50) });
        if (leg === null) return;
        toast('Enviando ' + f.name + '...');
        try { const up = await subir(f, a === 'doc'); await enviar({ tipo: a === 'doc' ? 'documento' : up.tipo, media: up.id, mime: up.mime, nome: up.nome, texto: leg || (a === 'doc' ? f.name : '') }) } catch (e) { toast(e.message) }
      }
    }; fi.click();
  });
  setTimeout(() => document.addEventListener('mousedown', function fx(e) { if (!d.contains(e.target)) { d.remove(); document.removeEventListener('mousedown', fx) } }), 10);
}
let rec = null;
async function gravar() {
  if (rec) return;
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { return toast('Permita o acesso ao microfone') }
  const mt = ['audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(st, mt ? { mimeType: mt } : {}); const ch = []; mr.ondataavailable = e => e.data.size && ch.push(e.data);
  rec = { mr, st, t0: Date.now(), cancel: false };
  const cp = $('#compose'); const html = cp.innerHTML;
  cp.innerHTML = `<button class="ic" id="rCan" title="Cancelar">${I('trash')}</button><div class="rec"><span class="ponto"></span><span id="rT">0:00</span><span style="font-size:13px">Gravando...</span></div><button class="ic" id="rOk" style="background:var(--verde);color:#fff">${I('send')}</button>`;
  const tm = setInterval(() => { const s = Math.floor((Date.now() - rec.t0) / 1000); $('#rT').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }, 300);
  const fim = () => { clearInterval(tm); st.getTracks().forEach(t => t.stop()); cp.innerHTML = html; abrirChat(S.cur) };
  mr.onstop = async () => {
    const cancel = rec.cancel; rec = null; fim(); if (cancel || !ch.length) return;
    const tipo = (mr.mimeType || mt || 'audio/webm').split(';')[0]; const ext = tipo.includes('ogg') ? 'ogg' : tipo.includes('mp4') ? 'm4a' : 'webm';
    const f = new File(ch, 'audio.' + ext, { type: tipo });
    try { const up = await subir(f); await enviar({ tipo: 'audio', media: up.id, mime: tipo }) } catch (e) { toast(e.message) }
  };
  $('#rCan').onclick = () => { rec.cancel = true; mr.stop() }; $('#rOk').onclick = () => mr.stop();
  mr.start(250);
}
async function salvarContato(c, d) {
  try { const r = await api('contact_upd', Object.assign({ cid: c.id }, d)); if (r && r.id) { Object.assign(c, r); S.chats.set(c.id, c); (d.tags || []).forEach(t => { if (!S.tags.includes(t)) S.tags.push(t) }); renderLista(); toast('Salvo') } else toast('Não foi possível salvar') } catch (e) { toast(e.message) }
}
function menuChat(c) {
  const m = modal(esc(nomeC(c)), `<div>
   <div class="linha-acao v" data-a="info">${I('info')} Dados do contato</div>
   <div class="linha-acao v" data-a="venda">${I('money')} Registrar venda</div>
   <div class="linha-acao v" data-a="fluxo">${I('flow')} Iniciar fluxo / chatbot</div>
   <div class="linha-acao v" data-a="lida">${I('chat')} Marcar como não lida</div>
   <div class="linha-acao v" data-a="wa">${I('phone')} Abrir no WhatsApp</div>
   ${isAdm() ? `<div class="linha-acao" data-a="del">${I('trash')} Apagar contato e conversa</div>` : ''}</div>`);
  $$('[data-a]', m).forEach(e => e.onclick = async () => {
    m.fechar(); const a = e.dataset.a;
    if (a === 'info') abrirDrawer(c);
    if (a === 'venda') novaVenda(c, () => { if (!$('#drawer').classList.contains('hide')) abrirDrawer(c) });
    if (a === 'fluxo') iniciarFluxoModal([c.id]);
    if (a === 'lida') { S.cur = null; c.nao_lidas = 1; $('#app').classList.remove('chat-open'); renderLista() }
    if (a === 'wa') window.open('https://wa.me/' + c.numero);
    if (a === 'del' && await confirma('Apagar <b>' + esc(nomeC(c)) + '</b> e todas as mensagens do CRM? (não apaga do celular)', 'Apagar')) { await api('contact_del', { cid: c.id }); S.chats.delete(c.id); S.cur = null; ir('chats') }
  });
}
function abrirDrawer(c) {
  const d = $('#drawer'); if (!d) return; d.classList.remove('hide');
  const etp = etapas(); if (c.etapa && !etp.includes(c.etapa)) etp.push(c.etapa);
  const campos = Object.entries(c.campos || {}).filter(([k]) => !k.startsWith('_'));
  d.innerHTML = `<div class="dh"><button class="ic" id="dX">${I('close')}</button>Dados do contato</div><div class="db">
   <div class="sec"><div class="cent">${avatar(c, 'g')}<div class="nome">${esc(nomeC(c))}</div><div class="num">${ehGrupo(c) ? 'Grupo do WhatsApp' : esc(fmtNum(c.numero))}</div></div></div>
   <div class="sec"><div class="campo"><label>Nome</label><input id="dNome" value="${esc(c.nome || '')}"></div>
    <div class="campo"><label>Etapa do funil</label><select id="dEtapa">${etp.map(e => `<option ${e === c.etapa ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></div>
    <div class="campo"><label>Etiquetas</label><div class="tags-ed" id="dTags"></div></div>
    <div class="campo"><label>Responsável</label><select id="dAt"><option value="">— ninguém —</option>${S.users.map(u => `<option value="${esc(u.nome)}" ${u.nome === c.atendente ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></div>
    <div class="campo"><label>Anotações</label><textarea id="dNota" placeholder="Escreva algo sobre este cliente...">${esc(c.nota || '')}</textarea></div>
    <button class="btn" id="dSalvar">${I('save', 18)} Salvar</button></div>
   <div class="sec"><h4>Campos capturados pelo robô</h4>${campos.length ? campos.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--borda);font-size:14px"><span style="color:var(--txt2)">${esc(k)}</span><span style="text-align:right;word-break:break-word">${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</span></div>`).join('') : '<div style="color:var(--txt2);font-size:13px">Nenhum ainda. Use o bloco "Pergunta" ou "Salvar campo" nos fluxos.</div>'}</div>
   <div class="sec"><h4>Vendas deste cliente</h4><div id="dVendas" style="font-size:14px;color:var(--txt2)">Carregando...</div><button class="btn sec" id="dVenda" style="margin-top:10px">${I('money', 18)} Registrar venda</button></div>
   <div class="linha-acao v" id="dFluxo">${I('flow')} Iniciar fluxo para este contato</div>
   <div class="linha-acao v" id="dBot">${I(c.bot_pausado ? 'play' : 'pause')} ${c.bot_pausado ? 'Reativar robô' : 'Pausar robô'}</div>
   ${isAdm() ? `<div class="linha-acao" id="dDel">${I('trash')} Apagar contato</div>` : ''}<div style="height:30px"></div></div>`;
  let tags = (c.tags || []).slice();
  const rt = () => { $('#dTags').innerHTML = tags.map((t, i) => `<span class="tg">${esc(t)}<b data-i="${i}">✕</b></span>`).join('') + `<input id="dTagIn" placeholder="+ etiqueta (Enter)" list="dlTags"><datalist id="dlTags">${S.tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist>`; $$('#dTags b').forEach(b => b.onclick = () => { tags.splice(+b.dataset.i, 1); rt() }); $('#dTagIn').onkeydown = e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const v = e.target.value.trim().replace(/,$/, ''); if (v && !tags.includes(v)) tags.push(v); rt(); $('#dTagIn').focus() } } };
  rt();
  $('#dX').onclick = () => d.classList.add('hide');
  $('#dVenda').onclick = () => novaVenda(c, () => abrirDrawer(c)); vendasContato(c);
  $('#dSalvar').onclick = async () => { const pend = $('#dTagIn').value.trim(); if (pend && !tags.includes(pend)) tags.push(pend); await salvarContato(c, { nome: $('#dNome').value, etapa: $('#dEtapa').value, tags, nota: $('#dNota').value, atendente: $('#dAt').value }); if (S.cur === c.id) abrirChat(c.id) };
  $('#dFluxo').onclick = () => iniciarFluxoModal([c.id]);
  $('#dBot').onclick = async () => { await salvarContato(c, { bot_pausado: !c.bot_pausado, parar_fluxos: !c.bot_pausado }); abrirChat(c.id) };
  if ($('#dDel')) $('#dDel').onclick = async () => { if (await confirma('Apagar este contato e a conversa do CRM?', 'Apagar')) { await api('contact_del', { cid: c.id }); S.chats.delete(c.id); S.cur = null; ir('chats') } };
}
function novaConversa(pre) {
  const m = modal('Nova conversa', `<div class="campo"><label>Número com DDD (WhatsApp)</label><input id="nNum" inputmode="tel" placeholder="Ex.: 82 99999-9999" value="${esc(typeof pre === 'string' && /\d{8}/.test(pre.replace(/\D/g, '')) ? pre : '')}"></div>
   <div class="campo"><label>Nome (opcional)</label><input id="nNome" value="${esc(typeof pre === 'string' && !/\d{8}/.test(pre.replace(/\D/g, '')) ? pre : '')}"></div>
   ${S.insts.length > 1 ? `<div class="campo"><label>Enviar pelo número</label><select id="nInst">${S.insts.map(i => `<option value="${esc(i.nome)}">${esc(i.rotulo)} ${esc(fmtNum(i.numero))}</option>`).join('')}</select></div>` : ''}`,
    [{ t: 'Cancelar', cls: 'sec' }, { t: 'Abrir conversa', f: async () => { let n = $('#nNum').value.replace(/\D/g, ''); if (n.length < 10) throw new Error('Número inválido'); if (n.length <= 11) n = '55' + n; const r = await api('contact_new', { numero: n, nome: $('#nNome').value, inst: $('#nInst') ? $('#nInst').value : '' }); if (!r || !r.id) throw new Error('Erro ao criar'); S.chats.set(r.id, r); if (S.view !== 'chats') ir('chats'); abrirChat(r.id) } }]);
  setTimeout(() => $('#nNum').focus(), 50);
}
function iniciarFluxoModal(cids, filtro) {
  const fl = S.flows; if (!fl.length) return toast('Crie um fluxo primeiro em Chatbots e fluxos');
  modal('Iniciar fluxo', `<div class="campo"><label>Fluxo / automação</label><select id="iF">${fl.map(f => `<option value="${f.id}">${f.tipo === 'auto' ? '⚡ ' : '🤖 '}${esc(f.nome)}</option>`).join('')}</select></div><p style="color:var(--txt2);font-size:13px">Vai rodar para ${cids ? cids.length + ' contato(s)' : 'os contatos filtrados'} agora (mesmo que o fluxo esteja desligado).</p>`,
    [{ t: 'Cancelar', cls: 'sec' }, { t: I('play', 18) + ' Iniciar', f: async () => { const r = await api('camp_create', Object.assign({ flow_id: $('#iF').value, cids: cids || [], intervalo: 3, nome: 'Manual' }, filtro || {})); toast(r && r.total ? '▶ Fluxo iniciado para ' + r.total + ' contato(s)' : 'Nenhum contato'); } }]);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
window.addEventListener('hashchange', () => { const h = location.hash.replace('#', ''); if (S.me && VIEWS[h] && h !== S.view && !$('#editor')) ir(h) });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const ms = $$('.modal'); if (ms.length) { const m = ms[ms.length - 1]; m.fechar ? m.fechar() : m.remove(); return }
  const ma = $('.menu-anexo, .rapidas'); if (ma) { ma.remove(); return }
  const d = $('#drawer'); if (d && !d.classList.contains('hide')) { d.classList.add('hide'); return }
});

document.addEventListener('click', e => { const d = e.target.closest('.vid[data-v]'); if (!d) return; const v = document.createElement('video'); v.src = d.dataset.v; v.controls = true; v.autoplay = true; v.playsInline = true; v.style.cssText = d.dataset.b ? 'width:220px;height:220px;border-radius:50%;object-fit:cover' : 'max-width:260px;border-radius:8px'; d.replaceWith(v) });

/*ZAP-CONTATOS*/ async function puxaContatos(forca) {
  const k = 'zap_ct_' + (S.ws && S.ws.id); const ult = +localStorage.getItem(k) || 0;
  if (!forca && Date.now() - ult < 30 * 60e3) return; localStorage.setItem(k, Date.now());
  for (const i of S.insts.filter(i => i.status === 'open')) { try { const tk0 = S.tk; const r = await api('inst_get', { id: i.id, acao: 'contatos' }, 1); if (S.tk !== tk0) return; if (r && r.n) { carregarChats() } } catch (e) { } }
}

/*ZAP-FOTOS*/ async function puxaFotos(cs) {
  S._ftv = S._ftv || new Set(); const pend = cs.filter(c => !c.foto && !S._ftv.has(c.id) && c.inst); if (!pend.length || S._ftb) return; S._ftb = 1;
  try { const por = {}; pend.slice(0, 15).forEach(c => { S._ftv.add(c.id); (por[c.inst] = por[c.inst] || []).push(c) });
    for (const nm in por) { const i = S.insts.find(x => x.nome === nm && x.status === 'open') || S.insts.find(x => x.status === 'open'); if (!i) continue;
      const r = await api('inst_get', { id: i.id, acao: 'fotos', jids: por[nm].map(c => c.jid) }, 1);
      (r && r.fotos || []).forEach(f => { for (const c of S.chats.values()) if (c.jid === f.jid) { c.foto = f.foto; const el = document.querySelector('.item[data-id="' + c.id + '"] .av'); if (el) { el.style.backgroundImage = "url('" + f.foto + "')"; el.innerHTML = '' } } }) }
  } catch (e) { } finally { S._ftb = 0 }
}
