// Tela do paciente: responde o check-in pelo link.
{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const qs = new URLSearchParams(location.search);
let token = qs.get('t') || '';
const linkFixo = qs.get('p') || '';
let RASC = 'retorno_rascunho_' + token.slice(0, 16);
let C = null, passo = -1, resp = {}, aceite = false, enviando = false;
let telas = [];

const salvaRasc = () => { try { localStorage.setItem(RASC, JSON.stringify({ resp, passo })); } catch (e) {} };
const lerRasc = () => { try { return JSON.parse(localStorage.getItem(RASC)) || null; } catch (e) { return null; } };

function tela(html, foot = ''){
  const total = C && C.perguntas ? C.perguntas.length : 0; const qi = telas[passo]?.tipo === 'q' ? telas[passo].i + 1 : passo >= telas.length - 1 ? total : 0;
  $('#ck').innerHTML = `<header class="ck-top"><div class="who">${C ? esc(C.profissional || 'Seu nutricionista') + (C.crn ? ' · ' + esc(C.crn) : '') : 'Check-in'}</div><b style="font-size:17px">Check-in</b>${total ? `<div class="bar" aria-hidden="true"><i style="width:${Math.round(qi / total * 100)}%"></i></div>` : ''}</header><section class="ck-body">${html}</section>${foot ? `<footer class="ck-foot">${foot}</footer>` : ''}`;
  window.scrollTo(0, 0);
}
function erro(t){ tela(`<div class="hero done"><h1>Ops</h1><p class="muted">${esc(t)}</p></div>`); }

async function abrir(){
  if (!token && !linkFixo) return erro('Este link está incompleto. Peça um novo ao seu nutricionista.');
  try { C = linkFixo ? await DB.abrirPorPaciente(linkFixo) : await DB.abrirCheckin(token); } catch (e) { return erro('Não consegui carregar agora. Verifique a internet e tente de novo.'); }
  if (!C) return erro(linkFixo ? 'Este link não está mais ativo. Fale com o seu nutricionista.' : 'Este check-in não existe mais ou foi cancelado. Peça um novo ao seu nutricionista.');
  if (C.sem_checkin) return tela(`<div class="hero done" style="flex:1"><h1>Oi, ${esc(C.primeiro_nome)}!</h1><p class="muted" style="font-size:17px;margin:0">Nenhum check-in liberado agora. Quando ${esc(C.profissional ? primeiro(C.profissional) : 'o seu nutricionista')} liberar o próximo, é só abrir este mesmo link.</p><p class="small">Dica: salve este link nos favoritos do celular.</p></div>`);
  if (linkFixo) { token = C.token; RASC = 'retorno_rascunho_' + token.slice(0, 16); }
  if (C.status === 'respondido') return obrigado(true);
  telas = [{ tipo: 'capa' }, ...(C.precisa_consentimento ? [{ tipo: 'termo' }] : []), ...C.perguntas.map((q, i) => ({ tipo: 'q', i })), { tipo: 'fim' }];
  const r = lerRasc(); if (r) { resp = r.resp || {}; }
  passo = 0; desenhar();
}

function desenhar(){
  const t = telas[passo];
  if (t.tipo === 'capa') {
    const r = lerRasc();
    return tela(`<div class="hero"><h1>Oi, ${esc(C.primeiro_nome)}!</h1><p style="font-size:17px;margin:0;white-space:pre-wrap">${esc(C.intro)}</p><p class="muted" style="margin:0">${C.perguntas.length} perguntas · uns ${Math.max(2, Math.round(C.perguntas.length * .25))} minutos. Pode pular o que não souber.</p></div>`,
      `<button class="btn primary" id="go">${r && Object.keys(r.resp || {}).length ? 'Continuar de onde parei' : 'Começar'}</button>`), ($('#go').onclick = () => { passo = r && r.passo > 0 && r.passo < telas.length ? r.passo : 1; desenhar(); });
  }
  if (t.tipo === 'termo') {
    tela(`<h2 class="qt">Antes de começar</h2><div class="termo">${esc(C.termo || 'Ao responder, você autoriza o uso destas informações pelo seu nutricionista apenas para acompanhar o seu plano.')}</div><p class="small" style="margin:0"><a href="privacidade.html" target="_blank" rel="noopener">Ler a política de privacidade completa</a></p><label class="check" style="font-size:16px"><input type="checkbox" id="ac" ${aceite ? 'checked' : ''}> <span>Li e concordo</span></label>`,
      `<button class="btn" id="bk">Voltar</button><button class="btn primary" id="nx" ${aceite ? '' : 'disabled'}>Continuar</button>`);
    $('#ac').onchange = e => { aceite = e.target.checked; $('#nx').disabled = !aceite; };
    $('#bk').onclick = () => { passo--; desenhar(); }; $('#nx').onclick = () => { passo++; desenhar(); };
    return;
  }
  if (t.tipo === 'fim') {
    const faltam = C.perguntas.filter(q => vazio(resp[q.id])).length;
    tela(`<div class="hero"><h1>Tudo certo?</h1><p style="font-size:17px;margin:0">${faltam ? `Você deixou ${faltam} ${faltam === 1 ? 'pergunta' : 'perguntas'} em branco. Pode enviar assim mesmo ou voltar para responder.` : 'Você respondeu tudo. É só enviar.'}</p><div class="small" id="em"></div></div>`,
      `<button class="btn" id="bk">Voltar</button><button class="btn primary" id="send">Enviar check-in</button>`);
    $('#bk').onclick = () => { passo--; desenhar(); };
    $('#send').onclick = enviar;
    return;
  }
  pergunta(C.perguntas[t.i], t.i);
}
const vazio = a => !a || ((a.v === undefined || a.v === null || a.v === '' || (Array.isArray(a.v) && !a.v.length)) && !a.d);

function pergunta(q, i){
  const a = resp[q.id] || {}; let campo = '';
  if (q.tipo === 'escala') { const lo = q.min ?? 0, hi = q.max ?? 10; const n = []; for (let v = lo; v <= hi; v++) n.push(v);
    campo = `<div class="scale" role="radiogroup" aria-label="Nota">${n.map(v => `<button type="button" role="radio" aria-checked="${a.v === v}" class="${a.v === v ? 'on' : ''}" data-v="${v}">${v}</button>`).join('')}</div><div class="scale-l"><span>${lo} · muito ruim</span><span>${hi} · excelente</span></div>`; }
  else if (q.tipo === 'escolha' || q.tipo === 'multipla') { const multi = q.tipo === 'multipla'; const sel = multi ? (a.v || []) : a.v;
    campo = `<div class="stack" style="gap:10px">${(q.opcoes || []).map(o => { const on = multi ? sel.includes(o) : sel === o; return `<button type="button" class="opt ${multi ? 'multi' : ''} ${on ? 'on' : ''}" data-o="${esc(o)}" aria-pressed="${on}"><span class="box"></span>${esc(o)}</button>`; }).join('')}</div>${multi ? '<div class="small">Pode marcar mais de uma.</div>' : ''}`; }
  else if (q.tipo === 'simnao') campo = `<div class="stack" style="gap:10px">${[['sim', 'Sim'], ['nao', 'Não']].map(([v, t]) => `<button type="button" class="opt ${a.v === v ? 'on' : ''}" data-o="${v}" aria-pressed="${a.v === v}"><span class="box"></span>${t}</button>`).join('')}</div>`;
  else if (q.tipo === 'numero') campo = `<div class="num"><input id="nv" inputmode="decimal" value="${esc(a.v ?? '')}" placeholder="0" aria-label="Valor"><span>${esc(q.unidade || '')}</span></div>`;
  else campo = `<textarea class="big" id="tv" rows="5" placeholder="Escreva aqui…" aria-label="Resposta">${esc(a.v ?? '')}</textarea>`;
  const det = q.detalhe && q.tipo !== 'texto' ? `<label class="f" style="font-size:15px">${esc(q.detalhe)}<textarea class="big" id="dv" rows="3" placeholder="Opcional">${esc(a.d ?? '')}</textarea></label>` : '';
  const ult = i === C.perguntas.length - 1;
  tela(`<div class="qn">Pergunta ${i + 1} de ${C.perguntas.length}</div><h2 class="qt">${esc(q.texto)}</h2>${campo}${det}`,
    `<button class="btn" id="bk">Voltar</button><button class="btn primary" id="nx">${ult ? 'Revisar e enviar' : vazio(a) ? 'Pular' : 'Próxima'}</button>`);
  const set = patch => { resp[q.id] = { ...(resp[q.id] || {}), ...patch }; salvaRasc(); $('#nx').textContent = ult ? 'Revisar e enviar' : vazio(resp[q.id]) ? 'Pular' : 'Próxima'; };
  document.querySelectorAll('.scale button').forEach(b => b.onclick = () => { set({ v: +b.dataset.v }); document.querySelectorAll('.scale button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
  document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const o = b.dataset.o;
    if (q.tipo === 'multipla') { let s = [...(resp[q.id]?.v || [])]; const excl = /^nada/i; s = s.includes(o) ? s.filter(x => x !== o) : excl.test(o) ? [o] : [...s.filter(x => !excl.test(x)), o]; set({ v: s }); document.querySelectorAll('.opt').forEach(x => { const on = s.includes(x.dataset.o); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }
    else { set({ v: o }); document.querySelectorAll('.opt').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
  });
  if ($('#nv')) $('#nv').oninput = e => { const s = e.target.value.replace(',', '.').replace(/[^\d.]/g, ''); set({ v: s === '' ? '' : s }); };
  if ($('#tv')) $('#tv').oninput = e => set({ v: e.target.value });
  if ($('#dv')) $('#dv').oninput = e => set({ d: e.target.value });
  $('#bk').onclick = () => { passo--; desenhar(); };
  $('#nx').onclick = () => {
    const v = resp[q.id]?.v;
    if (q.tipo === 'numero' && v !== undefined && v !== '' && (isNaN(+v) || (q.min != null && +v < q.min) || (q.max != null && +v > q.max))) { alertar('Confira esse número.'); return; }
    passo++; salvaRasc(); desenhar();
  };
}
function alertar(t){ const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }

async function enviar(){
  if (enviando) return; enviando = true; const b = $('#send'); b.disabled = true; b.textContent = 'Enviando…';
  const limpo = {};
  C.perguntas.forEach(q => { const a = resp[q.id]; if (!a || vazio(a)) return; const o = {};
    if (a.v !== undefined && a.v !== '') o.v = q.tipo === 'numero' ? +a.v : a.v; if (a.d && a.d.trim()) o.d = a.d.trim().slice(0, 2000);
    if (typeof o.v === 'string') o.v = o.v.slice(0, 4000); limpo[q.id] = o; });
  try {
    const ok = await DB.responderCheckin(token, limpo, aceite);
    if (!ok) return obrigado(true);
    try { localStorage.removeItem(RASC); } catch (e) {}
    obrigado(false);
  } catch (e) {
    enviando = false; b.disabled = false; b.textContent = 'Tentar de novo';
    $('#em').textContent = /consentimento/.test(e.message) ? 'Falta aceitar o termo do início.' : 'Não consegui enviar. Suas respostas estão salvas neste celular; confira a internet e tente de novo.';
  }
}
function obrigado(ja){
  tela(`<div class="hero done" style="flex:1"><div class="ok"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1>${ja ? 'Check-in já respondido' : 'Recebido!'}</h1><p class="muted" style="font-size:17px;margin:0">${ja ? 'Este check-in já foi enviado. Obrigado!' : `Obrigado, ${esc(C?.primeiro_nome || '')}. ${esc(C?.profissional ? primeiro(C.profissional) : 'Seu nutricionista')} vai ler tudo e te dar um retorno.`}</p><p class="small">Pode fechar esta página.</p></div>`);
}
const primeiro = n => String(n || '').trim().split(/\s+/)[0];
abrir();
}
