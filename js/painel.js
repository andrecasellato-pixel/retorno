// Painel do nutricionista.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC = {
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', wa:'<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c.3 2.3 2.2 4.3 4.6 4.8l1.2-1.2 1.9.9-.5 1.8c-3.8.2-7.6-3.4-7.5-7.3l1.7-.6 1 1.8z"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', out:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H4"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', back:'<path d="M15 6l-6 6 6 6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const TIPOS = {escala:'Escala', escolha:'Escolha única', multipla:'Múltipla escolha', numero:'Número', texto:'Texto livre', simnao:'Sim ou não'};
const SERVICOS = [['3 meses',90],['6 meses',180],['9 meses',270]];

const S = { cfg:{}, perguntas:[], pacientes:[], checkins:[], busca:'', filtro:'ativo', aba:{} };

/* ---------- datas ---------- */
const hoje = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const parseD = v => { if (!v) return null; if (v instanceof Date) return v; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? new Date(+m[1], m[2]-1, +m[3]) : new Date(v); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = (d, n) => { const x = new Date(parseD(d)); x.setDate(x.getDate() + n); return x; };
const fmt = v => { const d = parseD(v); return d ? d.toLocaleDateString('pt-BR') : '—'; };
const fmtC = v => { const d = parseD(v); return d ? d.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'}) : '—'; };
const diasAte = v => Math.round((startOf(parseD(v)) - hoje()) / 864e5);
const startOf = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };

/* ---------- utilidades de interface ---------- */
let toastT;
function toast(msg){ clearTimeout(toastT); $('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); toastT = setTimeout(() => t.remove(), 3200); }
function modal({title, sub = '', body, foot = '', wide = false, focus = true}){
  $('#layer').innerHTML = `<div class="scrim" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal ${wide ? 'wide' : ''}"><div class="modal-h"><div><h2>${esc(title)}</h2>${sub ? `<div class="small" style="margin-top:3px">${sub}</div>` : ''}</div><button class="btn ghost sm" data-close aria-label="Fechar">${ic('x')}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div></div>`;
  $$('[data-close]', $('#layer')).forEach(b => b.onclick = closeModal);
  $('.scrim').addEventListener('mousedown', e => { if (e.target.classList.contains('scrim')) closeModal(); });
  const first = focus && $('.modal-b input, .modal-b textarea, .modal-b select', $('#layer')); if (first) setTimeout(() => first.focus(), 30);
  return $('.modal', $('#layer'));
}
function closeModal(){ $('#layer').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
async function copiar(txt){ try { await navigator.clipboard.writeText(txt); toast('Copiado.'); } catch (e) { prompt('Copie o texto:', txt); } }
async function acao(fn, okMsg){ try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { console.error(e); toast('Não deu certo: ' + (e.message || e)); throw e; } }
const pill = (t, k = '') => `<span class="pill ${k}">${esc(t)}</span>`;
const iniciais = n => String(n || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();

/* ---------- WhatsApp, links, agenda ---------- */
function foneWa(t){ let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d; return d; }
function waUrl(tel, texto){ const n = foneWa(tel); return `https://wa.me/${n}${texto ? '?text=' + encodeURIComponent(texto) : ''}`; }
function linkCheckin(token){ return new URL('checkin.html?t=' + token, location.href).href; }
function linkPaciente(p){ return p.link_token ? new URL('checkin.html?p=' + p.link_token, location.href).href : ''; }
const linkEnvio = (p, token) => linkPaciente(p) || linkCheckin(token);
function msgCheckin(p, token){ const tpl = S.cfg.msg_whatsapp || window.MSG_PADRAO; return tpl.replaceAll('{primeiro_nome}', primeiro(p.nome)).replaceAll('{nome}', p.nome).replaceAll('{link}', linkEnvio(p, token)).replaceAll('{profissional}', S.cfg.nome || ''); }
const primeiro = n => String(n || '').trim().split(/\s+/)[0];
function agendaUrl(p){
  const u = new URL('https://calendar.google.com/calendar/render');
  u.searchParams.set('action', 'TEMPLATE'); u.searchParams.set('text', 'Consulta de nutrição · ' + p.nome);
  u.searchParams.set('details', 'Consulta de acompanhamento nutricional com ' + (S.cfg.nome || 'seu nutricionista') + '.');
  if (p.email) u.searchParams.set('add', p.email);
  return u.href;
}

/* ---------- Google Agenda (consulta com Meet) ---------- */
const GCID = () => (window.RETORNO_CONFIG || {}).GOOGLE_CLIENT_ID || '';
let gTok = null;
function tokenGoogle(){
  if (gTok && gTok.exp > Date.now() + 60e3) return Promise.resolve(gTok.v);
  return new Promise((res, rej) => {
    if (!window.google?.accounts?.oauth2) return rej(new Error('O login do Google não carregou. Recarregue a página.'));
    const cli = google.accounts.oauth2.initTokenClient({ client_id: GCID(), scope: 'https://www.googleapis.com/auth/calendar.events', prompt: gTok ? '' : undefined,
      callback: r => { if (r.error) return rej(new Error(r.error_description || r.error)); gTok = { v: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 }; res(gTok.v); },
      error_callback: e => rej(new Error(e.type === 'popup_closed' ? 'Janela do Google fechada antes de autorizar.' : (e.message || 'Google recusou o acesso.'))) });
    cli.requestAccessToken();
  });
}
function agendarConsulta(p){
  const amanha = ymd(addDays(hoje(), 1));
  modal({ title: 'Agendar consulta', sub: esc(p.nome) + ' · cria o evento no seu Google Agenda', body: `
    <div class="row"><label class="f">Data<input id="agD" type="date" value="${amanha}"></label><label class="f">Horário<input id="agH" type="time" value="19:00" step="300"></label><label class="f">Duração<select id="agDur">${[30, 45, 60, 90].map(m => `<option value="${m}" ${m === 60 ? 'selected' : ''}>${m} min</option>`).join('')}</select></label></div>
    <div class="row"><label class="check"><input type="radio" name="agT" value="online" checked> <span>Online, com Google Meet</span></label><label class="check"><input type="radio" name="agT" value="presencial"> <span>Presencial</span></label></div>
    <label class="f" id="agLocW" hidden>Local<input id="agLoc" value="Studio Bloom Pilates · Chácara Primavera, Campinas"></label>
    <label class="f">E-mail do paciente<input id="agMail" type="email" value="${esc(p.email || '')}" placeholder="Opcional: recebe o convite e o lembrete do Google"></label>
    <label class="f">Observação no evento<input id="agObs" placeholder="Ex.: retorno do 2º mês, trazer exames"></label>
    <div class="small">Na primeira vez o Google pede para você autorizar o app. Ele avisa que o app não é verificado: é normal, porque o app é só seu. Clique em Avançado e continue.</div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="agOk">${ic('cal')}Criar na agenda</button>` });
  $$('input[name=agT]').forEach(r => r.onchange = () => { $('#agLocW').hidden = $('input[name=agT]:checked').value !== 'presencial'; });
  $('#agOk').onclick = async () => {
    const d = $('#agD').value, h = $('#agH').value, dur = +$('#agDur').value, tipo = $('input[name=agT]:checked').value, mail = $('#agMail').value.trim();
    if (!d || !h) return toast('Escolha data e horário.');
    const ini = new Date(`${d}T${h}:00`), fim = new Date(ini.getTime() + dur * 60e3);
    const loc = s => `${ymd(s)}T${String(s.getHours()).padStart(2, '0')}:${String(s.getMinutes()).padStart(2, '0')}:00`;
    const ev = { summary: 'Consulta de nutrição · ' + p.nome, description: ['Consulta de acompanhamento nutricional.', $('#agObs').value.trim()].filter(Boolean).join('\n'),
      start: { dateTime: loc(ini), timeZone: 'America/Sao_Paulo' }, end: { dateTime: loc(fim), timeZone: 'America/Sao_Paulo' },
      attendees: mail ? [{ email: mail, displayName: p.nome }] : undefined, reminders: { useDefault: true } };
    if (tipo === 'online') ev.conferenceData = { createRequest: { requestId: 'ret-' + Date.now() + Math.random().toString(36).slice(2, 7), conferenceSolutionKey: { type: 'hangoutsMeet' } } };
    else ev.location = $('#agLoc').value.trim();
    const b = $('#agOk'); b.disabled = true; b.textContent = 'Criando…';
    try {
      const t = await tokenGoogle();
      const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=${mail ? 'all' : 'none'}`, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(ev) });
      const j = await r.json(); if (!r.ok) { if (r.status === 401) gTok = null; throw new Error(j.error?.message || 'erro ' + r.status); }
      consultaCriada(p, j, ini, tipo);
    } catch (e) { b.disabled = false; b.innerHTML = ic('cal') + 'Criar na agenda'; toast('Não deu certo: ' + e.message); }
  };
}
function consultaCriada(p, ev, ini, tipo){
  const meet = ev.hangoutLink || (ev.conferenceData?.entryPoints || []).find(x => x.entryPointType === 'video')?.uri || '';
  const quando = ini.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }) + ' às ' + ini.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const msg = `Oi, ${primeiro(p.nome)}! Sua consulta está marcada para ${quando}.` + (meet ? `\nLink da chamada (Google Meet): ${meet}` : ev.location ? `\nLocal: ${ev.location}` : '');
  modal({ title: 'Consulta na agenda', sub: esc(p.nome) + ' · ' + esc(quando), body: `
    ${meet ? `<div class="row"><input class="in" readonly value="${esc(meet)}" aria-label="Link do Meet"><button class="btn" id="cpMeet" style="flex:0 0 auto">${ic('copy')}Copiar link do Meet</button></div>` : tipo === 'online' ? '<div class="hint warn">O evento foi criado, mas o Google não devolveu o link do Meet. Abra o evento na agenda e adicione o Meet por lá.</div>' : ''}
    <div class="hint" style="white-space:pre-wrap">${esc(msg)}</div>`,
    foot: `<a class="btn" target="_blank" rel="noopener" href="${esc(ev.htmlLink && ev.htmlLink.startsWith('https://') ? ev.htmlLink : 'https://calendar.google.com')}">${ic('cal')}Abrir na agenda</a><a class="btn wa" target="_blank" rel="noopener" href="${esc(waUrl(p.whatsapp, msg))}">${ic('wa')}Mandar no WhatsApp</a>` });
  if ($('#cpMeet')) $('#cpMeet').onclick = () => copiar(meet);
}

/* ---------- regras do acompanhamento ---------- */
const doPaciente = id => S.checkins.filter(c => c.paciente_id === id && c.status !== 'cancelado');
const respondidos = id => doPaciente(id).filter(c => c.status === 'respondido').sort((a, b) => a.respondido_em.localeCompare(b.respondido_em));
function situacao(p){
  const lst = doPaciente(p.id); const ult = lst[0]; const aberto = lst.find(c => c.status === 'aberto');
  const prox = ult ? addDays(ult.criado_em, p.frequencia_dias || 7) : hoje();
  const devido = p.status === 'ativo' && !aberto && startOf(prox) <= hoje();
  return { ult, aberto, prox, devido };
}
const paraRevisar = () => S.checkins.filter(c => c.status === 'respondido' && !c.revisado_em);
const PAC = id => S.pacientes.find(p => p.id === id);

/* ---------- carregamento ---------- */
async function carregar(){
  const [cfg, perguntas, pacientes, checkins] = await Promise.all([DB.getConfig(), DB.listPerguntas(), DB.listPacientes(), DB.listCheckins()]);
  Object.assign(S, { cfg: cfg || {}, perguntas, pacientes, checkins });
  if (!S.cfg.termo || !S.cfg.msg_whatsapp) S.cfg = await DB.saveConfig({ nome: S.cfg.nome || '', crn: S.cfg.crn || '', whatsapp: S.cfg.whatsapp || '', msg_whatsapp: S.cfg.msg_whatsapp || window.MSG_PADRAO, termo: S.cfg.termo || window.TERMO_PADRAO });
  if (!perguntas.length) { S.perguntas = await DB.insertPerguntas(window.PERGUNTAS_PADRAO.map((q, i) => ({ ...q, opcoes: q.opcoes || [], ordem: i }))); }
}

/* ---------- atualização automática ---------- */
let assinatura = '';
const assinar = () => JSON.stringify([S.pacientes.map(p => [p.id, p.status, p.consentimento_em]), S.checkins.map(c => [c.id, c.status, c.respondido_em, c.revisado_em])]);
async function atualizar(manual){
  if (!$('#view')) return;
  try {
    const [pacientes, checkins] = await Promise.all([DB.listPacientes(), DB.listCheckins()]);
    const antes = assinatura || assinar(); const novasAntes = paraRevisar().length;
    Object.assign(S, { pacientes, checkins }); assinatura = assinar();
    const mudou = assinatura !== antes;
    if (mudou && !$('#layer').innerHTML && !document.activeElement?.matches?.('input,textarea,select')) render();
    else if (mudou) $$('#nav .n').forEach(n => n.textContent = paraRevisar().length);
    const novas = paraRevisar().length - novasAntes;
    if (novas > 0) toast(novas === 1 ? 'Chegou 1 resposta de check-in.' : `Chegaram ${novas} respostas de check-in.`);
    else if (manual) toast(mudou ? 'Atualizado.' : 'Nada novo por enquanto.');
  } catch (e) { if (manual) toast('Não consegui atualizar: ' + e.message); }
}
setInterval(() => { if (document.visibilityState === 'visible') atualizar(); }, 30000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') atualizar(); });
window.addEventListener('focus', () => atualizar());

/* ---------- casca ---------- */
const NAV = [['inicio','Início','home'],['pacientes','Pacientes','users'],['perguntas','Perguntas','list'],['config','Configurações','gear']];
function rota(){ const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('paciente/')) return ['paciente', h.slice(9)]; return [NAV.some(n => n[0] === h) ? h : 'inicio']; }
function casca(){
  $('#root').innerHTML = `<div class="top"><button class="btn ghost sm" id="openNav" aria-label="Abrir menu">${ic('menu')}</button>Retorno</div>
  <div class="app" id="app"><nav class="rail" aria-label="Menu"><div class="brand"><span class="mark">${ic('check')}</span>Retorno</div><div class="nav" id="nav"></div>
  <div class="rail-foot"><button class="btn ghost" id="atuz" style="justify-content:flex-start">↻ Atualizar</button><div class="small" style="padding:0 8px">${esc(S.cfg.nome || 'Seu consultório')}${S.cfg.crn ? '<br>' + esc(S.cfg.crn) : ''}</div><button class="btn ghost" id="sair" style="justify-content:flex-start">${ic('out')}Sair</button></div></nav>
  <main class="main"><div class="wrap" id="view"></div></main></div>`;
  $('#openNav').onclick = () => $('#app').classList.toggle('open');
  $('#atuz').onclick = () => atualizar(true);
  $('#sair').onclick = async () => { await DB.sair(); location.hash = ''; iniciar(); };
}
function render(){
  const [r, arg] = rota();
  const nRev = paraRevisar().length;
  $('#nav').innerHTML = NAV.map(([k, t, i]) => `<a href="#${k}" class="${(r === k || (r === 'paciente' && k === 'pacientes')) ? 'on' : ''}">${ic(i)}<span>${t}</span>${k === 'inicio' && nRev ? `<span class="n">${nRev}</span>` : ''}</a>`).join('');
  $('#app').classList.remove('open');
  const demo = DB.demo ? `<div class="demo-bar"><span><b>Modo demonstração.</b> Os dados ficam só neste navegador. Para usar com pacientes, ligue o Supabase (veja o LEIAME).</span><button class="btn sm" id="resetDemo">Recomeçar demonstração</button></div>` : '';
  const V = { inicio: vInicio, pacientes: vPacientes, paciente: () => vPaciente(arg), perguntas: vPerguntas, config: vConfig };
  try { $('#view').innerHTML = demo + V[r](); BIND[r]?.(arg); }
  catch (e) { console.error(e); $('#view').innerHTML = `<div class="panel empty"><b>Algo deu errado nesta tela.</b><br>${esc(e.message)}</div>`; }
  if ($('#resetDemo')) $('#resetDemo').onclick = async () => { await DB.resetDemo(); await semearDemo(); await carregar(); render(); toast('Demonstração recomeçada.'); };
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { if ($('#view')) { closeModal(); render(); } });
const BIND = {};

/* =================== INÍCIO =================== */
function vInicio(){
  const ativos = S.pacientes.filter(p => p.status === 'ativo');
  const sits = ativos.map(p => ({ p, ...situacao(p) }));
  const enviar = sits.filter(s => s.devido);
  const aguardando = sits.filter(s => s.aberto);
  const rev = paraRevisar();
  const terminando = ativos.filter(p => p.fim && diasAte(p.fim) <= 15).sort((a, b) => a.fim.localeCompare(b.fim));
  const h = new Date().getHours();
  return `<div class="toolbar"><div><h1>${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}${S.cfg.nome ? ', ' + esc(primeiro(S.cfg.nome)) : ''}</h1><p class="muted" style="margin:4px 0 0">${new Date().toLocaleDateString('pt-BR', {weekday:'long', day:'numeric', month:'long'})}</p></div><button class="btn primary" onclick="location.hash='pacientes';setTimeout(()=>window.__novoPaciente(),50)">${ic('plus')}Novo paciente</button></div>
  <div class="kpis"><div class="panel kpi"><span class="small">Pacientes ativos</span><span class="v">${ativos.length}</span></div><div class="panel kpi"><span class="small">Check-ins para enviar</span><span class="v" style="color:${enviar.length ? 'var(--warn)' : 'inherit'}">${enviar.length}</span></div><div class="panel kpi"><span class="small">Respostas para revisar</span><span class="v" style="color:${rev.length ? 'var(--bad)' : 'inherit'}">${rev.length}</span></div><div class="panel kpi"><span class="small">Aguardando resposta</span><span class="v">${aguardando.length}</span></div></div>
  <div class="grid2">
    <section class="panel"><div class="wh"><h2>Para enviar hoje</h2>${pill(enviar.length + ' paciente' + (enviar.length === 1 ? '' : 's'), enviar.length ? 'warn' : '')}</div><div class="wb">${enviar.length ? enviar.map(s => `<div class="li"><span class="avatar">${esc(iniciais(s.p.nome))}</span><div class="grow"><b>${esc(s.p.nome)}</b><div class="small">${s.ult ? 'Último check-in em ' + fmt(s.ult.criado_em) : 'Ainda sem check-in'} · a cada ${s.p.frequencia_dias} dias</div></div><button class="btn primary sm" data-novo="${s.p.id}">Montar check-in</button></div>`).join('') : '<div class="empty">Nenhum check-in vencendo hoje.</div>'}</div></section>
    <section class="panel"><div class="wh"><h2>Respostas novas</h2>${pill(rev.length + ' para revisar', rev.length ? 'bad' : '')}</div><div class="wb">${rev.length ? rev.map(c => { const p = PAC(c.paciente_id) || {}; return `<div class="li" style="cursor:pointer" data-ver="${c.id}"><span class="avatar">${esc(iniciais(p.nome))}</span><div class="grow"><b>${esc(p.nome)}</b><div class="small">Respondeu em ${fmt(c.respondido_em)}${resumoAdesao(c)}</div></div><button class="btn sm">Ver respostas</button></div>`; }).join('') : '<div class="empty">Tudo revisado.</div>'}</div></section>
    <section class="panel"><div class="wh"><h2>Aguardando resposta</h2></div><div class="wb">${aguardando.length ? aguardando.map(s => { const d = -diasAte(s.aberto.enviado_em || s.aberto.criado_em); return `<div class="li"><span class="avatar">${esc(iniciais(s.p.nome))}</span><div class="grow"><b>${esc(s.p.nome)}</b><div class="small">${s.aberto.enviado_em ? 'Enviado' : 'Criado'} há ${d} ${d === 1 ? 'dia' : 'dias'}</div></div><a class="btn sm" target="_blank" rel="noopener" href="${esc(waUrl(s.p.whatsapp, 'Oi, ' + primeiro(s.p.nome) + '! Passando para lembrar do seu check-in: ' + linkEnvio(s.p, s.aberto.token)))}">${ic('wa')}Lembrar</a></div>`; }).join('') : '<div class="empty">Ninguém pendente.</div>'}</div></section>
    <section class="panel"><div class="wh"><h2>Acompanhamentos terminando</h2><span class="small">próximos 15 dias</span></div><div class="wb">${terminando.length ? terminando.map(p => { const d = diasAte(p.fim); return `<div class="li" style="cursor:pointer" onclick="location.hash='paciente/${p.id}'"><span class="avatar">${esc(iniciais(p.nome))}</span><div class="grow"><b>${esc(p.nome)}</b><div class="small">${esc(p.servico || '')} · termina em ${fmt(p.fim)}</div></div>${pill(d < 0 ? 'Terminou' : d === 0 ? 'Hoje' : 'em ' + d + ' d', d <= 3 ? 'bad' : 'warn')}</div>`; }).join('') : '<div class="empty">Nenhum terminando.</div>'}</div></section>
  </div>`;
}
function resumoAdesao(c){ const q = (c.perguntas || []).find(q => q.chave === 'adesao'); const v = q && c.respostas?.[q.id]?.v; return v !== undefined && v !== null && v !== '' ? ` · adesão ${v}/10` : ''; }
BIND.inicio = () => {
  $$('[data-novo]').forEach(b => b.onclick = () => editorCheckin(PAC(b.dataset.novo)));
  $$('[data-ver]').forEach(b => b.onclick = () => verCheckin(S.checkins.find(c => c.id === b.dataset.ver)));
};

/* =================== PACIENTES =================== */
function vPacientes(){
  const q = S.busca.toLowerCase();
  const list = S.pacientes.filter(p => (S.filtro === 'todos' || p.status === S.filtro) && (!q || p.nome.toLowerCase().includes(q)));
  const cont = k => S.pacientes.filter(p => k === 'todos' || p.status === k).length;
  return `<div class="toolbar"><div><h1>Pacientes</h1><p class="muted" style="margin:4px 0 0">Quem você acompanha, o serviço e o ritmo dos check-ins.</p></div><button class="btn primary" id="novoP">${ic('plus')}Novo paciente</button></div>
  <div class="toolbar"><div class="tabs">${[['ativo','Ativos'],['pausado','Pausados'],['finalizado','Finalizados'],['todos','Todos']].map(([k, t]) => `<button class="${S.filtro === k ? 'on' : ''}" data-f="${k}">${t} (${cont(k)})</button>`).join('')}</div><input class="in" id="busca" placeholder="Buscar pelo nome" value="${esc(S.busca)}" style="max-width:260px" aria-label="Buscar paciente"></div>
  <section class="panel">${list.length ? `<table class="stack"><thead><tr><th>Paciente</th><th>Serviço</th><th>Termina em</th><th>Último check-in</th><th>Próximo</th><th>Situação</th></tr></thead><tbody>${list.map(p => { const s = situacao(p); return `<tr class="click" data-p="${p.id}"><td data-l="Paciente"><b>${esc(p.nome)}</b></td><td data-l="Serviço">${esc(p.servico || '—')}</td><td data-l="Termina em">${fmt(p.fim)}</td><td data-l="Último check-in">${s.ult ? fmt(s.ult.criado_em) : '—'}</td><td data-l="Próximo">${p.status !== 'ativo' ? '—' : s.aberto ? 'Aguardando' : fmt(s.prox)}</td><td data-l="Situação">${p.status === 'pausado' ? pill('Pausado', 'warn') : p.status === 'finalizado' ? pill('Finalizado') : s.aberto ? pill('Aguardando resposta', 'info') : s.devido ? pill('Enviar check-in', 'warn') : pill('Em dia', 'good')}</td></tr>`; }).join('')}</tbody></table>` : `<div class="empty">${S.pacientes.length ? 'Ninguém com esse filtro.' : '<b>Nenhum paciente ainda.</b><br>Cadastre o primeiro para montar o check-in.'}</div>`}</section>`;
}
BIND.pacientes = () => {
  $('#novoP').onclick = () => formPaciente();
  $$('[data-f]').forEach(b => b.onclick = () => { S.filtro = b.dataset.f; render(); });
  $('#busca').oninput = e => { S.busca = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#busca'); i.focus(); i.setSelectionRange(pos, pos); };
  $$('[data-p]').forEach(r => r.onclick = () => location.hash = 'paciente/' + r.dataset.p);
};
window.__novoPaciente = () => formPaciente();

function formPaciente(p){
  const ed = !!p; p = p || { nome:'', whatsapp:'', email:'', servico:'3 meses', inicio: ymd(hoje()), frequencia_dias: 7, status:'ativo', obs:'' };
  const outro = p.servico && !SERVICOS.some(s => s[0] === p.servico);
  const m = modal({ title: ed ? 'Editar paciente' : 'Novo paciente', body: `
    <div class="row"><label class="f">Nome completo *<input id="pNome" value="${esc(p.nome)}" placeholder="Ex.: Ana Ribeiro"></label><label class="f">WhatsApp *<input id="pTel" inputmode="tel" value="${esc(p.whatsapp)}" placeholder="(19) 99999-0000"></label></div>
    <label class="f">E-mail<input id="pMail" type="email" value="${esc(p.email)}" placeholder="Para convites de consulta online"></label>
    <div class="row"><label class="f">Serviço<select id="pServ">${SERVICOS.map(([t]) => `<option ${p.servico === t ? 'selected' : ''}>${t}</option>`).join('')}<option value="outro" ${outro ? 'selected' : ''}>Outro (exceção)</option></select></label>
      <label class="f" id="pOutroW" ${outro ? '' : 'hidden'}>Nome da exceção<input id="pOutro" value="${esc(outro ? p.servico : '')}" placeholder="Ex.: 4 meses"></label>
      <label class="f">Início<input id="pIni" type="date" value="${esc(p.inicio || '')}"></label>
      <label class="f">Termina em<input id="pFim" type="date" value="${esc(p.fim || '')}"><span class="h">Calculado pelo serviço; dá para mudar.</span></label></div>
    <div class="row"><label class="f">Check-in a cada<select id="pFreq">${[[7,'7 dias (semanal)'],[10,'10 dias'],[14,'14 dias (quinzenal)'],[21,'21 dias'],[30,'30 dias (mensal)']].map(([v, t]) => `<option value="${v}" ${+p.frequencia_dias === v ? 'selected' : ''}>${t}</option>`).join('')}${[7,10,14,21,30].includes(+p.frequencia_dias) ? '' : `<option value="${p.frequencia_dias}" selected>${p.frequencia_dias} dias</option>`}</select></label>
      <label class="f">Situação<select id="pSt">${[['ativo','Ativo'],['pausado','Pausado'],['finalizado','Finalizado']].map(([v, t]) => `<option value="${v}" ${p.status === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <label class="f">Observações<textarea id="pObs" rows="3" placeholder="Objetivo, restrições, rotina de treino…">${esc(p.obs)}</textarea></label>`,
    foot: `${ed ? `<button class="btn danger" id="pDel" style="margin-right:auto">Excluir</button>` : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="pOk">${ed ? 'Salvar' : 'Cadastrar'}</button>` });
  const calcFim = () => { const s = SERVICOS.find(x => x[0] === $('#pServ').value); if (s && $('#pIni').value) $('#pFim').value = ymd(addDays($('#pIni').value, s[1])); };
  $('#pServ').onchange = () => { $('#pOutroW').hidden = $('#pServ').value !== 'outro'; calcFim(); };
  $('#pIni').onchange = calcFim; if (!ed) calcFim();
  $('#pOk').onclick = async () => {
    const nome = $('#pNome').value.trim(), tel = $('#pTel').value.trim();
    if (!nome || !tel) return toast('Preencha nome e WhatsApp.');
    const servico = $('#pServ').value === 'outro' ? $('#pOutro').value.trim() : $('#pServ').value;
    if (!servico) return toast('Dê um nome à exceção.');
    const row = { nome, whatsapp: tel, email: $('#pMail').value.trim() || null, servico, inicio: $('#pIni').value || null, fim: $('#pFim').value || null, frequencia_dias: +$('#pFreq').value, status: $('#pSt').value, obs: $('#pObs').value.trim() || null };
    if (ed) row.id = p.id;
    const r = await acao(() => DB.savePaciente(row), ed ? 'Paciente salvo.' : 'Paciente cadastrado.');
    if (ed) Object.assign(PAC(p.id), r); else S.pacientes.push(r);
    S.pacientes.sort((a, b) => a.nome.localeCompare(b.nome));
    closeModal(); if (!ed) location.hash = 'paciente/' + r.id; else render();
  };
  if ($('#pDel')) $('#pDel').onclick = () => confirmar('Excluir ' + p.nome + '?', 'Apaga o paciente e todos os check-ins dele. Não dá para desfazer.', 'Excluir', async () => {
    await acao(() => DB.deletePaciente(p.id), 'Paciente excluído.');
    S.pacientes = S.pacientes.filter(x => x.id !== p.id); S.checkins = S.checkins.filter(c => c.paciente_id !== p.id); location.hash = 'pacientes';
  });
  return m;
}
function confirmar(titulo, texto, ok, fn){
  modal({ title: titulo, body: `<p style="margin:0">${esc(texto)}</p>`, foot: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="cOk" style="background:var(--bad);border-color:var(--bad)">${esc(ok)}</button>` });
  $('#cOk').onclick = async () => { closeModal(); await fn(); };
}

/* =================== PACIENTE =================== */
function vPaciente(id){
  const p = PAC(id); if (!p) return `<div class="panel empty">Paciente não encontrado. <a href="#pacientes">Voltar</a></div>`;
  const s = situacao(p); const aba = S.aba[id] || 'evolucao';
  const lst = doPaciente(id);
  const d = p.fim ? diasAte(p.fim) : null;
  return `<a href="#pacientes" class="small" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px">${ic('back').replace('<svg', '<svg style="width:14px;height:14px"')}Pacientes</a>
  <div class="toolbar"><div style="display:flex;gap:14px;align-items:center"><span class="avatar" style="width:52px;height:52px;font-size:18px">${esc(iniciais(p.nome))}</span><div><h1>${esc(p.nome)}</h1><div class="small" style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">${p.status === 'ativo' ? pill('Ativo', 'good') : p.status === 'pausado' ? pill('Pausado', 'warn') : pill('Finalizado')} ${esc(p.servico || '')}${p.fim ? ` · termina em ${fmt(p.fim)}${d !== null && d >= 0 && d <= 15 ? ' ' + pill('faltam ' + d + ' d', 'warn') : ''}` : ''} · check-in a cada ${p.frequencia_dias} dias</div></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" target="_blank" rel="noopener" href="${esc(waUrl(p.whatsapp))}">${ic('wa')}WhatsApp</a>${GCID() ? `<button class="btn" id="agendar">${ic('cal')}Agendar consulta</button>` : `<a class="btn" target="_blank" rel="noopener" href="${esc(agendaUrl(p))}" title="Abre o Google Agenda com a consulta preenchida. Clique em Adicionar videoconferência do Google Meet antes de salvar.">${ic('cal')}Agendar consulta</a>`}<button class="btn" id="edP">${ic('edit')}Editar</button>${s.aberto ? `<button class="btn primary" id="verAb">Check-in em aberto</button>` : `<button class="btn primary" id="novoC">${ic('plus')}Novo check-in</button>`}</div></div>
  ${s.aberto ? `<div class="hint">Check-in criado em ${fmt(s.aberto.criado_em)} ainda sem resposta. <a href="#" id="verAb2">Ver link e reenviar</a></div>` : s.devido && p.status === 'ativo' ? `<div class="hint warn">O check-in deste paciente venceu. Monte o próximo quando quiser.</div>` : p.status === 'ativo' ? `<div class="hint">Próximo check-in em ${fmt(s.prox)}.</div>` : ''}
  ${p.link_token ? `<section class="panel pad" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="grow" style="min-width:220px"><div class="small">Link fixo de check-in de ${esc(primeiro(p.nome))}. Mande uma vez; ele sempre abre o check-in da vez.</div><input class="in" readonly id="lnkFixo" value="${esc(linkPaciente(p))}" aria-label="Link fixo do paciente" style="margin-top:6px"></div><button class="btn" id="cpFixo">${ic('copy')}Copiar link</button><a class="btn wa" target="_blank" rel="noopener" href="${esc(waUrl(p.whatsapp, 'Oi, ' + primeiro(p.nome) + '! Este é o seu link de check-in. Salva aí, ele vale para todos os próximos: ' + linkPaciente(p)))}">${ic('wa')}Mandar link</a></section>` : ''}
  <div class="tabs">${[['evolucao','Evolução'],['checkins','Check-ins (' + lst.length + ')'],['dados','Dados']].map(([k, t]) => `<button class="${aba === k ? 'on' : ''}" data-aba="${k}">${t}</button>`).join('')}</div>
  ${aba === 'evolucao' ? evolucao(p) : aba === 'checkins' ? listaCheckins(p) : dadosPaciente(p)}`;
}
BIND.paciente = id => {
  const p = PAC(id); if (!p) return;
  $$('[data-aba]').forEach(b => b.onclick = () => { S.aba[id] = b.dataset.aba; render(); });
  $('#edP').onclick = () => formPaciente(p);
  if ($('#cpFixo')) $('#cpFixo').onclick = () => copiar(linkPaciente(p));
  if ($('#agendar')) $('#agendar').onclick = () => agendarConsulta(p);
  if ($('#novoC')) $('#novoC').onclick = () => editorCheckin(p);
  const ab = situacao(p).aberto; ['#verAb', '#verAb2'].forEach(s => { if ($(s)) $(s).onclick = e => { e.preventDefault(); verCheckin(ab); }; });
  $$('[data-ver]').forEach(b => b.onclick = () => verCheckin(S.checkins.find(c => c.id === b.dataset.ver)));
  desenharGraficos();
};

function dadosPaciente(p){
  const li = (k, v) => `<div><div class="small">${k}</div><div>${v || '—'}</div></div>`;
  return `<section class="panel pad"><div class="row" style="gap:18px">${li('WhatsApp', esc(p.whatsapp))}${li('E-mail', esc(p.email))}${li('Serviço', esc(p.servico))}${li('Início', fmt(p.inicio))}${li('Termina em', fmt(p.fim))}${li('Consentimento (LGPD)', p.consentimento_em ? 'Aceito em ' + fmt(p.consentimento_em) : 'Ainda não aceitou (aceita no 1º check-in)')}</div>
  ${p.obs ? `<div style="margin-top:16px"><div class="small">Observações</div><div style="white-space:pre-wrap">${esc(p.obs)}</div></div>` : ''}</section>
  <section class="panel pad stack"><h3>Modelo de check-in deste paciente</h3>${p.modelo?.length ? `<ol style="margin:0;padding-left:20px">${p.modelo.map(q => `<li>${esc(q.texto)} <span class="small">· ${TIPOS[q.tipo]}</span></li>`).join('')}</ol><div class="small">É o conjunto usado no último check-in. O próximo já começa com ele, e você ajusta na hora.</div>` : '<div class="small">Ainda não tem. O primeiro check-in começa com as perguntas marcadas como padrão.</div>'}</section>`;
}

function listaCheckins(p){
  const lst = doPaciente(p.id);
  if (!lst.length) return `<section class="panel empty"><b>Nenhum check-in ainda.</b><br>Clique em Novo check-in para montar o primeiro.</section>`;
  return `<section class="panel"><table class="stack"><thead><tr><th>Criado em</th><th>Perguntas</th><th>Situação</th><th>Respondido em</th><th>Adesão</th><th></th></tr></thead><tbody>${lst.map(c => `<tr class="click" data-ver="${c.id}"><td data-l="Criado em">${fmt(c.criado_em)}</td><td data-l="Perguntas">${c.perguntas.length}</td><td data-l="Situação">${c.status === 'aberto' ? pill('Aguardando', 'info') : c.revisado_em ? pill('Revisado', 'good') : pill('Para revisar', 'bad')}</td><td data-l="Respondido em">${fmt(c.respondido_em)}</td><td data-l="Adesão">${resumoAdesao(c).replace(' · adesão ', '') || '—'}</td><td><button class="btn sm">Abrir</button></td></tr>`).join('')}</tbody></table></section>`;
}

/* ---------- evolução ---------- */
const TOM = { bom:['Melhorou','Menor','Ok','Sim, sempre','Normal','Tomando certinho','Manteve','Igual','Nada fora da rotina'], ruim:['Piorou','Maior','Alta','Não estou pesando','Parei','Não treinei','Preso','Solto'], atencao:['Às vezes','Às vezes esqueço','Baixa'] };
const SIMNAO_RUIM = ['deslize','beliscou'];
function tom(q, v){
  if (q.tipo === 'simnao') return v === 'sim' ? (SIMNAO_RUIM.includes(q.chave) ? 'warn' : 'info') : (SIMNAO_RUIM.includes(q.chave) ? 'good' : '');
  if (TOM.bom.includes(v)) return 'good'; if (TOM.ruim.includes(v)) return 'bad'; if (TOM.atencao.includes(v)) return 'warn'; return '';
}
const chaveDe = q => q.chave || q.id;
function series(pid){
  const resp = respondidos(pid); const num = new Map(), cat = new Map();
  resp.forEach(c => (c.perguntas || []).forEach(q => {
    const a = c.respostas?.[q.id]; if (!a) return; const k = chaveDe(q);
    if (q.tipo === 'escala' || q.tipo === 'numero') { const v = parseFloat(String(a.v).replace(',', '.')); if (!isNaN(v)) { if (!num.has(k)) num.set(k, { q, pts: [] }); num.get(k).pts.push({ d: c.respondido_em, v }); } }
    else if (q.tipo === 'escolha' || q.tipo === 'simnao' || q.tipo === 'multipla') { if (a.v === undefined || a.v === '' || (Array.isArray(a.v) && !a.v.length)) return; if (!cat.has(k)) cat.set(k, { q, by: {} }); cat.get(k).by[c.id] = a.v; }
  }));
  return { resp, num, cat };
}
function evolucao(p){
  const { resp, num, cat } = series(p.id);
  if (!resp.length) return `<section class="panel empty"><b>A evolução aparece aqui</b><br>assim que o primeiro check-in for respondido.</section>`;
  const ultimos = resp.slice(-8);
  const cards = [...num.entries()].map(([k, { q, pts }]) => { const last = pts[pts.length - 1], prev = pts[pts.length - 2]; const dv = prev ? +(last.v - prev.v).toFixed(1) : null; const un = q.tipo === 'escala' ? '/' + (q.max ?? 10) : (q.unidade ? ' ' + q.unidade : '');
    return `<section class="panel chart"><div class="small">${esc(rotulo(q))}</div><div style="display:flex;align-items:baseline;gap:6px"><span class="last">${String(last.v).replace('.', ',')}</span><span class="small">${esc(un)}</span>${dv !== null && dv !== 0 ? `<span class="delta" style="color:var(--muted)">${dv > 0 ? '▲' : '▼'} ${String(Math.abs(dv)).replace('.', ',')} vs anterior</span>` : ''}</div><svg data-k="${esc(k)}" role="img" aria-label="Evolução de ${esc(rotulo(q))}"></svg></section>`; }).join('');
  const mx = cat.size ? `<section class="panel"><div class="wh"><h2>Semana a semana</h2><span class="small">últimos ${ultimos.length} check-ins respondidos</span></div><div class="scroll"><table class="mx"><thead><tr><th>Pergunta</th>${ultimos.map(c => `<th><a href="#" data-ver="${c.id}" style="text-decoration:none">${fmtC(c.respondido_em)}</a></th>`).join('')}</tr></thead><tbody>${[...cat.values()].map(({ q, by }) => `<tr><td>${esc(rotulo(q))}</td>${ultimos.map(c => { const v = by[c.id]; if (v === undefined) return '<td class="small">—</td>'; if (Array.isArray(v)) return `<td>${v.map(x => pill(x, tom(q, x))).join(' ')}</td>`; return `<td>${pill(q.tipo === 'simnao' ? (v === 'sim' ? 'Sim' : 'Não') : v, tom(q, v))}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>` : '';
  S._series = num;
  return `${cards ? `<div class="charts">${cards}</div>` : ''}${mx}`;
}
function rotulo(q){ const map = { adesao:'Adesão ao plano', energia:'Energia', agua:'Água por dia', peso:'Peso em jejum', fome:'Fome', treino:'Rendimento no treino', sono:'Sono', estresse:'Estresse', pesagem:'Pesando os alimentos', deslize:'Teve deslize', beliscou:'Beliscou no fim de semana', fds:'Fora da rotina no fim de semana', intestino:'Intestino', suplementos:'Suplementos', motivacao:'Motivação' }; return map[q.chave] || q.texto; }
function desenharGraficos(){
  const num = S._series; if (!num) return;
  $$('.chart svg[data-k]').forEach(svg => {
    const { q, pts } = num.get(svg.dataset.k) || {}; if (!pts) return;
    const W = svg.clientWidth || 300, H = 150, L = 30, R = 10, T = 10, B = 24;
    const vals = pts.map(p => p.v); let lo = q.tipo === 'escala' ? (q.min ?? 0) : Math.min(...vals), hi = q.tipo === 'escala' ? (q.max ?? 10) : Math.max(...vals);
    if (q.tipo !== 'escala') { const pad = Math.max((hi - lo) * .2, 0.5); lo -= pad; hi += pad; }
    if (hi === lo) hi = lo + 1;
    const x = i => pts.length === 1 ? L + (W - L - R) / 2 : L + i * (W - L - R) / (pts.length - 1);
    const y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const ticks = [lo, (lo + hi) / 2, hi];
    const f = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
    const step = Math.ceil(pts.length / Math.max(2, Math.floor((W - L) / 56)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = ticks.map(t => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${f(t)}</text>`).join('')
      + `<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((p, i) => x(i) + ',' + y(p.v)).join(' ')}"/>`
      + pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"><title>${fmt(p.d)}: ${f(p.v)}</title></circle>${i % step === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${fmtC(p.d)}</text>` : ''}`).join('');
  });
}
let rsz; window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(desenharGraficos, 150); });

/* =================== EDITOR DE CHECK-IN =================== */
const novoId = () => 'q' + Math.random().toString(36).slice(2, 9);
const doBanco = b => ({ id: novoId(), chave: b.chave || null, banco: b.id, texto: b.texto, tipo: b.tipo, opcoes: b.opcoes || [], min: b.min ?? null, max: b.max ?? null, unidade: b.unidade || null, detalhe: b.detalhe || null });
function editorCheckin(p){
  if (!p) return;
  const ativas = S.perguntas.filter(b => !b.arquivada);
  let lista = (p.modelo?.length ? p.modelo : ativas.filter(b => b.padrao).map(doBanco)).map(q => ({ ...q, id: novoId() }));
  let intro = `Bora para o check-in da semana? Responda com sinceridade, não existe resposta errada. É isso que me ajuda a ajustar o seu plano.`;
  const draw = () => {
    const usadas = new Set(lista.map(q => q.banco).filter(Boolean));
    const disp = ativas.filter(b => !usadas.has(b.id));
    const corpo = $('#edBody');
    corpo.innerHTML = `<label class="f">Mensagem de abertura<textarea id="edIntro" rows="2">${esc(intro)}</textarea><span class="h">Aparece na primeira tela do check-in.</span></label>
    <div class="toolbar"><h3>Perguntas deste check-in (${lista.length})</h3><span class="small">Edite o texto à vontade: muda só para ${esc(primeiro(p.nome))}.</span></div>
    <div class="qlist">${lista.map((q, i) => `<div class="qrow"><span class="small" style="padding-top:8px;width:20px;text-align:right">${i + 1}.</span><div class="grow stack" style="gap:6px"><input class="in" data-txt="${i}" value="${esc(q.texto)}" aria-label="Texto da pergunta ${i + 1}"><div class="small">${TIPOS[q.tipo]}${q.opcoes?.length ? ': ' + q.opcoes.map(esc).join(' · ') : ''}${q.tipo === 'escala' ? ` (${q.min ?? 0} a ${q.max ?? 10})` : ''}${q.unidade ? ' · ' + esc(q.unidade) : ''}${q.detalhe ? ' · complemento: “' + esc(q.detalhe) + '”' : ''}${q.banco ? '' : ' · ' + pill('só deste paciente', 'accent')}</div></div><div style="display:flex;gap:2px;flex:none"><button class="btn ghost sm" data-up="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="btn ghost sm" data-dn="${i}" aria-label="Descer" ${i < lista.length - 1 ? '' : 'disabled'}>${ic('down')}</button><button class="btn ghost sm" data-rm="${i}" aria-label="Remover">${ic('x')}</button></div></div>`).join('') || '<div class="empty">Nenhuma pergunta. Adicione abaixo.</div>'}</div>
    ${disp.length ? `<div class="stack" style="gap:8px"><h3>Adicionar do banco</h3><div class="chips">${disp.map(b => `<button class="chip" data-add="${b.id}">+ ${esc(b.texto)}</button>`).join('')}</div></div>` : ''}
    <details class="panel pad" ${lista.length ? '' : 'open'}><summary style="cursor:pointer;font-weight:600">Criar pergunta só para ${esc(primeiro(p.nome))}</summary><div class="stack" style="margin-top:12px">${camposPergunta({ tipo: 'texto' }, 'n')}<label class="check"><input type="checkbox" id="nBanco"> <span>Salvar também no banco de perguntas, para usar com outros pacientes</span></label><div><button class="btn" id="nAdd">${ic('plus')}Adicionar pergunta</button></div></div></details>`;
    ligarCamposPergunta('n');
    $('#edIntro').oninput = e => intro = e.target.value;
    $$('[data-txt]').forEach(i => i.oninput = () => { lista[+i.dataset.txt].texto = i.value; });
    $$('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; draw(); });
    $$('[data-dn]').forEach(b => b.onclick = () => { const i = +b.dataset.dn; [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]]; draw(); });
    $$('[data-rm]').forEach(b => b.onclick = () => { lista.splice(+b.dataset.rm, 1); draw(); });
    $$('[data-add]').forEach(b => b.onclick = () => { lista.push(doBanco(S.perguntas.find(x => x.id === b.dataset.add))); draw(); });
    $('#nAdd').onclick = async () => {
      const q = lerCamposPergunta('n'); if (!q) return;
      if ($('#nBanco').checked) { const r = await acao(() => DB.savePergunta({ ...q, padrao: false, ordem: S.perguntas.length }), 'Pergunta salva no banco.'); S.perguntas.push(r); lista.push(doBanco(r)); }
      else lista.push({ id: novoId(), chave: null, banco: null, ...q });
      draw();
    };
  };
  modal({ title: 'Check-in de ' + p.nome, sub: 'Monte as perguntas da vez. O que você deixar aqui vira o modelo para o próximo.', wide: true, body: '<div id="edBody" class="stack"></div>', foot: `<button class="btn" data-close>Cancelar</button><button class="btn" id="edPad">Voltar às perguntas padrão</button><button class="btn primary" id="edOk">Criar check-in</button>` });
  draw();
  $('#edPad').onclick = () => { lista = ativas.filter(b => b.padrao).map(doBanco); draw(); };
  $('#edOk').onclick = async () => {
    lista = lista.filter(q => q.texto.trim()); if (!lista.length) return toast('Adicione pelo menos uma pergunta.');
    const perguntas = lista.map(({ id, chave, texto, tipo, opcoes, min, max, unidade, detalhe, banco }) => ({ id, chave, texto: texto.trim(), tipo, opcoes, min, max, unidade, detalhe, banco }));
    const c = await acao(() => DB.createCheckin({ paciente_id: p.id, intro: intro.trim(), perguntas }));
    S.checkins.unshift(c);
    const r = await acao(() => DB.savePaciente({ id: p.id, modelo: perguntas })); Object.assign(PAC(p.id), r);
    closeModal(); render(); enviar(c);
  };
}
function camposPergunta(q, px){
  return `<label class="f">Pergunta<input id="${px}Txt" value="${esc(q.texto || '')}" placeholder="Ex.: Como foi o jantar fora no sábado?"></label>
  <div class="row"><label class="f">Tipo de resposta<select id="${px}Tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${q.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label class="f" id="${px}OpW">Opções<input id="${px}Op" value="${esc((q.opcoes || []).join(', '))}" placeholder="Separe por vírgula: Baixa, Ok, Alta"></label>
  <label class="f" id="${px}MinW">De<input id="${px}Min" type="number" value="${q.min ?? 0}"></label><label class="f" id="${px}MaxW">Até<input id="${px}Max" type="number" value="${q.max ?? 10}"></label>
  <label class="f" id="${px}UnW">Unidade<input id="${px}Un" value="${esc(q.unidade || '')}" placeholder="kg, L, horas"></label></div>
  <label class="f">Complemento (opcional)<input id="${px}Det" value="${esc(q.detalhe || '')}" placeholder="Ex.: Qual foi o principal?"><span class="h">Abre um campo de texto logo abaixo da resposta.</span></label>`;
}
function ligarCamposPergunta(px){
  const up = () => { const t = $('#' + px + 'Tipo').value; $('#' + px + 'OpW').hidden = !['escolha', 'multipla'].includes(t); $('#' + px + 'MinW').hidden = $('#' + px + 'MaxW').hidden = t !== 'escala'; $('#' + px + 'UnW').hidden = t !== 'numero'; };
  $('#' + px + 'Tipo').onchange = up; up();
}
function lerCamposPergunta(px){
  const texto = $('#' + px + 'Txt').value.trim(), tipo = $('#' + px + 'Tipo').value;
  if (!texto) { toast('Escreva a pergunta.'); return null; }
  const opcoes = ['escolha', 'multipla'].includes(tipo) ? $('#' + px + 'Op').value.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (['escolha', 'multipla'].includes(tipo) && opcoes.length < 2) { toast('Coloque pelo menos duas opções.'); return null; }
  return { texto, tipo, opcoes, min: tipo === 'escala' ? +$('#' + px + 'Min').value : null, max: tipo === 'escala' ? +$('#' + px + 'Max').value : null, unidade: tipo === 'numero' ? $('#' + px + 'Un').value.trim() || null : null, detalhe: $('#' + px + 'Det').value.trim() || null };
}

/* ---------- envio ---------- */
function enviar(c){
  const p = PAC(c.paciente_id); const link = linkEnvio(p, c.token); const msg = msgCheckin(p, c.token);
  modal({ title: 'Check-in pronto', sub: 'Mande para ' + esc(p.nome) + ' pelo WhatsApp.', body: `
    <div class="hint" style="white-space:pre-wrap">${esc(msg)}</div>
    ${linkPaciente(p) ? '<div class="small">Este é o link fixo de ' + esc(primeiro(p.nome)) + '. Ele abre sempre o check-in da vez.</div>' : ''}<div class="row"><input class="in" readonly value="${esc(link)}" aria-label="Link do check-in"><button class="btn" id="cpL" style="flex:0 0 auto">${ic('copy')}Copiar link</button></div>
    ${foneWa(p.whatsapp) ? '' : '<div class="hint warn">Este paciente está sem WhatsApp cadastrado. O WhatsApp vai abrir para você escolher o contato.</div>'}
    <div class="small">O WhatsApp abre com a mensagem escrita; você só aperta enviar. Para o envio sair sozinho, sem clique, seria preciso a API oficial do WhatsApp (paga por mensagem).</div>
    ${c.enviado_em ? `<div class="small">Último envio marcado em ${fmt(c.enviado_em)}.</div>` : ''}`,
    foot: `<button class="btn" id="cpM">${ic('copy')}Copiar mensagem</button><a class="btn wa" id="goWa" target="_blank" rel="noopener" href="${esc(waUrl(p.whatsapp, msg))}">${ic('wa')}Abrir no WhatsApp</a>` });
  $('#cpL').onclick = () => copiar(link); $('#cpM').onclick = () => copiar(msg);
  $('#goWa').onclick = async () => { const r = await DB.updateCheckin(c.id, { enviado_em: new Date().toISOString() }).catch(() => null); if (r) Object.assign(S.checkins.find(x => x.id === c.id), r); setTimeout(() => { closeModal(); render(); }, 300); };
}

/* ---------- ver respostas ---------- */
function respostaTxt(q, a){
  if (!a || a.v === undefined || a.v === null || a.v === '' || (Array.isArray(a.v) && !a.v.length)) return '<span class="small">Sem resposta</span>';
  let v;
  if (q.tipo === 'simnao') v = pill(a.v === 'sim' ? 'Sim' : 'Não', tom(q, a.v));
  else if (q.tipo === 'escala') v = `<b style="font-size:18px">${esc(a.v)}</b><span class="small">/${q.max ?? 10}</span>`;
  else if (q.tipo === 'numero') v = `<b>${esc(String(a.v).replace('.', ','))}</b> ${esc(q.unidade || '')}`;
  else if (q.tipo === 'multipla') v = a.v.map(x => pill(x, tom(q, x))).join(' ');
  else if (q.tipo === 'escolha') v = pill(a.v, tom(q, a.v));
  else v = esc(a.v);
  return v;
}
function anterior(c){ const lst = respondidos(c.paciente_id).filter(x => x.respondido_em < (c.respondido_em || '9')); return lst[lst.length - 1]; }
function verCheckin(c){
  if (!c) return; const p = PAC(c.paciente_id);
  if (c.status === 'aberto') {
    modal({ title: 'Check-in aguardando resposta', sub: esc(p.nome) + ' · criado em ' + fmt(c.criado_em), body: `<ol style="margin:0;padding-left:20px">${c.perguntas.map(q => `<li>${esc(q.texto)}</li>`).join('')}</ol>`, foot: `<button class="btn danger" id="cCanc" style="margin-right:auto">Cancelar check-in</button><button class="btn primary" id="cEnv">${ic('wa')}Enviar ou reenviar</button>` });
    $('#cEnv').onclick = () => enviar(c);
    $('#cCanc').onclick = () => confirmar('Cancelar este check-in?', 'O link para de funcionar. Você pode montar outro depois.', 'Cancelar check-in', async () => { const r = await acao(() => DB.updateCheckin(c.id, { status: 'cancelado' }), 'Check-in cancelado.'); Object.assign(c, r); render(); });
    return;
  }
  const ant = anterior(c);
  const comp = q => { if (!ant) return ''; const qa = ant.perguntas.find(x => chaveDe(x) === chaveDe(q) && x.tipo === q.tipo); const a = qa && ant.respostas?.[qa.id]; if (!a || a.v === undefined || a.v === '') return '';
    if (q.tipo === 'escala' || q.tipo === 'numero') { const now = parseFloat(String(c.respostas?.[q.id]?.v).replace(',', '.')), was = parseFloat(String(a.v).replace(',', '.')); if (isNaN(now) || isNaN(was)) return ''; const d = +(now - was).toFixed(1); return `<span class="delta small">${d === 0 ? '= igual à anterior' : (d > 0 ? '▲ ' : '▼ ') + String(Math.abs(d)).replace('.', ',') + ' (antes ' + String(was).replace('.', ',') + ')'}</span>`; }
    const txt = Array.isArray(a.v) ? a.v.join(', ') : q.tipo === 'simnao' ? (a.v === 'sim' ? 'Sim' : 'Não') : a.v; return q.tipo === 'texto' ? '' : `<div class="small">Antes: ${esc(txt)}</div>`; };
  modal({ title: 'Check-in de ' + p.nome, sub: `Respondido em ${fmt(c.respondido_em)} às ${new Date(c.respondido_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${ant ? ' · comparando com ' + fmt(ant.respondido_em) : ''}`, wide: true, focus: false,
    body: `<div>${c.perguntas.map(q => { const a = c.respostas?.[q.id]; return `<div class="ans"><div class="q">${esc(q.texto)}</div><div><div class="a">${respostaTxt(q, a)}${comp(q)}</div>${a?.d ? `<div class="a" style="margin-top:4px">${esc(a.d)}</div>` : ''}</div></div>`; }).join('')}</div>
    <label class="f">Suas anotações (só você vê)<textarea id="cNota" rows="3" placeholder="O que ajustar, o que conversar na próxima…">${esc(c.nota || '')}</textarea></label>`,
    foot: `<a class="btn" target="_blank" rel="noopener" href="${esc(waUrl(p.whatsapp, 'Oi, ' + primeiro(p.nome) + '! Li o seu check-in. '))}">${ic('wa')}Responder no WhatsApp</a><button class="btn" id="cSalva">Salvar anotação</button><button class="btn primary" id="cRev">${c.revisado_em ? 'Revisado ✓' : 'Marcar como revisado'}</button>` });
  const salvar = async extra => { const r = await acao(() => DB.updateCheckin(c.id, { nota: $('#cNota').value, ...extra })); Object.assign(c, r); };
  $('#cSalva').onclick = async () => { await salvar({}); toast('Anotação salva.'); };
  $('#cRev').onclick = async () => { await salvar(c.revisado_em ? {} : { revisado_em: new Date().toISOString() }); closeModal(); render(); toast('Check-in revisado.'); };
}

/* =================== PERGUNTAS =================== */
function vPerguntas(){
  const ativas = S.perguntas.filter(q => !q.arquivada), arq = S.perguntas.filter(q => q.arquivada);
  return `<div class="toolbar"><div><h1>Banco de perguntas</h1><p class="muted" style="margin:4px 0 0">As marcadas como padrão entram em todo check-in novo. Em cada paciente você tira, troca e cria perguntas só para ele.</p></div><button class="btn primary" id="novaQ">${ic('plus')}Nova pergunta</button></div>
  <section class="panel"><table class="stack"><thead><tr><th>Padrão</th><th>Pergunta</th><th>Tipo</th><th></th></tr></thead><tbody>${ativas.map(q => `<tr><td data-l="Padrão"><label class="check" style="margin:0"><input type="checkbox" data-pad="${q.id}" ${q.padrao ? 'checked' : ''} aria-label="Padrão"></label></td><td data-l="Pergunta">${esc(q.texto)}${q.detalhe ? `<div class="small">Complemento: ${esc(q.detalhe)}</div>` : ''}</td><td data-l="Tipo">${TIPOS[q.tipo]}${q.opcoes?.length ? `<div class="small">${q.opcoes.map(esc).join(' · ')}</div>` : ''}</td><td><button class="btn sm" data-eq="${q.id}">Editar</button></td></tr>`).join('')}</tbody></table></section>
  ${arq.length ? `<details class="panel pad"><summary style="cursor:pointer;font-weight:600">Arquivadas (${arq.length})</summary><div class="qlist" style="margin-top:10px">${arq.map(q => `<div class="qrow"><div class="grow">${esc(q.texto)}</div><button class="btn sm" data-unarq="${q.id}">Restaurar</button></div>`).join('')}</div></details>` : ''}`;
}
BIND.perguntas = () => {
  $('#novaQ').onclick = () => formPergunta();
  $$('[data-eq]').forEach(b => b.onclick = () => formPergunta(S.perguntas.find(q => q.id === b.dataset.eq)));
  $$('[data-pad]').forEach(i => i.onchange = async () => { const q = S.perguntas.find(x => x.id === i.dataset.pad); const r = await acao(() => DB.savePergunta({ id: q.id, padrao: i.checked })); Object.assign(q, r); });
  $$('[data-unarq]').forEach(b => b.onclick = async () => { const q = S.perguntas.find(x => x.id === b.dataset.unarq); Object.assign(q, await acao(() => DB.savePergunta({ id: q.id, arquivada: false }), 'Restaurada.')); render(); });
};
function formPergunta(q){
  const ed = !!q; q = q || { tipo: 'texto' };
  modal({ title: ed ? 'Editar pergunta' : 'Nova pergunta', body: camposPergunta(q, 'b') + `<label class="check"><input type="checkbox" id="bPad" ${q.padrao ? 'checked' : ''}> <span>Entrar como padrão em todo check-in novo</span></label>${ed && q.chave ? '<div class="small">Esta pergunta alimenta um gráfico. Mudar o texto não quebra o histórico.</div>' : ''}`,
    foot: `${ed ? '<button class="btn danger" id="bArq" style="margin-right:auto">Arquivar</button>' : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="bOk">Salvar</button>` });
  ligarCamposPergunta('b');
  $('#bOk').onclick = async () => { const v = lerCamposPergunta('b'); if (!v) return; const row = { ...v, padrao: $('#bPad').checked }; if (ed) row.id = q.id; else row.ordem = S.perguntas.length;
    const r = await acao(() => DB.savePergunta(row), 'Pergunta salva.'); if (ed) Object.assign(q, r); else S.perguntas.push(r); closeModal(); render(); };
  if ($('#bArq')) $('#bArq').onclick = async () => { Object.assign(q, await acao(() => DB.savePergunta({ id: q.id, arquivada: true, padrao: false }), 'Arquivada. Check-ins antigos não mudam.')); closeModal(); render(); };
}

/* =================== CONFIGURAÇÕES =================== */
function vConfig(){
  const c = S.cfg;
  return `<div><h1>Configurações</h1><p class="muted" style="margin:4px 0 0">O que o paciente vê no check-in e na mensagem do WhatsApp.</p></div>
  <section class="panel pad stack"><h2>Seus dados</h2><div class="row"><label class="f">Nome que aparece para o paciente<input id="cfNome" value="${esc(c.nome || '')}" placeholder="André Maximiano"></label><label class="f">CRN<input id="cfCrn" value="${esc(c.crn || '')}" placeholder="CRN-3 00000"></label><label class="f">Seu WhatsApp<input id="cfTel" value="${esc(c.whatsapp || '')}"></label></div></section>
  <section class="panel pad stack"><h2>Mensagem do check-in no WhatsApp</h2><label class="f">Texto<textarea id="cfMsg" rows="4">${esc(c.msg_whatsapp || window.MSG_PADRAO)}</textarea><span class="h">Use {primeiro_nome}, {nome} e {link}. O {link} é obrigatório.</span></label></section>
  <section class="panel pad stack"><h2>Termo de consentimento (LGPD)</h2><label class="f">Texto que o paciente aceita no primeiro check-in<textarea id="cfTermo" rows="5">${esc(c.termo || window.TERMO_PADRAO)}</textarea><span class="h">Sem o aceite, o check-in não é enviado. A data do aceite fica guardada na ficha do paciente.</span></label><div class="small">Política de privacidade completa: <a href="privacidade.html" target="_blank" rel="noopener">privacidade.html</a> (o link aparece para o paciente).</div></section>
  <div><button class="btn primary" id="cfOk">Salvar configurações</button></div>`;
}
BIND.config = () => {
  $('#cfOk').onclick = async () => {
    const msg = $('#cfMsg').value; if (!msg.includes('{link}')) return toast('A mensagem precisa ter {link}.');
    const r = await acao(() => DB.saveConfig({ nome: $('#cfNome').value.trim(), crn: $('#cfCrn').value.trim(), whatsapp: $('#cfTel').value.trim(), msg_whatsapp: msg, termo: $('#cfTermo').value.trim() }), 'Configurações salvas.');
    S.cfg = r || S.cfg; casca(); render();
  };
};

/* =================== LOGIN =================== */
function vLogin(){
  $('#root').innerHTML = `<div class="login"><div class="panel"><div class="brand" style="display:flex;align-items:center;gap:10px;font-weight:700;font-size:22px"><span class="mark" style="width:34px;height:34px;border-radius:9px;background:var(--accent);display:grid;place-items:center"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" style="width:20px;height:20px"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>Retorno</div>
  ${DB.demo ? `<p class="muted" style="margin:0">Modo demonstração: nada sai deste navegador. Entre para testar com pacientes de exemplo.</p><button class="btn primary" id="lDemo">Entrar na demonstração</button>` : `<p class="muted" style="margin:0">Painel de acompanhamento. Acesso só do profissional.</p>
  <label class="f">E-mail<input id="lMail" type="email" autocomplete="username"></label><label class="f">Senha<input id="lPw" type="password" autocomplete="current-password"></label>
  <button class="btn primary" id="lIn">Entrar</button><div class="toolbar"><button class="btn ghost sm" id="lReset">Esqueci a senha</button><button class="btn ghost sm" id="lNew">Criar minha conta</button></div><div class="small" id="lMsg"></div>`}</div></div>`;
  if (DB.demo) { $('#lDemo').onclick = async () => { await DB.login(); if (!(await DB.listPacientes()).length) await semearDemo(); iniciar(); }; return; }
  const msg = t => $('#lMsg').textContent = t;
  $('#lIn').onclick = async () => { if ($('#lIn').disabled) return; $('#lIn').disabled = true; try { await DB.login($('#lMail').value.trim(), $('#lPw').value); iniciar(); } catch (e) { msg('Não entrou: ' + (e.message.includes('Invalid') ? 'e-mail ou senha incorretos.' : e.message)); } finally { if ($('#lIn')) $('#lIn').disabled = false; } };
  $('#lPw').onkeydown = e => { if (e.key === 'Enter') $('#lIn').click(); };
  $('#lNew').onclick = async () => { const em = $('#lMail').value.trim(), pw = $('#lPw').value; if (!em || pw.length < 8) return msg('Preencha o e-mail e uma senha de pelo menos 8 caracteres.'); try { const r = await DB.cadastrar(em, pw); if (r?.session) iniciar(); else msg('Conta criada. Confirme pelo link que chegou no seu e-mail e depois entre aqui.'); } catch (e) { msg(e.message); } };
  $('#lReset').onclick = async () => { const em = $('#lMail').value.trim(); if (!em) return msg('Escreva o seu e-mail primeiro.'); try { await DB.recuperar(em); msg('Enviamos um link para criar uma nova senha.'); } catch (e) { msg(e.message); } };
}
function pedirNovaSenha(){
  modal({ title: 'Criar nova senha', body: '<label class="f">Nova senha<input id="nsPw" type="password" autocomplete="new-password"><span class="h">Pelo menos 8 caracteres.</span></label>', foot: '<button class="btn primary" id="nsOk">Salvar senha</button>' });
  $('#nsOk').onclick = async () => { const pw = $('#nsPw').value; if (pw.length < 8) return toast('Use pelo menos 8 caracteres.'); await acao(() => DB.novaSenha(pw), 'Senha alterada.'); closeModal(); };
}

/* ---------- dados de exemplo (só na demonstração) ---------- */
async function semearDemo(){
  await DB.saveConfig({ nome: 'André Maximiano', crn: 'CRN-3 93144' });
  const banco = (await DB.listPerguntas()).length ? await DB.listPerguntas() : await DB.insertPerguntas(window.PERGUNTAS_PADRAO.map((q, i) => ({ ...q, opcoes: q.opcoes || [], ordem: i })));
  const pad = banco.filter(b => b.padrao).map(doBanco);
  const comPeso = [...pad.slice(0, 11), doBanco(banco.find(b => b.chave === 'peso')), ...pad.slice(11)];
  const mk = async (dados, perg, semanas, gerar, aberto) => {
    const p = await DB.savePaciente(dados);
    for (let w = semanas; w >= 1; w--) {
      const d = addDays(hoje(), -7 * w).toISOString(), r = gerar(semanas - w);
      const resp = {}; perg.forEach(q => { if (r[q.chave] !== undefined) resp[q.id] = r[q.chave]; });
      await DB.createCheckin({ paciente_id: p.id, intro: 'Oi!', perguntas: perg, criado_em: d, enviado_em: d, status: 'respondido', respostas: resp, respondido_em: addDays(d, 1).toISOString(), revisado_em: w > 1 ? addDays(d, 2).toISOString() : null });
    }
    if (aberto) await DB.createCheckin({ paciente_id: p.id, intro: 'Oi!', perguntas: perg, criado_em: addDays(hoje(), -1).toISOString(), enviado_em: addDays(hoje(), -1).toISOString() });
    await DB.savePaciente({ id: p.id, modelo: perg, consentimento_em: addDays(hoje(), -7 * semanas).toISOString() });
  };
  const ad = [6, 7, 7, 8, 8, 9], en = [5, 6, 6, 7, 8, 8], ag = [1.5, 2, 2, 2.5, 2.5, 3], pe = [84.2, 83.6, 83.1, 82.9, 82.2, 81.7];
  await mk({ nome: 'Ana Ribeiro', whatsapp: '19999990001', email: 'ana@exemplo.com', servico: '6 meses', inicio: ymd(addDays(hoje(), -45)), fim: ymd(addDays(hoje(), 135)), frequencia_dias: 7, status: 'ativo', obs: 'Objetivo: emagrecimento. Treina musculação 4x/semana.' }, comPeso, 6, i => ({
    adesao: { v: ad[i] }, seguiu: { v: ['Café da manhã e almoço', 'Quase tudo na semana', 'Marmitas', 'Lanches da tarde', 'Tudo de segunda a sexta', 'Tudo'][i] }, nao_seguiu: { v: ['Jantar', 'Fim de semana', 'Jantar de sexta', 'Sábado', 'Domingo à noite', 'Nada relevante'][i] },
    deslize: i < 4 ? { v: 'sim', d: ['Pizza no sábado', 'Doces no trabalho', 'Aniversário', 'Hambúrguer'][i] } : { v: 'nao' }, fome: { v: ['Alta', 'Alta', 'Ok', 'Ok', 'Ok', 'Ok'][i] }, energia: { v: en[i] }, treino: { v: ['Manteve', 'Manteve', 'Melhorou', 'Melhorou', 'Manteve', 'Melhorou'][i] },
    corpo: { v: ['Ainda não', 'Calça mais folgada', 'Barriga menos inchada', '', 'Cintura menor', 'Roupas mais largas'][i] }, fds: { v: [['Bebi álcool', 'Comi fora'], ['Comi fora'], ['Festa ou evento'], ['Comi fora'], ['Nada fora da rotina'], ['Nada fora da rotina']][i] }, beliscou: i < 3 ? { v: 'sim', d: 'Chocolate' } : { v: 'nao' },
    agua: { v: ag[i] }, peso: { v: pe[i] }, sono: { v: ['Igual', 'Piorou', 'Igual', 'Melhorou', 'Melhorou', 'Igual'][i] }, estresse: { v: ['Maior', 'Maior', 'Igual', 'Igual', 'Menor', 'Menor'][i], d: i < 2 ? 'Fechamento no trabalho' : '' },
    pesagem: { v: ['Às vezes', 'Às vezes', 'Sim, sempre', 'Sim, sempre', 'Sim, sempre', 'Sim, sempre'][i] }, ajuste: { v: ['Mais opções de jantar', 'Lanche para levar', '', 'Trocar o pão', '', 'Nada, está ótimo'][i] } }), false);
  const ad2 = [8, 7, 5, 6], en2 = [7, 7, 5, 6];
  await mk({ nome: 'Rafael Costa', whatsapp: '19999990002', email: '', servico: '3 meses', inicio: ymd(addDays(hoje(), -80)), fim: ymd(addDays(hoje(), 10)), frequencia_dias: 7, status: 'ativo', obs: 'Atleta de corrida, ganho de performance.' }, pad, 4, i => ({
    adesao: { v: ad2[i] }, energia: { v: en2[i] }, agua: { v: [3, 3, 2.5, 3][i] }, fome: { v: ['Ok', 'Ok', 'Alta', 'Ok'][i] }, treino: { v: ['Melhorou', 'Manteve', 'Piorou', 'Manteve'][i], d: i === 2 ? 'Cansado no longão' : '' },
    sono: { v: ['Igual', 'Igual', 'Piorou', 'Igual'][i] }, estresse: { v: ['Igual', 'Igual', 'Maior', 'Igual'][i] }, pesagem: { v: ['Sim, sempre', 'Às vezes', 'Não estou pesando', 'Às vezes'][i] }, deslize: { v: i === 2 ? 'sim' : 'nao', d: i === 2 ? 'Viagem' : '' }, beliscou: { v: 'nao' }, ajuste: { v: i === 2 ? 'Pré-treino mais leve' : '' } }), true);
  await DB.savePaciente({ nome: 'Juliana Prado', whatsapp: '19999990003', servico: '9 meses', inicio: ymd(hoje()), fim: ymd(addDays(hoje(), 270)), frequencia_dias: 14, status: 'ativo', obs: 'Primeira consulta hoje.' });
}

/* ---------- partida ---------- */
let iniciando = null;
function iniciar(){ if (!iniciando) iniciando = _iniciar().finally(() => { iniciando = null; }); return iniciando; }
async function _iniciar(){
  try {
    const s = await DB.session();
    if (!s) return vLogin();
    await carregar(); assinatura = assinar(); casca(); render();
  } catch (e) { console.error(e); $('#root').innerHTML = `<div class="login"><div class="panel pad"><b>Não consegui abrir o painel.</b><p class="small">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div></div>`; }
}
DB.onAuth(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(pedirNovaSenha, 400); });
iniciar();
}
