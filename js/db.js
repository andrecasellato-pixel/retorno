// Camada de dados: Supabase (real) ou demonstração (localStorage).
(function () {
  const cfg = window.RETORNO_CONFIG || {};
  const REAL = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  const tok = () => uid().replace(/-/g, '') + uid().replace(/-/g, '');
  const nowIso = () => new Date().toISOString();

  /* ===================== SUPABASE ===================== */
  function supabaseBackend() {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true } });
    const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    return {
      demo: false,
      async session() { const { data } = await sb.auth.getSession(); return data.session ? { email: data.session.user.email } : null; },
      async login(email, senha) { ok(await sb.auth.signInWithPassword({ email, password: senha })); },
      async cadastrar(email, senha) { return ok(await sb.auth.signUp({ email, password: senha, options: { emailRedirectTo: location.origin + location.pathname } })); },
      async recuperar(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
      async novaSenha(senha) { ok(await sb.auth.updateUser({ password: senha })); },
      onAuth(fn) { sb.auth.onAuthStateChange((ev) => fn(ev)); },
      async sair() { await sb.auth.signOut(); },

      async getConfig() { return ok(await sb.from('config').select('*').maybeSingle()) || {}; },
      async saveConfig(c) { const row = { nome: c.nome, crn: c.crn, whatsapp: c.whatsapp, msg_whatsapp: c.msg_whatsapp, termo: c.termo, updated_at: nowIso() }; return ok(await sb.from('config').upsert(row).select().single()); },

      async listPerguntas() { return ok(await sb.from('perguntas').select('*').order('ordem').order('created_at')); },
      async savePergunta(p) {
        const row = { ...p }; delete row.owner; delete row.created_at;
        if (row.id) { const id = row.id; delete row.id; return ok(await sb.from('perguntas').update(row).eq('id', id).select().single()); }
        delete row.id; return ok(await sb.from('perguntas').insert(row).select().single());
      },
      async insertPerguntas(list) { return ok(await sb.from('perguntas').insert(list).select()); },

      async listPacientes() { return ok(await sb.from('pacientes').select('*').order('nome')); },
      async savePaciente(p) {
        const row = { ...p }; delete row.owner; delete row.created_at; delete row.consentimento_em; delete row.link_token;
        if (row.id) { const id = row.id; delete row.id; return ok(await sb.from('pacientes').update(row).eq('id', id).select().single()); }
        delete row.id; return ok(await sb.from('pacientes').insert(row).select().single());
      },
      async deletePaciente(id) { ok(await sb.from('pacientes').delete().eq('id', id)); },

      async listCheckins() { return ok(await sb.from('checkins').select('*').order('criado_em', { ascending: false })); },
      async createCheckin(c) { return ok(await sb.from('checkins').insert(c).select().single()); },
      async updateCheckin(id, patch) { return ok(await sb.from('checkins').update(patch).eq('id', id).select().single()); },
      async deleteCheckin(id) { ok(await sb.from('checkins').delete().eq('id', id)); },

      async abrirCheckin(token) { return ok(await sb.rpc('checkin_abrir', { p_token: token })); },
      async abrirPorPaciente(link) { return ok(await sb.rpc('checkin_paciente_abrir', { p_link: link })); },
      async responderCheckin(token, respostas, consent) { return ok(await sb.rpc('checkin_responder', { p_token: token, p_respostas: respostas, p_consentimento: !!consent })); }
    };
  }

  /* ===================== DEMONSTRAÇÃO ===================== */
  function demoBackend() {
    const KEY = 'retorno_demo_v1';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
    let mem = load();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
    if (!mem) { mem = { logged: false, config: {}, perguntas: [], pacientes: [], checkins: [] }; }
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const up = (arr, obj, def = {}) => { if (obj.id) { const i = arr.findIndex(x => x.id === obj.id); arr[i] = { ...arr[i], ...obj }; return arr[i]; } const n = { id: uid(), created_at: nowIso(), ...def, ...obj }; arr.push(n); return n; };
    return {
      demo: true,
      async session() { return mem.logged ? { email: 'demonstracao@retorno' } : null; },
      async login() { mem.logged = true; save(); },
      async cadastrar() { mem.logged = true; save(); return {}; },
      async recuperar() {}, async novaSenha() {}, onAuth() {},
      async sair() { mem.logged = false; save(); },
      async resetDemo() { localStorage.removeItem(KEY); mem = { logged: true, config: {}, perguntas: [], pacientes: [], checkins: [] }; save(); },

      async getConfig() { return clone(mem.config); },
      async saveConfig(c) { mem.config = { ...mem.config, ...c }; save(); return clone(mem.config); },
      async listPerguntas() { return clone(mem.perguntas.slice().sort((a, b) => a.ordem - b.ordem)); },
      async savePergunta(p) { const r = up(mem.perguntas, p, { arquivada: false, opcoes: [] }); save(); return clone(r); },
      async insertPerguntas(list) { const out = list.map(p => up(mem.perguntas, p, { arquivada: false, opcoes: [] })); save(); return clone(out); },
      async listPacientes() { return clone(mem.pacientes.slice().sort((a, b) => a.nome.localeCompare(b.nome))); },
      async savePaciente(p) { const r = up(mem.pacientes, p, { status: 'ativo', frequencia_dias: 7, link_token: tok() }); save(); return clone(r); },
      async deletePaciente(id) { mem.pacientes = mem.pacientes.filter(p => p.id !== id); mem.checkins = mem.checkins.filter(c => c.paciente_id !== id); save(); },
      async listCheckins() { return clone(mem.checkins.slice().sort((a, b) => b.criado_em.localeCompare(a.criado_em))); },
      async createCheckin(c) { const n = { id: uid(), token: tok(), status: 'aberto', criado_em: nowIso(), ...c }; mem.checkins.push(n); save(); return clone(n); },
      async updateCheckin(id, patch) { const c = mem.checkins.find(x => x.id === id); Object.assign(c, patch); save(); return clone(c); },
      async deleteCheckin(id) { mem.checkins = mem.checkins.filter(c => c.id !== id); save(); },
      async abrirCheckin(token) {
        mem = load() || mem; const c = mem.checkins.find(x => x.token === token);
        if (!c || c.status === 'cancelado') return null; const p = mem.pacientes.find(x => x.id === c.paciente_id) || { nome: '' };
        return { primeiro_nome: p.nome.trim().split(' ')[0], profissional: mem.config.nome || '', crn: mem.config.crn || '', intro: c.intro || '', perguntas: c.perguntas, status: c.status, respondido_em: c.respondido_em, precisa_consentimento: !p.consentimento_em, termo: mem.config.termo || '' };
      },
      async abrirPorPaciente(link) {
        mem = load() || mem; const p = mem.pacientes.find(x => x.link_token === link);
        if (!p || p.status === 'finalizado') return null;
        const c = mem.checkins.filter(x => x.paciente_id === p.id && x.status === 'aberto').sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0];
        if (!c) return { sem_checkin: true, primeiro_nome: p.nome.trim().split(' ')[0], profissional: mem.config.nome || '', crn: mem.config.crn || '' };
        return { ...(await this.abrirCheckin(c.token)), token: c.token };
      },
      async responderCheckin(token, respostas, consent) {
        mem = load() || mem; const c = mem.checkins.find(x => x.token === token);
        if (!c || c.status !== 'aberto') return false; const p = mem.pacientes.find(x => x.id === c.paciente_id);
        if (!p.consentimento_em && !consent) throw new Error('consentimento_obrigatorio');
        if (!p.consentimento_em) p.consentimento_em = nowIso();
        Object.assign(c, { respostas, status: 'respondido', respondido_em: nowIso() }); save(); return true;
      },
      _mem: () => mem, _save: save
    };
  }

  window.DB = REAL ? supabaseBackend() : demoBackend();
})();
