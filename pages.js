/* Escala Zap — páginas */
/* ---------- Kanban ---------- */
async function pg_kanban(v) {
  v.innerHTML = `<div class="pg">${pgHead('Funil de vendas', `<button class="btn sec peq" id="kRef">${I('refresh', 18)} Atualizar</button>`)}<div class="kb" id="kb"><div class="spin" style="margin:auto"></div></div></div>`;
  $('#kRef').onclick = () => pg_kanban(v);
  let cs = []; try { cs = await api('chats', { limit: 1500 }) || [] } catch (e) { }
  if (!document.body.contains(v) || !$('#kb')) return;
  cs.forEach(c => S.chats.set(c.id, Object.assign(S.chats.get(c.id) || {}, c)));
  const etp = etapas().slice(); cs.forEach(c => { if (c.etapa && !etp.includes(c.etapa)) etp.push(c.etapa) });
  const kb = $('#kb');
  kb.innerHTML = etp.map(e => { const l = cs.filter(c => (c.etapa || etp[0]) === e); return `<div class="kcol" data-e="${esc(e)}"><div class="kh">${esc(e)} <span class="n">${l.length}</span></div><div class="kl">${l.slice(0, 300).map(c => `<div class="kcard" draggable="true" data-id="${c.id}">${avatar(c, 'p')}<div class="t"><b>${esc(nomeC(c))}</b><span>${(c.tags || []).slice(0, 2).map(t => '#' + esc(t)).join(' ')} ${esc(c.ultima || '')}</span></div></div>`).join('')}</div></div>` }).join('');
  let drag = null;
  $$('.kcard', kb).forEach(k => { k.ondragstart = e => { drag = +k.dataset.id; e.dataTransfer.effectAllowed = 'move' }; k.onclick = () => { S.cur = +k.dataset.id; ir('chats') } });
  $$('.kcol', kb).forEach(col => {
    col.ondragover = e => { e.preventDefault(); col.classList.add('drop') }; col.ondragleave = () => col.classList.remove('drop');
    col.ondrop = async e => { e.preventDefault(); col.classList.remove('drop'); if (!drag) return; const c = S.chats.get(drag); const card = $(`.kcard[data-id="${drag}"]`, kb); $('.kl', col).prepend(card); drag = null; await salvarContato(c, { etapa: col.dataset.e }); $$('.kcol', kb).forEach(cl => $('.n', cl).textContent = $$('.kcard', cl).length) };
  });
  // celular: toque longo abre seletor
  $$('.kcard', kb).forEach(k => { let t; k.ontouchstart = () => { t = setTimeout(() => { const c = S.chats.get(+k.dataset.id); const m = modal('Mover ' + esc(nomeC(c)), `<div>${etp.map(e => `<div class="linha-acao v" data-e="${esc(e)}" style="border-radius:10px">${I('funnel')} ${esc(e)}</div>`).join('')}</div>`); $$('[data-e]', m).forEach(x => x.onclick = async () => { m.fechar(); await salvarContato(c, { etapa: x.dataset.e }); pg_kanban(v) }) }, 600) }; k.ontouchend = () => clearTimeout(t) });
}
/* ---------- Contatos ---------- */
async function pg_contatos(v) {
  v.innerHTML = `<div class="pg">${pgHead('Contatos', `<button class="btn sec peq" id="cImp">${I('upload', 18)} <span class="so-desk">Importar</span></button><button class="btn sec peq" id="cExp">${I('download', 18)} <span class="so-desk">Exportar</span></button><button class="btn peq" id="cNovo">${I('plus', 18)} Novo</button>`)}
  <div class="pg-b"><div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px"><div class="busca" style="padding:0;flex:1;min-width:220px"><div class="box">${I('search', 20)}<input id="cBusca" placeholder="Buscar por nome ou número"></div></div>
  <select id="cEt" class="pill"><option value="">Todas as etapas</option>${etapas().map(e => `<option>${esc(e)}</option>`).join('')}</select>
  <select id="cTag" class="pill"><option value="">Todas as etiquetas</option>${S.tags.map(t => `<option>${esc(t)}</option>`).join('')}</select>
  <button class="btn peq" id="cFluxo">${I('play', 18)} Iniciar fluxo nos selecionados</button></div><div id="cTb"><div class="spin" style="margin:auto"></div></div></div></div>`;
  let lista = [];
  const load = async () => { lista = await api('chats', { q: $('#cBusca').value, etapa: $('#cEt').value, tag: $('#cTag').value, limit: 2000 }) || []; render() };
  const render = () => { if (!$('#cTb')) return; $('#cTb').innerHTML = lista.length ? `<table class="tb"><tr><th style="width:30px"><input type="checkbox" id="cAll"></th><th>Contato</th><th class="so-desk">Número</th><th>Etapa</th><th class="so-desk">Etiquetas</th><th class="so-desk">Última msg</th></tr>${lista.map(c => `<tr><td><input type="checkbox" class="cSel" value="${c.id}"></td><td><a href="#" data-id="${c.id}" style="color:inherit;text-decoration:none;display:flex;align-items:center;gap:10px">${avatar(c, 'p')}${esc(nomeC(c))}</a></td><td class="so-desk">${esc(fmtNum(c.numero))}</td><td>${esc(c.etapa)}</td><td class="so-desk">${(c.tags || []).map(t => `<span class="tg">${esc(t)}</span>`).join('')}</td><td class="so-desk" style="color:var(--txt2)">${fmtLista(c.ultima_em)}</td></tr>`).join('')}</table><p style="color:var(--txt2);font-size:13px;margin-top:10px">${lista.length} contato(s)</p>` : '<div class="vazio">Nenhum contato.</div>';
    const all = $('#cAll'); if (all) all.onchange = () => $$('.cSel').forEach(x => x.checked = all.checked);
    $$('#cTb a[data-id]').forEach(a => a.onclick = e => { e.preventDefault(); const c = lista.find(x => x.id == a.dataset.id); S.chats.set(c.id, c); S.cur = c.id; ir('chats') }) };
  $('#cBusca').oninput = debounce(load, 350); $('#cEt').onchange = load; $('#cTag').onchange = load;
  $('#cNovo').onclick = () => novaConversa();
  $('#cFluxo').onclick = () => { const ids = $$('.cSel:checked').map(x => +x.value); if (!ids.length) return toast('Selecione contatos'); iniciarFluxoModal(ids) };
  $('#cExp').onclick = () => { const rows = [['nome', 'numero', 'etapa', 'etiquetas', 'nota']].concat(lista.map(c => [c.nome || '', c.numero || '', c.etapa || '', (c.tags || []).join('|'), (c.nota || '').replace(/\n/g, ' ')])); const csv = rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'contatos-escala-zap.csv'; a.click() };
  $('#cImp').onclick = () => {
    const m = modal('Importar contatos', `<p style="color:var(--txt2);font-size:14px;line-height:1.5;margin-bottom:12px">Arquivo CSV com as colunas <b>numero</b>, <b>nome</b> e (opcional) <b>etiquetas</b> separadas por <b>|</b>. Ou cole um número por linha.</p><div class="campo"><label>Arquivo CSV</label><input type="file" id="iArq" accept=".csv,.txt"></div><div class="campo"><label>Ou cole aqui (numero;nome)</label><textarea id="iTxt" rows="6" placeholder="5582999999999;Maria"></textarea></div><div class="campo"><label>Etiqueta para todos (opcional)</label><input id="iTag" placeholder="ex.: lista-black-friday"></div><div id="iProg" style="color:var(--txt2);font-size:13px"></div>`,
      [{ t: 'Cancelar', cls: 'sec' }, { t: 'Importar', f: async () => {
        let txt = $('#iTxt').value; const f = $('#iArq').files[0]; if (f) txt += '\n' + await f.text();
        const linhas = txt.split(/\r?\n/).map(l => l.split(/[;,\t]/).map(s => s.replace(/^"|"$/g, '').trim())).filter(l => l[0] && /\d{8}/.test(l[0].replace(/\D/g, '')));
        if (!linhas.length) throw new Error('Nenhum número encontrado');
        const tg = $('#iTag').value.trim(); let ok = 0;
        for (const l of linhas) { let n = l[0].replace(/\D/g, ''); if (n.length <= 11) n = '55' + n; try { const r = await api('contact_new', { numero: n, nome: l[1] || '' }); const tags = (l[2] || '').split('|').map(s => s.trim()).filter(Boolean); if (tg) tags.push(tg); if (r && r.id && tags.length) await api('contact_upd', { cid: r.id, tags: [...new Set((r.tags || []).concat(tags))] }); ok++; $('#iProg').textContent = ok + ' / ' + linhas.length } catch (e) { } }
        toast(ok + ' contato(s) importado(s)'); if (tg && !S.tags.includes(tg)) S.tags.push(tg); load();
      } }]);
  };
  load();
}
/* ---------- Fluxos / Automações (listas) ---------- */
function gatTxt(f) { const g = f.gatilho || {}; return ({ palavra: '💬 Palavra-chave: <b>' + esc(g.palavras || '') + '</b>', primeira: '👋 Primeira mensagem do contato', qualquer: '📩 Qualquer mensagem', tag: '🏷️ Etiqueta adicionada: <b>' + esc(g.tag || '') + '</b>', etapa: '🧭 Entrou na etapa: <b>' + esc(g.etapa || '') + '</b>' }[g.tipo] || '✋ Só manual / disparo / outro fluxo') + (g.inst ? '<br>📱 Só no número: <b>' + esc(((S.insts || []).find(i => i.nome === g.inst) || {}).rotulo || g.inst) + '</b>' : '') }
function listaFluxos(v, tipo, fresco) {
  if (tipo !== 'auto') setTimeout(preFluxos, 400);
  if (!fresco) { const vw = S.view; const sig = () => JSON.stringify(S.flows.map(f => [f.id, f.nome, f.ativo, f.execs])); const antes = sig(); boot().then(() => { if (S.view === vw && document.body.contains(v) && !$('#editor') && sig() !== antes) listaFluxos(v, tipo, 1) }).catch(() => { }) }
  const auto = tipo === 'auto';
  const fl = S.flows.filter(f => (f.tipo === 'auto') === auto);
  v.innerHTML = `<div class="pg">${pgHead(auto ? 'Automações' : 'Chatbots e fluxos', `<button class="btn peq" id="fNovo">${I('plus', 18)} ${auto ? 'Nova automação' : 'Novo fluxo'}</button>`)}<div class="pg-b">${avisoQR()}
  <p style="color:var(--txt2);margin-bottom:16px;font-size:14px;line-height:1.5">${auto ? 'Automações rodam sozinhas quando algo acontece (mensagem recebida, etiqueta, etapa do funil...) e executam ações em sequência. Rodam junto com os chatbots.' : 'Monte conversas arrastando blocos: mensagens, áudios, fotos, vídeos, perguntas com menu, condições, IA, webhooks e mais.'}</p>
  ${fl.length ? `<div class="grid">${fl.map(f => `<div class="card"><h3>${I(auto ? 'bolt' : 'flow', 20, 'color:var(--verde)')} <span style="flex:1">${esc(f.nome)}</span>${isAdm() ? sw(f.ativo).replace('<input', `<input data-on="${f.id}"`) : (f.ativo ? '<span class="tg">ligado</span>' : '')}</h3><div class="s">${gatTxt(f)}</div><div class="s">▶ ${f.execs || 0} execuções · editado ${fmtLista(f.atualizado)}</div>${isAdm() ? `<div class="acoes"><button class="btn peq" data-ed="${f.id}">${I('edit', 16)} Editar</button><button class="btn sec peq" data-dup="${f.id}">${I('copy', 16)}</button><button class="btn sec peq" data-del="${f.id}">${I('trash', 16)}</button></div>` : ''}</div>`).join('')}</div>`
      : `<div class="vazio" style="padding:60px 20px">${I(auto ? 'bolt' : 'flow', 64, 'margin:0 auto 16px;color:var(--verde)')}<b style="font-size:17px;color:var(--txt)">${auto ? 'Nenhuma automação ainda' : 'Nenhum fluxo ainda'}</b><br>${auto ? 'Ex.: quando receber "preço" → adicionar etiqueta e avisar o vendedor.' : 'Ex.: boas-vindas com menu → áudio → vídeo → pede o nome → passa pro atendente.'}<br><br><button class="btn" id="fNovo2">${I('plus', 18)} Criar agora</button></div>`}</div></div>`;
  const novo = () => auto ? editarAuto(null) : editarFluxo(null);
  if (!isAdm()) { $$('#fNovo,#fNovo2').forEach(b => b.remove()) } else { $('#fNovo').onclick = novo; if ($('#fNovo2')) $('#fNovo2').onclick = novo }
  $$('[data-ed]').forEach(b => b.onclick = () => auto ? editarAuto(b.dataset.ed) : editarFluxo(b.dataset.ed));
  $$('[data-on]').forEach(b => b.onchange = async () => { const r = await api('flow_save', { id: b.dataset.on, ativo: b.checked }); if (r && r.id) { Object.assign(S.flows.find(f => f.id === r.id), r); toast(b.checked ? 'Ligado ✅' : 'Desligado') } });
  $$('[data-dup]').forEach(b => b.onclick = async () => { const r = await api('flow_dup', { id: b.dataset.dup }); if (r && r.id) { S.flows.unshift(r); listaFluxos(v, tipo); toast('Duplicado') } });
  $$('[data-del]').forEach(b => b.onclick = async () => { const f = S.flows.find(x => x.id === b.dataset.del); if (await confirma('Apagar <b>' + esc(f.nome) + '</b>?', 'Apagar')) { await api('flow_del', { id: f.id }); S.flows = S.flows.filter(x => x.id !== f.id); listaFluxos(v, tipo) } });
}
function pg_fluxos(v) { listaFluxos(v, 'fluxo') }
function pg_automacoes(v) { listaFluxos(v, 'auto') }
/* ---------- Disparos ---------- */
async function pg_disparos(v) {
  v.innerHTML = `<div class="pg">${pgHead('Disparos em massa', `<button class="btn peq" id="dNovo">${I('plus', 18)} Novo disparo</button>`)}<div class="pg-b">
  <div class="card" style="margin-bottom:18px;background:#fff8e1;color:#5c4400;box-shadow:none;${document.body.classList.contains('dark') ? 'background:#3a3100;color:#ffd279' : ''}"><div class="s" style="color:inherit">⚠️ Para não ter o número bloqueado: dispare só para quem já conversou com você, use intervalo de 20s ou mais e personalize com {{primeiro_nome}}.</div></div>
  <div id="dLista"><div class="spin" style="margin:auto"></div></div></div></div>`;
  $('#dNovo').onclick = () => novoDisparo(v);
  const r = await api('camp_list').catch(() => []) || [];
  if (!$('#dLista')) return;
  $('#dLista').innerHTML = r.length ? `<table class="tb"><tr><th>Disparo</th><th class="so-desk">Fluxo</th><th>Progresso</th><th class="so-desk">Criado</th><th></th></tr>${r.map(c => { const p = c.total ? Math.round(c.feitos / c.total * 100) : 0; return `<tr><td><b>${esc(c.nome)}</b><div style="font-size:12px;color:var(--txt2)">${c.total} contatos · ${c.intervalo}s</div></td><td class="so-desk">${esc(c.fluxo || '-')}</td><td style="min-width:120px"><div class="barra"><i style="width:${p}%"></i></div><span style="font-size:12px;color:var(--txt2)">${c.feitos}/${c.total}${c.pendentes ? ' · na fila' : ''}</span></td><td class="so-desk" style="color:var(--txt2)">${fmtLista(c.criado)}</td><td>${c.pendentes ? `<button class="btn sec peq" data-stop="${c.id}">Parar</button>` : '✅'}</td></tr>` }).join('')}</table>` : '<div class="vazio">Nenhum disparo ainda.</div>';
  $$('[data-stop]').forEach(b => b.onclick = async () => { const x = await api('camp_stop', { id: b.dataset.stop }); toast((x && x.cancelados || 0) + ' envios cancelados'); pg_disparos(v) });
}
function novoDisparo(v) {
  if (!S.flows.length) return toast('Crie antes o fluxo com a mensagem do disparo (Chatbots e fluxos)');
  const m = modal('Novo disparo', `<div class="campo"><label>Nome do disparo</label><input id="nN" placeholder="Ex.: Promoção sexta"></div>
  <div class="campo"><label>Fluxo que será enviado</label><select id="nF">${S.flows.map(f => `<option value="${f.id}">${esc(f.nome)}</option>`).join('')}</select><span class="dica">Monte a mensagem (texto, áudio, vídeo...) como um fluxo e escolha aqui.</span></div>
  <div class="campo"><label>Para quem — etiquetas (vazio = todos)</label><select id="nT" multiple size="4">${S.tags.map(t => `<option>${esc(t)}</option>`).join('')}</select></div>
  <div class="campo"><label>Excluir quem tem a etiqueta</label><select id="nX" multiple size="3">${S.tags.map(t => `<option>${esc(t)}</option>`).join('')}</select></div>
  <div class="campo"><label>Etapa do funil</label><select id="nE"><option value="">Todas</option>${etapas().map(e => `<option>${esc(e)}</option>`).join('')}</select></div>
  ${S.insts.length > 1 ? `<div class="campo"><label>Só contatos do número</label><select id="nI"><option value="">Todos</option>${S.insts.map(i => `<option value="${esc(i.nome)}">${esc(i.rotulo)}</option>`).join('')}</select></div>` : ''}
  <div class="campo"><label>Intervalo entre contatos (segundos)</label><input id="nInt" type="number" min="5" value="25"></div>
  <div class="campo"><label>Começar em (vazio = agora)</label><input id="nIni" type="datetime-local"></div>`,
    [{ t: 'Cancelar', cls: 'sec' }, { t: I('send', 18) + ' Disparar', f: async () => {
      const sel = id => [...$(id).selectedOptions].map(o => o.value);
      const ini = $('#nIni').value ? new Date($('#nIni').value).toISOString() : null;
      const r = await api('camp_create', { nome: $('#nN').value, flow_id: $('#nF').value, tags: sel('#nT'), sem_tags: sel('#nX'), etapa: $('#nE').value, inst: $('#nI') ? $('#nI').value : '', intervalo: Math.max(5, +$('#nInt').value || 25), inicio: ini });
      if (!r || !r.total) throw new Error('Nenhum contato encontrado com esse filtro');
      toast('🚀 Disparo criado para ' + r.total + ' contatos'); pg_disparos(v);
    } }], 'lg');
}
/* ---------- Conexões ---------- */
async function pg_conexoes(v) {
  if (!v.querySelector('.pg')) v.innerHTML = `<div class="pg">${pgHead('Conexões')}<div class="pg-b"><div class="spin" style="margin:auto"></div></div></div>`;
  try { await boot() } catch (e) { }
  if (!document.body.contains(v) || S.view !== 'conexoes') return;
  v.innerHTML = `<div class="pg">${pgHead('Conexões', isAdm() ? `<button class="btn peq" id="xNovo">${I('plus', 18)} Conectar número</button>` : '')}<div class="pg-b">
  ${S.insts.length ? `<div class="grid">${S.insts.map(i => `<div class="card"><h3>${i.foto ? `<div class="av p" style="background-image:url('${esc(i.foto)}')"></div>` : I('phone', 22, 'color:var(--verde)')}<span style="flex:1">${esc(i.rotulo || 'WhatsApp')}</span></h3>
   <div class="s">${esc(fmtNum(i.numero) || 'Número ainda não conectado')}</div>
   <div class="status ${esc(i.status)}"><i></i>${{ open: 'Conectado', qr: 'Aguardando leitura do QR', connecting: 'Conectando...', close: 'Desconectado' }[i.status] || esc(i.status)}</div>
   ${isAdm() ? `<div class="acoes">${i.status !== 'open' ? `<button class="btn peq" data-qr="${i.id}">${I('refresh', 16)} Conectar</button>${i.k ? `<button class="btn sec peq" data-lk="${i.id}.${i.k}">🔗 Copiar link do QR</button>` : ''}` : `<button class="btn sec peq" data-st="${i.id}">${I('refresh', 16)} Verificar</button><button class="btn sec peq" data-out="${i.id}">Desconectar</button>`}<button class="btn sec peq" data-ren="${i.id}">${I('edit', 16)}</button><button class="btn sec peq" data-del="${i.id}">${I('trash', 16)}</button></div>` : ''}</div>`).join('')}</div>`
      : `<div class="vazio" style="padding:60px 20px">${I('phone', 64, 'margin:0 auto 16px;color:var(--verde)')}<b style="font-size:17px;color:var(--txt)">Conecte seu primeiro WhatsApp</b><br>É só ler o QR Code com o celular, igual ao WhatsApp Web.<br><br>${isAdm() ? `<button class="btn" id="xNovo2">${I('plus', 18)} Conectar número</button>` : ''}</div>`}</div></div>`;
  const novo = async () => {
    const rot = await new Promise(res => { const m = modal('Conectar número', `<div class="campo"><label>Nome da conexão</label><input id="xRot" placeholder="Ex.: Comercial, Suporte, Loja"></div>`, [{ t: 'Cancelar', cls: 'sec', f: () => res(null) }, { t: 'Gerar QR Code', f: () => res($('#xRot').value || 'WhatsApp') }]); m.onclose = () => res(null); setTimeout(() => $('#xRot').focus(), 50) });
    if (!rot) return; toast('Criando conexão...');
    const r = await api('inst_create', { rotulo: rot }, 1); if (!r || !r.id) return toast('Erro ao criar conexão');
    S.insts.push(r); telaQR(r, v);
  };
  if ($('#xNovo')) $('#xNovo').onclick = novo; if ($('#xNovo2')) $('#xNovo2').onclick = novo;
  $$('[data-qr]').forEach(b => b.onclick = () => telaQR(S.insts.find(i => i.id === b.dataset.qr), v));
  $$('[data-lk]').forEach(b => b.onclick = () => { const u = location.origin + '/#qr=' + b.dataset.lk; navigator.clipboard.writeText(u).then(() => toast('Link copiado! Manda pra pessoa abrir e escanear.'), () => prompt('Copie o link:', u)) });
  $$('[data-st]').forEach(b => b.onclick = async () => { const r = await api('inst_get', { id: b.dataset.st, acao: 'estado' }); toast(r && r.status === 'open' ? '✅ Conectado' : 'Status: ' + (r && r.status)); pg_conexoes(v) });
  $$('[data-out]').forEach(b => b.onclick = async () => { if (await confirma('Desconectar este número? Os chatbots dele param até conectar de novo.', 'Desconectar')) { await api('inst_get', { id: b.dataset.out, acao: 'sair' }); pg_conexoes(v) } });
  $$('[data-del]').forEach(b => b.onclick = async () => { if (await confirma('Remover esta conexão? As conversas continuam salvas.', 'Remover')) { await api('inst_get', { id: b.dataset.del, acao: 'apagar' }); pg_conexoes(v) } });
  $$('[data-ren]').forEach(b => b.onclick = () => { const i = S.insts.find(x => x.id === b.dataset.ren); modal('Renomear', `<div class="campo"><label>Nome</label><input id="rn" value="${esc(i.rotulo)}"></div>`, [{ t: 'Cancelar', cls: 'sec' }, { t: 'Salvar', f: async () => { await api('inst_upd', { id: i.id, rotulo: $('#rn').value }); pg_conexoes(v) } }]) });
}
function semConexao() { return isAdm() && !(S.insts || []).some(i => i.status === 'open') }
function avisoQR() { return semConexao() ? `<div class="aviso-qr">${I('qr', 22)}<div style="flex:1"><b>Nenhum WhatsApp conectado</b><br><span>Os fluxos e chatbots só rodam com o número conectado.</span></div><button class="btn peq" data-escqr>Escanear QR Code</button></div>` : '' }
async function escanearQR() {
  const pend = (S.insts || []).filter(i => i.status !== 'open');
  if (pend.length > 1) { const m = modal('Qual WhatsApp você vai escanear?', `<div style="display:flex;flex-direction:column;gap:10px">${pend.map(i => `<button class="btn sec" data-pq="${esc(i.id)}" style="justify-content:flex-start">${I('qr', 20)} ${esc(i.rotulo || 'WhatsApp')}</button>`).join('')}</div>`, [{ t: 'Cancelar', cls: 'sec' }]); $$('[data-pq]', m).forEach(b => b.onclick = () => { const i = pend.find(x => x.id === b.dataset.pq); m.fechar(); setTimeout(() => telaQR(i, $('#view')), 50) }); return }
  let inst = pend[0];
  if (!inst) { toast('Criando conexão...'); inst = await api('inst_create', { rotulo: 'WhatsApp' }, 1); if (!inst || !inst.id) return toast('Erro ao criar conexão'); S.insts.push(inst) }
  telaQR(inst, $('#view'));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-escqr]'); if (b) { e.preventDefault(); escanearQR() } });
function telaQR(inst, v) {
  let vivo = true, n = 0;
  const m = modal('Conectar ' + esc(inst.rotulo || 'WhatsApp'), `<div class="qrbox"><div id="qrImg"><div class="ph"><div class="spin"></div></div></div><div style="flex:1;min-width:220px"><ol style="padding-left:20px;line-height:30px;font-size:15px"><li>Abra o <b>WhatsApp</b> no celular</li><li>Toque em <b>Mais opções ⋮</b> ou <b>Configurações</b></li><li>Toque em <b>Dispositivos conectados</b> → <b>Conectar dispositivo</b></li><li>Aponte o celular para este QR Code</li></ol>
  <details style="margin-top:14px"><summary style="cursor:pointer;color:var(--verde2)">Conectar com número de telefone</summary><div class="campo" style="margin-top:10px"><label>Seu número com DDD</label><input id="qNum" inputmode="tel" placeholder="82 99999-9999"></div><button class="btn sec peq" id="qCode">Gerar código</button><div id="qCodeOut" style="margin-top:10px"></div></details></div></div>`, [{ t: 'Fechar', cls: 'sec' }], 'lg');
  m.onclose = () => { vivo = false; if (inst._k) { if (!document.querySelector('.pubok')) telaPub(inst) } else if (S.view === 'conexoes') pg_conexoes(v); else ir(S.view) };
  let limpo = false, cm = false, voando = Promise.resolve(), ultQR = '';
  const IOP = inst._k ? 'qr_pub' : 'inst_get', IX = inst._k ? { k: inst._k } : {};
  const esp = ms => new Promise(z => setTimeout(z, ms));
  const call = (acao, extra) => (voando = api(IOP, Object.assign({ id: inst.id, acao }, IX, extra || {}), 1).catch(() => null));
  const mostra = r => { if (r && r.qr && r.qr !== ultQR) { ultQR = r.qr; $('#qrImg').innerHTML = `<img src="${r.qr}" alt="QR">` } };
  const falhaQR = () => { $('#qrImg').innerHTML = `<div class="ph" style="flex-direction:column;gap:10px;text-align:center;padding:20px">Não gerou o QR<br><button class="btn peq" id="qDnv">Gerar de novo</button></div>`; $('#qDnv').onclick = () => { $('#qrImg').innerHTML = '<div class="ph"><div class="spin"></div></div>'; limpo = false; pedeQR() } };
  const pedeQR = async () => { if (!vivo || cm) return; let r = await call(limpo ? 'qr' : 'reset'); const foiReset = !limpo; limpo = true; if (!vivo || cm) return; if (r && r.status === 'open') return conectado(); if (foiReset) { await esp(1500); if (!vivo || cm) return; r = await call('qr'); if (!vivo || cm) return; if (r && r.status === 'open') return conectado() } if (r && r.qr) mostra(r); else falhaQR() };
  const conectado = () => { vivo = false; m.fechar(); toast('✅ WhatsApp conectado!', 4000); if (inst._k) telaPubOk(inst) };
  pedeQR();
  $('#qCode').onclick = async () => { let nn = $('#qNum').value.replace(/\D/g, ''); if (nn.length < 10) return toast('Digite o número com DDD'); if (nn.length <= 11) nn = '55' + nn; cm = true; $('#qCode').disabled = true; $('#qCodeOut').innerHTML = '<div style="display:flex;gap:10px;align-items:center;color:var(--txt2)"><div class="spin"></div> Gerando código... (uns 15s)</div>';
    await voando; let r = null; for (let t = 0; t < 5 && vivo && !(r && r.code); t++) { if (t) await esp(1500); r = await call('codigo', { numero: nn }); if (r && r.status === 'open') return conectado() }
    $('#qCode').disabled = false; $('#qCodeOut').innerHTML = r && r.code ? `<div class="code">${esc(r.code.replace(/^(.{4})(.{4})$/, '$1-$2'))}</div><p style="font-size:13px;color:var(--txt2);margin-top:8px">No celular <b>do número ${esc(nn.replace(/^55/, ''))}</b>: Dispositivos conectados → Conectar dispositivo → <b>Conectar com número de telefone</b> e digite o código. Não feche esta janela nem gere outro código.</p>` : '<span style="color:var(--vermelho)">Não consegui gerar o código. Tente de novo ou use o QR.</span>' };
  (async function loop() {
    while (vivo) {
      await esp(4000); if (!vivo) break; n++;
      try { if (n % 2 === 0) { const r = await api(IOP, Object.assign({ id: inst.id, acao: 'estado' }, IX), 1).catch(() => null); if (!vivo) break; if (r && r.status === 'open') { if (!inst._k) await boot().catch(() => {}); conectado(); break } if (!cm) mostra(r) } } catch (e) { }
    }
  })();
}
/* ---------- Painel ---------- */
async function pg_painel(v) {
  v.innerHTML = `<div class="pg">${pgHead('Painel')}<div class="pg-b" id="pB"><div class="spin" style="margin:auto"></div></div></div>`;
  const s = await api('stats').catch(() => ({})) || {};
  if (!$('#pB')) return;
  const dias = s.dias || [], mx = Math.max(1, ...dias.map(d => d.entrada + d.saida));
  const et = Object.entries(s.etapas || {}), me = Math.max(1, ...et.map(x => x[1]));
  $('#pB').innerHTML = `<div class="kpis">${[['people', 'Contatos', s.contatos], ['plus', 'Novos hoje', s.novos_hoje], ['money', 'Vendas', brl(s.vendas_valor), (s.vendas || 0) + ' venda' + (s.vendas == 1 ? '' : 's') + ' hoje'], ['bell', 'Bloqueados', s.bloqueados], ['chat', 'Não lidas', s.nao_lidas], ['flow', 'Respondidas', s.respondidas]].map(([i, l, n, sub]) => `<div class="kpi"><div class="l">${I(i, 18, 'color:var(--verde)')} ${l}</div><div class="v">${n == null ? 0 : n}</div>${sub ? `<div style="font-size:12px;color:var(--txt2);margin-top:2px">${sub}</div>` : ''}</div>`).join('')}</div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))"><div class="card"><h3>Mensagens — últimos 7 dias</h3><div style="display:flex;align-items:flex-end;gap:10px;height:180px;padding-top:10px">${dias.map(d => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end" title="${d.entrada} recebidas / ${d.saida} enviadas"><div style="width:100%;max-width:36px;display:flex;flex-direction:column;justify-content:flex-end;height:${Math.round((d.entrada + d.saida) / mx * 100)}%;min-height:3px;border-radius:6px 6px 2px 2px;overflow:hidden"><div style="flex:${d.saida};background:var(--verde)"></div><div style="flex:${d.entrada};background:#53bdeb"></div></div><span style="font-size:11px;color:var(--txt2)">${d.dia}</span></div>`).join('') || '<div class="vazio" style="width:100%">Sem mensagens ainda</div>'}</div><div class="s"><span style="color:#53bdeb">■</span> recebidas &nbsp; <span style="color:var(--verde)">■</span> enviadas</div></div>
  <div class="card"><h3>Contatos por etapa</h3>${et.map(([e, n]) => `<div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px"><span>${esc(e)}</span><b>${n}</b></div><div class="barra"><i style="width:${n / me * 100}%"></i></div></div>`).join('') || '<div class="vazio">Sem contatos</div>'}</div></div>`;
}
/* ---------- Configurações ---------- */
function pg_config(v) {
  const cfg = S.ws.cfg || {}; const adm = isAdm();
  v.innerHTML = `<div class="pg">${pgHead('Configurações')}<div class="pg-b" style="max-width:860px">
  <div class="sec" style="border-radius:12px"><div style="display:flex;align-items:center;gap:16px"><div class="av" style="background:#00a884">${esc((S.me.nome || '?')[0].toUpperCase())}</div><div style="flex:1"><div style="font-size:17px">${esc(S.me.nome)}</div><div style="color:var(--txt2);font-size:13px">${esc(S.me.login)} · ${esc(S.me.papel)} · ${esc(S.ws.nome)}</div></div><button class="btn sec peq" id="cfSenha">Trocar senha</button><button class="btn sec peq" id="cfSair">${I('logout', 16)} Sair</button></div></div>
  ${adm ? `<div class="sec" style="border-radius:12px"><h4>Empresa</h4><div class="campo"><label>Nome da empresa</label><input id="cfNome" value="${esc(S.ws.nome)}"></div>
   <div class="campo"><label>Etapas do funil (uma por linha)</label><textarea id="cfEt" rows="6">${esc(etapas().join('\n'))}</textarea></div>
   <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0"><div><div>Pausar o robô quando um atendente responder</div><div style="font-size:12.5px;color:var(--txt2)">Evita o chatbot falar junto com você</div></div>${sw(cfg.pausa_humano !== false, 'cfPausa')}</div>
   <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0"><div><div>Mostrar "digitando..." antes das mensagens do robô</div><div style="font-size:12.5px;color:var(--txt2)">Deixa a conversa mais humana</div></div>${sw(cfg.digitando !== false, 'cfDig')}</div>
   <div class="campo" style="margin-top:8px"><label>Chave da OpenAI (para o bloco "Resposta com IA")</label><input id="cfAi" type="password" placeholder="${cfg.openai_key ? '•••••••• (salva)' : 'sk-...'}"></div>
   <button class="btn" id="cfSalvar">${I('save', 18)} Salvar</button></div>
  <div class="sec" style="border-radius:12px"><h4>Respostas rápidas <span style="font-size:12px">(digite / na conversa)</span></h4><div id="cfRap"></div><button class="btn sec peq" id="cfRapAdd" style="margin-top:8px">${I('plus', 16)} Adicionar</button> <button class="btn peq" id="cfRapSalvar" style="margin-top:8px">Salvar respostas</button></div>
  <div class="sec" style="border-radius:12px"><h4>Equipe</h4><div id="cfUs"></div><button class="btn sec peq" id="cfUAdd" style="margin-top:10px">${I('plus', 16)} Adicionar atendente</button></div>` : ''}
  </div></div>`;
  $('#cfSair').onclick = () => sair();
  $('#cfSenha').onclick = () => modal('Trocar senha', `<div class="campo"><label>Senha atual</label><input id="sA" type="password"></div><div class="campo"><label>Nova senha</label><input id="sN" type="password"></div>`, [{ t: 'Cancelar', cls: 'sec' }, { t: 'Salvar', f: async () => { const r = await api('senha', { atual: $('#sA').value, nova: $('#sN').value }); if (!r || !+r.ok) throw new Error('Senha atual incorreta (mín. 4 caracteres)'); toast('Senha alterada') } }]);
  if (!adm) return;
  $('#cfSalvar').onclick = async () => { const c = { etapas: $('#cfEt').value.split('\n').map(s => s.trim()).filter(Boolean), pausa_humano: $('#cfPausa').checked, digitando: $('#cfDig').checked }; if ($('#cfAi').value.trim()) c.openai_key = $('#cfAi').value.trim(); const r = await api('cfg_save', { cfg: c, nome: $('#cfNome').value }); if (r && r.cfg) { S.ws.cfg = r.cfg; S.ws.nome = r.nome; toast('Salvo ✅') } };
  let rap = (cfg.rapidas || []).slice();
  const rr = () => { $('#cfRap').innerHTML = rap.map((r, i) => `<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-start"><input class="pill" style="width:120px" data-a="${i}" value="${esc(r.atalho)}" placeholder="atalho"><textarea class="pill" style="flex:1;border-radius:10px;min-height:38px" data-t="${i}" placeholder="Texto (use {{primeiro_nome}})">${esc(r.texto)}</textarea><button class="ic" data-rm="${i}">${I('trash', 18)}</button></div>`).join('') || '<div style="color:var(--txt2);font-size:13px">Nenhuma ainda.</div>'; $$('[data-a]').forEach(e => e.oninput = () => rap[e.dataset.a].atalho = e.value.replace(/\s/g, '')); $$('[data-t]').forEach(e => e.oninput = () => rap[e.dataset.t].texto = e.value); $$('[data-rm]').forEach(e => e.onclick = () => { rap.splice(+e.dataset.rm, 1); rr() }) };
  rr(); $('#cfRapAdd').onclick = () => { rap.push({ atalho: '', texto: '' }); rr() };
  $('#cfRapSalvar').onclick = async () => { const r = await api('cfg_save', { cfg: { rapidas: rap.filter(x => x.atalho && x.texto) } }); if (r && r.cfg) { S.ws.cfg = r.cfg; toast('Respostas salvas ✅') } };
  const ru = () => { $('#cfUs').innerHTML = `<table class="tb" style="box-shadow:none"><tr><th>Nome</th><th>Login</th><th>Papel</th><th></th></tr>${S.users.map(u => `<tr><td>${esc(u.nome)}</td><td>${esc(u.login)}</td><td>${esc(u.papel)}</td><td style="text-align:right"><button class="ic" data-ue="${u.id}">${I('edit', 18)}</button>${u.papel !== 'super' && u.id !== S.me.uid ? `<button class="ic" data-ud="${u.id}">${I('trash', 18)}</button>` : ''}</td></tr>`).join('')}</table>`; $$('[data-ue]').forEach(b => b.onclick = () => userModal(S.users.find(u => u.id === b.dataset.ue))); $$('[data-ud]').forEach(b => b.onclick = async () => { if (await confirma('Remover este usuário?', 'Remover')) { await api('user_del', { id: b.dataset.ud }); await boot(); ru() } }) };
  const userModal = (u) => modal(u ? 'Editar usuário' : 'Novo atendente', `<div class="campo"><label>Nome</label><input id="uN" value="${esc(u && u.nome || '')}"></div><div class="campo"><label>Login</label><input id="uL" autocapitalize="none" value="${esc(u && u.login || '')}"></div><div class="campo"><label>Senha ${u ? '(vazio = manter)' : ''}</label><input id="uS" type="password"></div><div class="campo"><label>Papel</label><select id="uP"><option value="atendente">Atendente</option><option value="admin" ${u && u.papel !== 'atendente' ? 'selected' : ''}>Administrador</option></select></div>`, [{ t: 'Cancelar', cls: 'sec' }, { t: 'Salvar', f: async () => { const r = await api('user_save', { id: u && u.id, nome: $('#uN').value, login: $('#uL').value, senha: $('#uS').value, papel: $('#uP').value }); if (!r || !r.id) throw new Error('Login já existe ou sem permissão'); await boot(); ru(); toast('Salvo') } }]);
  ru(); $('#cfUAdd').onclick = () => userModal(null);
}
/* ---------- Clientes (super) ---------- */
async function pg_clientes(v) {
  v.innerHTML = `<div class="pg">${pgHead('Clientes (contas)', `<button class="btn peq" id="wNovo">${I('plus', 18)} Novo cliente</button>`)}<div class="pg-b" id="wB"><div class="spin" style="margin:auto"></div></div></div>`;
  const ls = await api('ws_list').catch(() => []) || [];
  if (!$('#wB')) return;
  $('#wB').innerHTML = `<p style="color:var(--txt2);margin-bottom:14px;font-size:14px">Cada cliente tem uma conta separada (números, conversas, fluxos e equipe próprios). Entra pelo mesmo endereço com o login criado aqui.</p><table class="tb"><tr><th>Cliente</th><th>Login admin</th><th class="so-desk">Contatos</th><th class="so-desk">Números</th><th>Ativo</th></tr>${ls.map(w => `<tr><td><b>${esc(w.nome)}</b><div style="font-size:12px;color:var(--txt2)">${esc(w.id)} · desde ${new Date(w.criado).toLocaleDateString('pt-BR')}</div></td><td>${esc(w.login || '-')}</td><td class="so-desk">${w.contatos}</td><td class="so-desk">${w.numeros}</td><td>${w.id === S.ws.id ? '—' : sw(w.ativo).replace('<input', `<input data-w="${esc(w.id)}" data-n="${esc(w.nome)}"`)}</td></tr>`).join('')}</table>`;
  $$('[data-w]').forEach(b => b.onchange = async () => { await api('ws_save', { id: b.dataset.w, nome: b.dataset.n, ativo: b.checked }); toast(b.checked ? 'Cliente ativado' : 'Cliente bloqueado') });
  $('#wNovo').onclick = () => modal('Novo cliente', `<div class="campo"><label>Nome da empresa</label><input id="wn"></div><div class="campo"><label>Login do administrador</label><input id="wl" autocapitalize="none"></div><div class="campo"><label>Senha</label><input id="ws" value="${Math.random().toString(36).slice(2, 10)}"></div>`, [{ t: 'Cancelar', cls: 'sec' }, { t: 'Criar', f: async () => { const r = await api('ws_save', { nome: $('#wn').value, login: $('#wl').value, senha: $('#ws').value }); if (!r || !r.ws) throw new Error('Erro (login já existe?)'); if (!r.login) throw new Error('Conta criada, mas o login já existe — escolha outro'); const txt = `Acesso Escala Zap\nhttps://zap.escalatrack.com\nLogin: ${r.login}\nSenha: ${$('#ws').value}`; navigator.clipboard && navigator.clipboard.writeText(txt); toast('Cliente criado! Acesso copiado ✅', 4000); pg_clientes(v) } }]);
}

/* ---------- link público de QR (#qr=ID.CHAVE) ---------- */
function pubBox(html) { let el = $('#pubqr'); if (!el) { el = document.createElement('div'); el.id = 'pubqr'; el.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b141a;color:#e9edef;z-index:5;padding:20px;text-align:center'; document.body.appendChild(el) } el.innerHTML = `<div style="max-width:420px">${html}</div>` }
function telaPub(inst) { pubBox(`<img src="logo.svg" style="width:64px;margin-bottom:12px" onerror="this.remove()"><h2 style="margin:0 0 8px">${esc(inst.rotulo || 'WhatsApp')}</h2><p style="color:#8696a0;margin-bottom:18px">Conecte seu WhatsApp ao Escala Zap</p><button class="btn" id="pubAbre">Mostrar QR Code</button>`); $('#pubAbre').onclick = () => telaQR(inst) }
function telaPubOk(inst) { pubBox(`<div class="pubok" style="font-size:64px">✅</div><h2>${esc(inst.rotulo || 'WhatsApp')} conectado!</h2><p style="color:#8696a0">O robô já está atendendo. Pode fechar esta página.</p>`) }
async function paginaQR() {
  const [id, k] = location.hash.slice(4).split('.');
  $('#login').classList.add('hide'); $('#app').classList.add('hide');
  pubBox('<div class="spin" style="margin:auto"></div>');
  const r = await api('qr_pub', { id, k, acao: 'estado' }, 2).catch(() => null);
  if (!r || !r.id) return pubBox('<h2>Link inválido</h2><p style="color:#8696a0">Peça um novo link de conexão.</p>');
  const inst = Object.assign(r, { _k: k });
  if (r.status === 'open') return telaPubOk(inst);
  telaPub(inst); telaQR(inst);
}
/* ---------- Vendas ---------- */
const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numBR = s => { s = String(s || '').replace(/[^\d,.]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, ''); return Number(s) || 0 };
function periodoV(p) { const d = new Date(); d.setHours(0, 0, 0, 0); if (p === 'hoje') return { de: d.toISOString() }; if (p === '7d') { d.setDate(d.getDate() - 6); return { de: d.toISOString() } } if (p === 'mes') { d.setDate(1); return { de: d.toISOString() } } return {} }
const dtV = x => new Date(x).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
function compBtn(x) { return x.comp ? `<a href="${mediaUrl(x.comp)}" target="_blank" rel="noopener" class="btn sec peq">${I('download', 16)} Ver</a>` : `<button class="btn sec peq" data-anx="${x.id}">${I('upload', 16)} Anexar</button>` }
async function pg_vendas(v) {
  const p = S._vper || 'hoje';
  v.innerHTML = `<div class="pg">${pgHead('Vendas', `<button class="btn peq" id="vNova">${I('plus', 18)} Registrar venda</button>`)}<div class="pg-b">
   <div class="chips" style="margin:0 0 14px;padding:0">${[['hoje', 'Hoje'], ['7d', '7 dias'], ['mes', 'Este mês'], ['tudo', 'Tudo']].map(([k, n]) => `<button class="chip ${k === p ? 'on' : ''}" data-p="${k}">${n}</button>`).join('')}</div>
   <div id="vB"><div class="spin" style="margin:auto"></div></div></div></div>`;
  $$('[data-p]', v).forEach(b => b.onclick = () => { S._vper = b.dataset.p; pg_vendas(v) });
  $('#vNova').onclick = () => novaVenda(null, () => pg_vendas(v));
  const ls = await api('venda_list', periodoV(p)).catch(() => null);
  if (!$('#vB')) return;
  if (!Array.isArray(ls)) { $('#vB').innerHTML = '<p style="text-align:center;color:var(--txt2)">Não foi possível carregar. Tente de novo.</p>'; return }
  const tot = ls.reduce((a, x) => a + Number(x.valor || 0), 0);
  const por = {}; ls.forEach(x => { const k = x.user_nome || '—'; por[k] = por[k] || { n: 0, v: 0 }; por[k].n++; por[k].v += Number(x.valor || 0) });
  const rk = Object.entries(por).sort((a, b) => b[1].v - a[1].v);
  $('#vB').innerHTML = `<div class="kpis">${[['money', 'Total vendido', brl(tot)], ['send', 'Vendas', ls.length], ['chart', 'Ticket médio', brl(ls.length ? tot / ls.length : 0)], ['upload', 'Sem comprovante', ls.filter(x => !x.comp).length]].map(([i, l, n]) => `<div class="kpi"><div class="l">${I(i, 18, 'color:var(--verde)')} ${l}</div><div class="v">${n}</div></div>`).join('')}</div>
   ${rk.length ? `<div class="card" style="margin:16px 0"><h4 style="margin:0 0 6px">Por atendente</h4>${rk.map(([n, o], i) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--borda);font-size:14px"><span>${i + 1}º ${esc(n)} <span style="color:var(--txt2)">· ${o.n} venda${o.n > 1 ? 's' : ''}</span></span><b>${brl(o.v)}</b></div>`).join('')}</div>` : ''}
   ${ls.length ? `<table class="tb tbv"><tr><th>Venda</th><th>Valor</th><th class="so-desk">Atendente</th><th>Comprovante</th><th></th></tr>${ls.map(x => `<tr><td><b>${esc(x.cnome || fmtNum(x.cnum) || 'Sem contato')}</b><div style="font-size:12px;color:var(--txt2)">${x.descricao ? esc(x.descricao) + ' · ' : ''}${dtV(x.criado)}<span class="so-mob"> · ${esc(x.user_nome || '')}</span></div></td><td style="white-space:nowrap"><b>${brl(x.valor)}</b></td><td class="so-desk">${esc(x.user_nome || '')}</td><td>${compBtn(x)}</td><td>${isAdm() || x.user_id === S.me.uid ? `<button class="ic" data-vdel="${x.id}" title="Apagar venda">${I('trash', 18)}</button>` : ''}</td></tr>`).join('')}</table>` : `<p style="color:var(--txt2);text-align:center;padding:30px 0">Nenhuma venda neste período.</p>`}`;
  $$('[data-anx]', v).forEach(b => b.onclick = () => anexarComp(b.dataset.anx, () => pg_vendas(v)));
  $$('[data-vdel]', v).forEach(b => b.onclick = async () => { if (await confirma('Apagar esta venda?', 'Apagar')) { await api('venda_del', { id: b.dataset.vdel }); toast('Venda apagada'); pg_vendas(v) } });
}
function anexarComp(id, ok) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = ACC_IMG + ',application/pdf';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; try { toast('Enviando comprovante...'); const u = await subir(f); const r = await api('venda_upd', { id, comp: u.id, comp_mime: u.mime, comp_nome: u.nome }); if (!r || !r.id) throw new Error('Não foi possível anexar'); toast('Comprovante anexado ✅'); ok && ok() } catch (e) { toast(e.message) } };
  i.click();
}
async function vendasContato(c) {
  const el = $('#dVendas'); const ls = await api('venda_list', { cid: c.id }).catch(() => null); if (!el || !el.isConnected) return;
  if (!Array.isArray(ls)) { el.textContent = 'Não foi possível carregar.'; return }
  if (!ls.length) { el.textContent = 'Nenhuma venda registrada.'; return }
  const tot = ls.reduce((a, x) => a + Number(x.valor || 0), 0);
  el.innerHTML = `<div style="margin-bottom:6px;color:var(--txt)">Total: <b>${brl(tot)}</b> em ${ls.length} venda${ls.length > 1 ? 's' : ''}</div>` + ls.map(x => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--borda)"><div><b style="color:var(--txt)">${brl(x.valor)}</b><div style="font-size:12px">${x.descricao ? esc(x.descricao) + ' · ' : ''}${dtV(x.criado)} · ${esc(x.user_nome || '')}</div></div>${compBtn(x)}</div>`).join('');
  $$('[data-anx]', el).forEach(b => b.onclick = () => anexarComp(b.dataset.anx, () => vendasContato(c)));
}
function novaVenda(c, ok) {
  const cs = [...S.chats.values()];
  modal('Registrar venda', `${c ? `<div class="campo"><label>Cliente</label><input value="${esc(nomeC(c))}" disabled></div>` : `<div class="campo"><label>Cliente</label><select id="vC"><option value="">— sem contato —</option>${cs.map(x => `<option value="${x.id}">${esc(nomeC(x))}</option>`).join('')}</select></div>`}
   <div class="campo"><label>Valor da venda (R$)</label><input id="vV" inputmode="decimal" placeholder="Ex.: 199,90"></div>
   <div class="campo"><label>Descrição (produto, quantidade...)</label><input id="vD" placeholder="Ex.: 2 unidades"></div>
   <div class="campo"><label>Comprovante (foto ou PDF)</label><input id="vF" type="file" accept="${ACC_IMG},application/pdf"><span class="dica">Se não tiver agora, anexe depois na aba Vendas.</span></div>
   <label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-top:4px;cursor:pointer"><input type="checkbox" id="vFe" checked style="width:auto"> Mover cliente para a etapa "Fechado"</label>`,
    [{ t: 'Cancelar', cls: 'sec' }, { t: I('save', 18) + ' Salvar venda', f: async () => {
      const valor = numBR($('#vV').value); if (!valor) throw new Error('Informe o valor da venda');
      const cid = c ? c.id : ($('#vC').value || ''); const fe = $('#vFe').checked;
      const f = $('#vF').files[0]; let u = null; if (f) { toast('Enviando comprovante...'); u = await subir(f) }
      const r = await api('venda_add', { cid, valor, descricao: $('#vD').value, comp: u ? u.id : '', comp_mime: u ? u.mime : '', comp_nome: u ? u.nome : '', fechar: fe ? '1' : '0' });
      if (!r || !r.id) throw new Error('Não foi possível salvar a venda');
      const cc = cid && S.chats.get(+cid); if (cc && fe) { cc.etapa = 'Fechado'; try { renderLista() } catch (e) { } }
      toast('💰 Venda de ' + brl(valor) + ' registrada'); ok && ok();
    } }]);
}
