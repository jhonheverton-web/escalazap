/* Escala Zap — editor de fluxos (canvas) e automações (lista) */
const BL = {
  inicio: { n: 'Início', c: '#00a884', i: 'start', g: '' },
  mensagem: { n: 'Mensagem de texto', c: '#25d366', i: 'chat', g: 'Enviar' },
  midia: { n: 'Áudio, foto, vídeo ou arquivo', c: '#7f66ff', i: 'image', g: 'Enviar' },
  pergunta: { n: 'Pergunta / Menu', c: '#02a698', i: 'help', g: 'Enviar' },
  digitando: { n: 'Digitando...', c: '#8696a0', i: 'dots', g: 'Tempo' },
  espera: { n: 'Esperar', c: '#ffbc38', i: 'timer', g: 'Tempo' },
  condicao: { n: 'Condição', c: '#53bdeb', i: 'split', g: 'Lógica' },
  aleatorio: { n: 'Teste A/B (aleatório)', c: '#9b59b6', i: 'shuffle', g: 'Lógica' },
  tag: { n: 'Etiqueta', c: '#ff7eb6', i: 'tag', g: 'CRM' },
  etapa: { n: 'Mover no funil', c: '#ff8a4c', i: 'funnel', g: 'CRM' },
  variavel: { n: 'Salvar campo', c: '#a791ff', i: 'vari', g: 'CRM' },
  humano: { n: 'Transferir p/ atendente', c: '#d4a20b', i: 'headset', g: 'CRM' },
  ia: { n: 'Resposta com IA', c: '#6c5ce7', i: 'ai', g: 'Integrações' },
  http: { n: 'Webhook / API', c: '#009de2', i: 'http', g: 'Integrações' },
  notificar: { n: 'Avisar equipe', c: '#f15c6d', i: 'bell', g: 'Integrações' },
  fluxo: { n: 'Ir para outro fluxo', c: '#06cf9c', i: 'flow', g: 'Fim' },
  fim: { n: 'Encerrar', c: '#ea0038', i: 'flag', g: 'Fim' },
};
const VARS = ['primeiro_nome', 'nome', 'numero', 'etapa', 'tags'];
function opsDe(d) { return (Array.isArray(d.opcoes) ? d.opcoes : String(d.opcoes || '').split('\n')).map(s => String(s).trim()).filter(Boolean) }
function saidas(t, d) {
  d = d || {};
  if (t === 'pergunta') { const o = opsDe(d); return o.length ? o.map((x, i) => (i + 1) + ' · ' + x).concat(['Outra resposta', 'Sem resposta']) : ['Respondeu', 'Sem resposta'] }
  if (t === 'condicao') return ['✔ Sim', '✖ Não'];
  if (t === 'ia' || t === 'http') return ['✔ Ok', '✖ Erro'];
  if (t === 'aleatorio') return Array.from({ length: Math.max(2, +d.n || 2) }, (_, i) => 'Caminho ' + 'ABCDEFGH'[i]);
  return null
}
function nSaidas(t, d) { if (['fim', 'fluxo', 'humano'].includes(t)) return 0; const s = saidas(t, d); return s ? s.length : 1 }
function resumo(t, d) {
  d = d || {}; const tx = s => esc(String(s || '').slice(0, 160));
  switch (t) {
    case 'inicio': return '<b>Gatilho:</b> ' + gatTxt({ gatilho: S._gat || {} });
    case 'mensagem': return d.texto ? `<span class="bal">${tx(d.texto)}</span>` + String(d.botoes || '').split('\n').filter(l => l.includes('|')).slice(0, 3).map(l => `<span class="opt" style="display:block;text-align:center;color:var(--azul)">🔗 ${tx(l.slice(0, l.lastIndexOf('|')).trim())}</span>`).join('') : '<i>Clique para escrever</i>';
    case 'midia': return (d.media || d.url) ? ({ imagem: '🖼️ Imagem', video: '🎥 Vídeo', bolinha: '⚪ Vídeo bolinha', audio: '🎤 Áudio (gravado)', documento: '📄 Documento' }[d.tipo || 'imagem'] + (d.nome ? ' · ' + tx(d.nome) : '') + (d.legenda ? '<br>' + tx(d.legenda) : '')) : '<i>Clique para enviar o arquivo</i>';
    case 'pergunta': return d.texto ? `<span class="bal">${tx(d.texto)}</span>` + (d.var ? `<div style="margin-top:6px">💾 salva em {{${esc(d.var)}}}</div>` : '') : '<i>Clique para escrever a pergunta</i>';
    case 'espera': return '⏳ ' + (d.valor || 0) + ' ' + ({ s: 'segundo(s)', m: 'minuto(s)', h: 'hora(s)', d: 'dia(s)' }[d.unidade || 'm']);
    case 'digitando': return '💬 ' + (d.seg || 3) + 's digitando';
    case 'condicao': return d.campo ? `Se <b>${esc(({ msg: 'mensagem', tag: 'etiqueta', etapa: 'etapa', nome: 'nome', hora: 'horário', dia_util: 'dia útil' }[d.campo]) || d.var || d.campo)}</b> ${esc(({ contem: 'contém', nao_contem: 'não contém', igual: 'é igual a', diferente: 'é diferente de', existe: 'está preenchido', vazio: 'está vazio', maior: 'maior que', menor: 'menor que', comeca: 'começa com' }[d.op || 'contem']) || '')} ${tx(d.valor)}` : '<i>Configure a condição</i>';
    case 'tag': return (d.acao === 'rem' ? '➖ Remover: ' : '➕ Adicionar: ') + tx(d.tags);
    case 'etapa': return '➡ ' + tx(d.etapa || '');
    case 'variavel': return d.nome ? '{{' + tx(d.nome) + '}} = ' + tx(d.valor) : '<i>Configure</i>';
    case 'humano': return '🙋 Pausa o robô' + (d.atendente ? ' · ' + tx(d.atendente) : '') + (d.texto ? '<br>' + tx(d.texto) : '');
    case 'ia': return '🤖 ' + tx(d.prompt || 'Responde com IA');
    case 'http': return (d.metodo || 'POST') + ' ' + tx(d.url || '...');
    case 'notificar': return '🔔 ' + tx(d.numero || d.url || 'Configure') ;
    case 'fluxo': { const f = S.flows.find(x => x.id === d.flow_id); return '↪ ' + (f ? esc(f.nome) : '<i>Escolha o fluxo</i>') }
    case 'aleatorio': return '🎲 Sorteia entre ' + Math.max(2, +d.n || 2) + ' caminhos';
    case 'fim': return 'Termina o fluxo';
  }
  return ''
}
function nodeHtml(t, d) {
  const b = BL[t] || { n: t, c: '#888', i: 'chat' }; const s = saidas(t, d);
  return `<div class="nd"><div class="nh"><span class="bi" style="background:${b.c}">${I(b.i, 18)}</span>${b.n}</div><div class="nb">${resumo(t, d)}</div>${s ? `<div class="outs">${s.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</div>`
}
/* ---------- ET-COLUNAS: bloco no estilo conversa (igual ao PDF) ---------- */
function waTxt(s) { return esc(String(s || '')).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\{\{primeiro_nome\}\}/g, '<em>nome</em>') }
function tempoTxt(d) { const t = +d.tempo || 0; if (!t) return ''; const u = d.tempo_un || 'm'; if (u === 'm' && t >= 60) { const h = Math.floor(t / 60), m = t % 60; return h + ' h' + (m ? ' ' + m + ' min' : '') } return t + ({ m: ' min', h: ' h', d: ' dia(s)' }[u] || ' min') }
const TEC = ['digitando', 'tag', 'etapa', 'variavel', 'condicao', 'espera', 'aleatorio', 'http', 'notificar'];
const SV_LK = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>', SV_RP = '<svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6"/></svg>';
function waCorpo(s) { const m = String(s || '').match(/^\s*\*([^*\n]+)\*[ \t]*([^\w\s*]*)[ \t]*(?:\n+([\s\S]*))?$/); return m && m[3] ? `<span class="tt">${waTxt(m[1])} ${esc(m[2])}</span>${waTxt(m[3])}` : waTxt(s) }
function nodeHtmlCol(t, d, alvo, cx) {
  d = d || {}; cx = cx || {}; const b = BL[t] || { n: t }; const s = saidas(t, d); const pe = `<div class="cf"><span>${esc(cx.nome || '')}</span><span>10:00</span></div>`;
  const antes = (cx.solto ? '<div class="cq so"><span>⚠️ Bloco solto: não será enviado. Use "Ver ligações" para ligar</span></div>' : '') + (cx.antes || []).map(a => a.r ? `<div class="cr" data-n="${a.n}" title="Clique para editar">${esc(a.r)}<small>10:00</small></div>` : `<div class="cq" data-n="${a.n}" title="Clique para editar"><span>${esc(a.q)}</span></div>`).join('');
  const links = String(d.botoes || '').split('\n').filter(l => l.includes('|')).slice(0, 3).map(l => `<div class="cb">${SV_LK}${esc(l.slice(0, l.lastIndexOf('|')).trim())}</div>`).join('');
  const nOp = t === 'pergunta' ? opsDe(d).length : 0;
  const ops = s ? s.map((x, i) => { const a = alvo(i); if (i < nOp) return `<div class="cb po" title="${a ? 'Vai para: ' + esc(a) : 'Sem ligação'}">${SV_RP}${esc(opsDe(d)[i])}</div>`; let nm = esc(x); if (t === 'pergunta' && x === 'Sem resposta') nm = 'Sem resposta' + (tempoTxt(d) ? ' em ' + tempoTxt(d) : ''); return `<div class="po pt"><span>${nm}</span><i>${a ? '→ ' + esc(a) : 'fim'}</i></div>` }).join('') : '';
  const bolha = (x, extra) => `<div class="cm">${extra || ''}${x ? `<div class="ct">${waCorpo(x)}</div>${pe}` : ''}`;
  if (t === 'inicio') return `<div class="cq ini"><span>▶ ${gatTxt({ gatilho: S._gat || {} })}</span></div>`;
  if (t === 'midia') {
    const u = esc(mediaUrl(d.media || d.url)); const tp = d.tipo || 'imagem';
    if (!u) return antes + bolha('') + `<div class="ct"><i>Clique para enviar o arquivo</i></div></div>`;
    if (tp === 'bolinha') return antes + `<div class="cv">${imgCapa(d)}<u>▶</u></div>`;
    if (tp === 'imagem') return antes + bolha(d.legenda, `<img src="${u}" loading="lazy">`) + '</div>';
    if (tp === 'video') return antes + bolha(d.legenda, imgCapa(d)) + '</div>';
    return antes + bolha('') + `<div class="ct">${tp === 'audio' ? '<span class="au">▶<em></em>🎤</span>' : '📄 ' + esc(d.nome || 'Documento')}</div>${pe}</div>`;
  }
  if (t === 'humano') return antes + (d.texto ? bolha(d.texto) + '</div>' : '') + `<div class="cq"><span>O bot para aqui e o atendente assume</span></div>`;
  if (t === 'fim') return antes + '<div class="cq"><span>Fim do funil</span></div>';
  if (t === 'fluxo') return antes + `<div class="cq"><span>${resumo(t, d)}</span></div>`;
  if (t === 'mensagem' || t === 'pergunta') return antes + `<div class="cm"><div class="ct">${d.texto ? waCorpo(d.texto) : '<i>Clique para escrever</i>'}</div>${pe}${links}${ops}</div>`;
  if (t === 'ia') return antes + `<div class="cm"><div class="ct">🤖 <b>Resposta com IA</b>\n${esc(String(d.prompt || 'Clique para configurar').slice(0, 160))}</div>${ops}</div>`;
  return `<div class="cm cl"><div class="ct"><small>${b.n}</small>${resumo(t, d)}</div>${ops}</div>`;
}
/* organiza sozinho qualquer fluxo antigo em colunas */
function autoColunas(D) {
  const C = [], visto = new Set(); const alvo = (n, k) => { const o = n.outputs['output_' + k]; return o && o.connections[0] ? D[o.connections[0].node] : null };
  const ini = Object.values(D).find(n => n.name === 'inicio') || Object.values(D)[0]; const fila = [{ n: ini, t: 'Início do funil', s: 'Quando o funil dispara', sr: false }];
  const anda = (n, c, sr) => { let y = C[c]._y || 0; while (n && !visto.has(String(n.id))) {
    visto.add(String(n.id)); n.data = n.data || {}; n.data._col = c; n.pos_y = (y += 100); C[c]._y = y; const k = nSaidas(n.name, n.data); if (!k) return;
    if (k === 1) { n = alvo(n, 1); continue }
    const nm = saidas(n.name, n.data) || []; let segue = null;
    for (let i = 1; i <= k; i++) { const a = alvo(n, i); if (!a) continue; const x = nm[i - 1] || ''; if (n.name === 'condicao' && i === 2 || n.name !== 'condicao' && n.name !== 'pergunta' && i === 1) { segue = a; continue } if (x === 'Sem resposta' && sr) { segue = a; continue } fila.push({ n: a, t: x === 'Sem resposta' ? 'Lembretes' : x.replace(/^\d+ · /, '').replace('✔ Sim', 'Se a regra bater'), s: x === 'Sem resposta' ? 'Para quem não respondeu' : x === 'Outra resposta' ? 'Quando escreve outra coisa' : 'Quando o cliente escolhe esta opção', sr: x === 'Sem resposta' }) }
    n = segue } };
  while (fila.length) { const f = fila.shift(); if (!f.n || visto.has(String(f.n.id))) continue; C.push({ titulo: f.t, sub: f.s }); anda(f.n, C.length - 1, f.sr) }
  const solto = Object.values(D).filter(n => !visto.has(String(n.id))); if (solto.length) { C.push({ titulo: 'Blocos soltos', sub: 'Ainda não estão ligados ao funil' }); solto.sort((a, b) => a.pos_y - b.pos_y).forEach(n => { if (!visto.has(String(n.id))) anda(n, C.length - 1, false) }) }
  return C.map((c, i) => ({ titulo: c.titulo.slice(0, 40), sub: c.sub }))
}
/* ---------- formulário de bloco (compartilhado) ---------- */
function formBloco(t, d, mudou, opts = {}) {
  const el = document.createElement('div');
  const vars = `<div class="vars">${VARS.map(v => `<span data-v="${v}">{{${v}}}</span>`).join('')}</div>`;
  const etp = etapas();
  const H = {
    inicio: () => '',
    mensagem: () => `<div class="campo"><label>Mensagem</label><textarea data-k="texto" rows="6" placeholder="Olá {{primeiro_nome}}! 👋">${esc(d.texto || '')}</textarea>${vars}<span class="dica">*negrito*  _itálico_  ~riscado~ · links ficam clicáveis</span></div><div class="campo"><label>Botões com link (opcional, até 3)</label><textarea data-k="botoes" rows="3" placeholder="CRIAR MINHA CONTA | https://seulink.com&#10;ENTRAR NO VIP | https://t.me/...">${esc(d.botoes || '')}</textarea><span class="dica">Um botão por linha: <b>TEXTO DO BOTÃO | link</b> (texto até 25 letras). Aparece como botão clicável embaixo da mensagem.</span></div>`,
    midia: () => `<div class="campo"><label>Tipo</label><select data-k="tipo">${[['imagem', 'Imagem'], ['video', 'Vídeo'], ['bolinha', 'Vídeo bolinha (redondo) ⚪'], ['audio', 'Áudio (chega como gravado na hora 🎤)'], ['documento', 'Documento / PDF']].map(([k, n]) => `<option value="${k}" ${(d.tipo || 'imagem') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="campo"><label>Arquivo</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn sec peq" data-up>${I('upload', 16)} ${d.media ? 'Trocar arquivo' : 'Enviar arquivo'}</button><span style="font-size:12.5px;color:var(--txt2)" data-nm>${esc(d.nome || (d.media ? 'arquivo enviado' : ''))}</span></div><div data-prev style="margin-top:8px"></div></div>
      <div class="campo"><label>…ou link do arquivo (URL)</label><input data-k="url" value="${esc(d.url || '')}" placeholder="https://..."></div>
      ${(d.tipo || 'imagem') !== 'audio' ? `<div class="campo"><label>Legenda</label><textarea data-k="legenda" rows="3">${esc(d.legenda || '')}</textarea>${vars}</div>` : ''}`,
    pergunta: () => `<div class="campo"><label>Pergunta</label><textarea data-k="texto" rows="4" placeholder="Como posso te ajudar?">${esc(d.texto || '')}</textarea>${vars}</div>
      <div class="campo"><label>Opções do menu (uma por linha — vazio = resposta livre)</label><textarea data-k="opcoes" data-ops rows="4" placeholder="Quero comprar\nFalar com suporte">${esc(opsDe(d).join('\n'))}</textarea><span class="dica">O cliente responde com o número ou o texto. Cada opção vira uma saída no bloco.</span></div>
      <div class="campo"><label>Salvar resposta no campo</label><input data-k="var" value="${esc(d.var || '')}" placeholder="ex.: nome, email, cidade"></div>
      ${!opsDe(d).length ? `<div class="campo"><label>Validar resposta</label><select data-k="validar">${[['', 'Não validar'], ['email', 'E-mail'], ['numero', 'Número'], ['telefone', 'Telefone']].map(([k, n]) => `<option value="${k}" ${(d.validar || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
      <div class="campo"><label>Se não responder em (0 = esperar para sempre)</label><div style="display:flex;gap:8px"><input data-k="tempo" type="number" min="0" value="${esc(d.tempo || 0)}" style="width:90px"><select data-k="tempo_un">${[['m', 'minutos'], ['h', 'horas'], ['d', 'dias']].map(([k, n]) => `<option value="${k}" ${(d.tempo_un || 'm') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div><span class="dica">Segue pela saída "Sem resposta" (ex.: mandar um lembrete)</span></div>
      <div class="campo"><label>Mensagem se responder errado</label><input data-k="invalida" value="${esc(d.invalida || '')}" placeholder="Não entendi 🤔 Responda com o número da opção:"></div>`,
    espera: () => `<div class="campo"><label>Esperar</label><div style="display:flex;gap:8px"><input data-k="valor" type="number" min="1" value="${esc(d.valor || 5)}" style="width:100px"><select data-k="unidade">${[['s', 'segundos'], ['m', 'minutos'], ['h', 'horas'], ['d', 'dias']].map(([k, n]) => `<option value="${k}" ${(d.unidade || 'm') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div><span class="dica">Ótimo para remarketing: 30 min, 2 h, 1 dia...</span></div>`,
    digitando: () => `<div class="campo"><label>Segundos mostrando "digitando..."</label><input data-k="seg" type="number" min="1" max="25" value="${esc(d.seg || 3)}"></div>`,
    condicao: () => `<div class="campo"><label>Verificar</label><select data-k="campo">${[['msg', 'Última mensagem do cliente'], ['tag', 'Etiqueta do contato'], ['etapa', 'Etapa do funil'], ['nome', 'Nome'], ['hora', 'Horário atual (Brasília)'], ['dia_util', 'É dia útil (seg–sex)'], ['var', 'Campo salvo']].map(([k, n]) => `<option value="${k}" ${(d.campo || 'msg') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      ${d.campo === 'var' ? `<div class="campo"><label>Nome do campo</label><input data-k="var" value="${esc(d.var || '')}"></div>` : ''}
      ${d.campo === 'dia_util' ? '' : d.campo === 'hora' ? `<div class="campo"><label>Entre (horário de atendimento)</label><input data-k="valor" value="${esc(d.valor || '08:00-18:00')}" placeholder="08:00-18:00"></div>` : `<div class="campo"><label>Condição</label><select data-k="op">${[['contem', 'contém (separe por vírgula)'], ['nao_contem', 'não contém'], ['igual', 'é igual a'], ['diferente', 'é diferente de'], ['comeca', 'começa com'], ['existe', 'está preenchido'], ['vazio', 'está vazio'], ['maior', 'maior que'], ['menor', 'menor que']].map(([k, n]) => `<option value="${k}" ${(d.op || 'contem') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div><div class="campo"><label>Valor</label><input data-k="valor" value="${esc(d.valor || '')}" placeholder="ex.: preço, valor, quanto"></div>`}`,
    aleatorio: () => `<div class="campo"><label>Quantos caminhos</label><input data-k="n" type="number" min="2" max="8" value="${esc(d.n || 2)}"></div>`,
    tag: () => `<div class="campo"><label>Ação</label><select data-k="acao"><option value="add">Adicionar etiqueta</option><option value="rem" ${d.acao === 'rem' ? 'selected' : ''}>Remover etiqueta</option></select></div><div class="campo"><label>Etiquetas (separe por vírgula)</label><input data-k="tags" value="${esc(d.tags || '')}" list="dlT"><datalist id="dlT">${S.tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist><span class="dica">Adicionar etiqueta pode disparar automações</span></div>`,
    etapa: () => `<div class="campo"><label>Mover para a etapa</label><select data-k="etapa"><option value="">—</option>${etp.map(e => `<option ${d.etapa === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></div>`,
    variavel: () => `<div class="campo"><label>Nome do campo</label><input data-k="nome" value="${esc(d.nome || '')}" placeholder="ex.: origem"></div><div class="campo"><label>Valor</label><input data-k="valor" value="${esc(d.valor || '')}" placeholder="ex.: anuncio-instagram">${vars}</div>`,
    humano: () => `<div class="campo"><label>Mensagem antes de transferir (opcional)</label><textarea data-k="texto" rows="3" placeholder="Já vou te passar para um especialista 😉">${esc(d.texto || '')}</textarea></div><div class="campo"><label>Responsável</label><select data-k="atendente"><option value="">— qualquer —</option>${S.users.map(u => `<option ${d.atendente === u.nome ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select><span class="dica">O robô fica pausado nesse contato até você reativar</span></div>`,
    ia: () => `<div class="campo"><label>Instruções para a IA (quem ela é, o que vende, tom)</label><textarea data-k="prompt" rows="7" placeholder="Você é a Ana, atendente da loja X. Responda curto, simpático, e sempre convide para comprar pelo link...">${esc(d.prompt || '')}</textarea>${vars}</div>
      <div class="campo"><label>Modelo</label><select data-k="modelo">${['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1'].map(m => `<option ${(d.modelo || 'gpt-4o-mini') === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="campo"><label>Salvar resposta no campo (opcional)</label><input data-k="salvar" value="${esc(d.salvar || '')}"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><span>Enviar a resposta ao cliente</span><label class="sw"><input type="checkbox" data-k="responder" ${d.responder === false ? '' : 'checked'}><span></span></label></div>
      <span class="dica">Usa a chave OpenAI salva em Configurações. Para um chatbot de IA contínuo: Pergunta (resposta livre) → IA → volta para a Pergunta.</span>`,
    http: () => `<div class="campo"><label>Método</label><select data-k="metodo">${['POST', 'GET', 'PUT', 'PATCH', 'DELETE'].map(m => `<option ${(d.metodo || 'POST') === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div><div class="campo"><label>URL</label><input data-k="url" value="${esc(d.url || '')}" placeholder="https://seusistema.com/webhook"></div><div class="campo"><label>Cabeçalhos (JSON, opcional)</label><input data-k="headers" value="${esc(d.headers || '')}" placeholder='{"Authorization":"Bearer ..."}'></div><div class="campo"><label>Corpo (JSON)</label><textarea data-k="corpo" rows="5" placeholder='{"nome":"{{nome}}","telefone":"{{numero}}"}'>${esc(d.corpo || '')}</textarea>${vars}</div><div class="campo"><label>Salvar resposta no campo (opcional)</label><input data-k="salvar" value="${esc(d.salvar || '')}"><span class="dica">Depois use {{campo.chave}} nas mensagens</span></div>`,
    notificar: () => `<div class="campo"><label>WhatsApp da equipe (recebe o aviso)</label><input data-k="numero" value="${esc(d.numero || '')}" placeholder="5582999999999"></div><div class="campo"><label>Mensagem do aviso</label><textarea data-k="texto" rows="4" placeholder="🔥 Lead quente: {{nome}} ({{numero}}) quer comprar!">${esc(d.texto || '')}</textarea>${vars}</div><div class="campo"><label>…ou webhook (opcional)</label><input data-k="url" value="${esc(d.url || '')}" placeholder="https://..."></div>`,
    fluxo: () => `<div class="campo"><label>Ir para o fluxo</label><select data-k="flow_id"><option value="">—</option>${S.flows.filter(f => f.id !== opts.selfId).map(f => `<option value="${f.id}" ${d.flow_id === f.id ? 'selected' : ''}>${esc(f.nome)}</option>`).join('')}</select></div>`,
    fim: () => `<p style="color:var(--txt2);font-size:14px">O fluxo termina aqui.</p>`,
  };
  el.innerHTML = (H[t] || (() => ''))();
  let foco = null;
  $$('[data-k]', el).forEach(i => {
    const k = i.dataset.k; i.onfocus = () => foco = i;
    const up = () => { let val = i.type === 'checkbox' ? i.checked : i.value; if (i.dataset.ops !== undefined) val = i.value.split('\n').map(s => s.trim()).filter(Boolean); if (i.type === 'number') val = +i.value; d[k] = val; mudou(k) };
    i.oninput = up; i.onchange = () => { up(); if (['tipo', 'campo'].includes(k) || (i.dataset.ops !== undefined)) mudou(k, true) };
  });
  $$('.vars span', el).forEach(s => s.onmousedown = e => { e.preventDefault(); const alvo = foco || $('textarea,input', s.closest('.campo')); if (!alvo) return; const v = '{{' + s.dataset.v + '}}'; const p = alvo.selectionStart ?? alvo.value.length; alvo.value = alvo.value.slice(0, p) + v + alvo.value.slice(alvo.selectionEnd ?? p); alvo.focus(); alvo.selectionStart = alvo.selectionEnd = p + v.length; alvo.oninput() });
  const upb = $('[data-up]', el);
  if (upb) {
    const prev = () => { const p = $('[data-prev]', el); if (!p) return; const u = d.media ? mediaUrl(d.media) : d.url; if (!u) { p.innerHTML = ''; return } const tp = d.tipo || 'imagem'; p.innerHTML = tp === 'imagem' ? `<img src="${esc(u)}" style="max-width:100%;border-radius:8px">` : tp === 'video' || tp === 'bolinha' ? `<video src="${esc(u)}" controls style="max-width:100%;border-radius:${tp === 'bolinha' ? '50%;aspect-ratio:1;object-fit:cover;width:180px' : '8px'}"></video>` : tp === 'audio' ? `<audio src="${esc(u)}" controls style="width:100%"></audio>` : `<a href="${esc(u)}" target="_blank">abrir arquivo</a>` };
    prev();
    upb.onclick = () => { const fi = document.createElement('input'); fi.type = 'file'; fi.onchange = async () => { const f = fi.files[0]; if (!f) return; upb.disabled = true; upb.innerHTML = '<span class="spin" style="width:16px;height:16px;border-width:2px"></span> Enviando...'; try { const r = await subir(f, d.tipo === 'documento'); const tp0 = d.tipo || 'imagem'; if (tp0 !== 'documento' && r.tipo !== tp0 && !(tp0 === 'bolinha' && r.tipo === 'video')) d.tipo = r.tipo; d.media = r.id; d.mime = r.mime; d.nome = r.nome; d.url = ''; $('[data-nm]', el).textContent = r.nome; const ui = $('[data-k=url]', el); if (ui) ui.value = ''; prev(); mudou('media'); if ((d.tipo || 'imagem') !== tp0) mudou('tipo', true) } catch (e) { toast(e.message) } upb.disabled = false; upb.innerHTML = I('upload', 16) + ' Trocar arquivo' }; fi.click() };
  }
  return el;
}
/* ---------- editor de fluxo (canvas) ---------- */
let ED = null;
/* ET-RAPIDO: funil abre da cópia local e confere com o servidor por trás */
const guardaFluxo = f => { if (f && f.id && f.grafo) cacheSet('fg_' + f.id, f) };
let _pre = 0; async function preFluxos() { if (_pre) return; _pre = 1; try { for (const f of S.flows.filter(f => f.tipo !== 'auto').slice(0, 12)) { if ($('#editor') || !S.tk) break; const c = cacheGet('fg_' + f.id); if (c && c.atualizado === f.atualizado) continue; const x = await api('flow_get', { id: f.id }, 1).catch(() => null); if (x && x.id) guardaFluxo(x) } } finally { _pre = 0 } }
/* capa do vídeo: baixa 1 vez, um por vez, e guarda só a foto */
const _capas = {}; let _fila = Promise.resolve();
function capaDe(d) { const k = d.media || d.url; if (d.capa && d.capa.m === k) return d.capa.s; try { return localStorage.getItem('zcapa_' + k) || '' } catch (e) { return '' } }
function pedeCapa(k) {
  if (_capas[k]) return; _capas[k] = 1;
  _fila = _fila.then(() => new Promise(ok => { setTimeout(() => {
    const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.preload = 'auto'; let t = 0; const fim = () => { clearTimeout(t); v.onerror = null; v.src = ''; ok() }; t = setTimeout(() => { _capas[k] = 0; fim() }, 60000);
    v.onloadeddata = () => { v.currentTime = Math.min(2, (v.duration || 2) / 2) }; v.onerror = fim;
    v.onseeked = () => { try { const e = 320 / Math.min(v.videoWidth, v.videoHeight), cv = document.createElement('canvas'); cv.width = v.videoWidth * e; cv.height = v.videoHeight * e; cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); const s = cv.toDataURL('image/jpeg', .7); try { localStorage.setItem('zcapa_' + k, s) } catch (x) { } $$('img[data-capa]').forEach(i => { if (i.dataset.capa === String(k)) { i.src = s; i.style.visibility = '' } }) } catch (x) { } fim() };
    v.src = mediaUrl(k) }, 1500) }))
}
function imgCapa(d, cls) { const s = capaDe(d), k = d.media || d.url; if (!s) pedeCapa(k); return `<img class="${cls || ''}" data-capa="${esc(k)}" ${s ? `src="${esc(s)}"` : 'style="visibility:hidden"'}>` }
async function editarFluxo(id) {
  let f = { id: '', nome: 'Novo fluxo', tipo: 'fluxo', ativo: false, gatilho: { tipo: 'palavra', palavras: 'oi, olá, quero', modo: 'contem' }, grafo: null };
  let confere = null, novo = null;
  if (id) {
    const c = cacheGet('fg_' + id); const busca = api('flow_get', { id });
    if (c && c.grafo) { f = c; const v0 = c.atualizado; confere = busca.then(r => { if (r && r.id) { guardaFluxo(r); if (r.atualizado !== v0) novo = r } }).catch(() => { }) }
    else {
      const w = document.createElement('div'); w.id = 'editor'; w.className = 'cols'; w.innerHTML = '<div class="eh"><b style="padding-left:14px">Abrindo funil...</b></div><div class="eb"><div id="canvas" style="display:flex"><div class="spin" style="margin:auto"></div></div></div>'; document.body.appendChild(w);
      let r = null; try { r = await busca } catch (e) { toast(e.message) } w.remove(); if (!r || !r.id) return toast('Não abriu, tente de novo'); guardaFluxo(r); f = r
    }
  }
  S._gat = f.gatilho || {};
  const ov = document.createElement('div'); ov.id = 'editor';
  const grupos = {}; Object.entries(BL).forEach(([k, b]) => { if (b.g) (grupos[b.g] = grupos[b.g] || []).push(k) });
  ov.innerHTML = `<div class="eh"><button class="ic" id="eX" title="Voltar">${I('back')}</button><button class="ic so-mob" id="ePal">${I('plus')}</button><input class="nome" id="eNome" value="${esc(f.nome)}"><span class="lbl" style="font-size:13px;color:var(--txt2)">Ligado</span>${sw(f.ativo, 'eAtivo')}<button class="btn sec peq" id="eLst" title="Lista com tudo que tem no funil">${I('edit', 16)}<span class="lbl"> Editar</span></button><button class="btn sec peq" id="eReg" title="Mostra ou esconde os blocos técnicos e as ligações">${I('flow', 16)}<span class="lbl"> Ver ligações</span></button><button class="btn sec peq" id="eCol" title="Nova coluna">${I('plus', 16)}<span class="lbl"> Coluna</span></button><button class="btn sec peq" id="eTest" title="Testar">${I('play', 16)}<span class="lbl"> Testar</span></button><button class="btn peq" id="eSalvar">${I('save', 16)}<span class="lbl"> Salvar</span></button></div>
  <div class="eb"><div id="paleta">${Object.entries(grupos).map(([g, ks]) => `<h5>${g}</h5>` + ks.map(k => `<div class="blk" draggable="true" data-t="${k}"><span class="bi" style="background:${BL[k].c}">${I(BL[k].i, 16)}</span>${BL[k].n}</div>`).join('')).join('')}<p style="font-size:12px;color:var(--txt2);margin:14px 4px;line-height:1.5">Clique numa mensagem para editar. Para incluir outra logo abaixo dela, deixe ela selecionada e clique no bloco aqui do lado. Arraste para mudar a ordem.</p></div>
  <div id="canvas"><div class="zoom"><button id="zIn">${I('plus', 20)}</button><button id="zOut">${I('minus', 20)}</button><button id="zC" title="Centralizar">${I('center', 20)}</button></div></div><div id="props"></div></div>`;
  document.body.appendChild(ov);
  const cv = $('#canvas'); const ed = new Drawflow(cv); ED = ed;
  ed.reroute = false; ed.curvature = .4; ed.zoom_min = .3; ed.zoom_max = 1.6; ed.start();
  const CW = 446; let tec = false;
  const COLS = f.grafo && f.grafo.drawflow ? (f.grafo.layout === 'colunas' && Array.isArray(f.grafo.colunas) && f.grafo.colunas.length ? f.grafo.colunas : autoColunas(f.grafo.drawflow.Home.data)) : [{ titulo: '1. Início', sub: 'Primeiras mensagens' }];
  const contato = () => { const c = (f.grafo && f.grafo.contato) || {}; const i = (S.insts || []).find(x => x.nome === (S._gat || {}).inst) || (S.insts.length === 1 ? S.insts[0] : {}); return { nome: c.nome || i.rotulo || 'WhatsApp', foto: c.foto || i.foto || '' } };
  if (COLS) { ov.classList.add('cols'); const cc = ed.createCurvature.bind(ed); ed.createCurvature = (x1, y1, x2, y2, c, t) => Math.abs(x1 - x2) < 40 ? ` M ${x1} ${y1} L ${x2} ${y2}` : cc(x1, y1, x2, y2, c, t) }
  let sujo = false; const marca = () => sujo = true;
  if (f.grafo && f.grafo.drawflow) {
    try {
      const data = f.grafo.drawflow.Home.data; let k = 0;
      Object.values(data).forEach(n => { n.id = +n.id; n.class = n.class || n.name; n.html = n.html || ''; n.typenode = false; n.data = n.data || {}; if (n.pos_x == null) { n.pos_x = 60 + (k % 4) * 330; n.pos_y = 80 + Math.floor(k / 4) * 300 } k++; n.inputs = n.name === 'inicio' ? {} : { input_1: { connections: [] } }; n.outputs = n.outputs || {}; const want = nSaidas(n.name, n.data); for (let i = 1; i <= want; i++) { n.outputs['output_' + i] = n.outputs['output_' + i] || { connections: [] } } });
      Object.values(data).forEach(n => Object.entries(n.outputs).forEach(([o, v]) => (v.connections || []).forEach(c => { c.node = String(c.node); c.output = 'input_1'; const t = data[c.node]; if (t && t.inputs.input_1) t.inputs.input_1.connections.push({ node: String(n.id), input: o }) })));
      ed.import(f.grafo)
    } catch (e) { toast('Erro ao abrir: ' + e.message) }
  }
  else {
    const a = ed.addNode('inicio', 0, 1, 60, 160, 'inicio', {}, nodeHtml('inicio', {}));
    const b = ed.addNode('mensagem', 1, 1, 400, 120, 'mensagem', { texto: 'Olá {{primeiro_nome}}! 👋 Seja bem-vindo(a).' }, nodeHtml('mensagem', { texto: 'Olá {{primeiro_nome}}! 👋 Seja bem-vindo(a).' }));
    ed.addConnection(a, b, 'output_1', 'input_1');
  }
  const dados = () => ed.drawflow.drawflow.Home.data;
  const colDe = n => { let c = n.data && n.data._col; if (c == null) { c = Math.max(0, Math.min(COLS.length - 1, Math.round(n.pos_x / CW))); n.data = n.data || {}; n.data._col = c } return c };
  const alvoDe = n => i => { const o = n.outputs['output_' + (i + 1)]; const k = o && o.connections[0]; if (!k) return ''; const a = dados()[k.node]; if (!a) return ''; const c = colDe(a); return c === colDe(dados()[n.id]) ? 'segue abaixo' : COLS[c].titulo };
  let prende = () => { }; let _ag = 0; const agenda = () => { clearTimeout(_ag); _ag = setTimeout(arruma, 60) };
  const oculto = n => !tec && (TEC.includes(n.name) || n.name === 'humano' && !(n.data && n.data.texto) && ordem(colDe(n)).every(x => TEC.includes(x.name) || x.name === 'humano' && !(x.data && x.data.texto)));
  const origem = n => { const o = [], v = new Set(); const sobe = x => { if (v.has(x.id)) return; v.add(x.id); Object.values(x.inputs).forEach(i => i.connections.forEach(k => { const p = dados()[k.node]; if (!p) return; if (p.name === 'pergunta') { const q = +String(k.input).split('_')[1] - 1; const op = opsDe(p.data); if (q < op.length) o.push({ r: op[q], n: p.id }); else if (saidas('pergunta', p.data)[q] === 'Sem resposta') o.push({ q: (tempoTxt(p.data) || 'Um tempo') + ' depois', n: p.id }) } else if (['digitando', 'tag', 'etapa', 'variavel'].includes(p.name)) sobe(p); else if (p.name === 'espera') o.push({ q: 'Depois de ' + (p.data.valor || 0) + ' ' + ({ s: 'segundos', m: 'minutos', h: 'horas', d: 'dias' }[p.data.unidade || 'm']), n: p.id }) })) }; sobe(n); const u = new Set(); return o.filter(x => { const k = JSON.stringify([x.r, x.q]); if (u.has(k)) return false; u.add(k); return true }).slice(0, 2) };
  const onde = {}; const ordem = c => Object.values(dados()).filter(n => colDe(n) === c).sort((a, b) => a.pos_y - b.pos_y);
  const arruma = () => {
    if (!document.body.contains(ov)) return; const por = COLS.map((_, c) => ordem(c)); const ct = contato();
    ov.classList.toggle('tec', tec); $$('.cfundo', ed.precanvas).forEach(x => { if (!x.contains(document.activeElement)) x.remove() }); let vx = 0;
    por.forEach((ns, c) => {
      const some = !tec && ns.length && ns.every(oculto); const x0 = vx * CW; COLS[c]._x = some ? -1 : x0; if (!some) vx++; let y = 134;
      ns.forEach(n => { const el = $('#node-' + n.id); if (!el) return; const h = oculto(n); el.style.display = h ? 'none' : ''; n.pos_x = x0 + 14; n.pos_y = y; el.style.left = n.pos_x + 'px'; el.style.top = y + 'px';
        if (h) y += .01; else { const ps = $$('.po', el); const os = $$('.outputs .output', el); const r0 = el.getBoundingClientRect(); os.forEach((o, i) => { const p = ps[i]; o.style.top = (p ? (p.getBoundingClientRect().top - r0.top) / ed.zoom + p.offsetHeight / 2 - 7 : el.offsetHeight - 7) + 'px' }); y += el.offsetHeight + 8 }
        onde[n.id] = { x: n.pos_x, y: n.pos_y, c } });
      if (some || $(`.cfundo[data-c="${c}"]`, ed.precanvas)) return;
      const bg = document.createElement('div'); bg.className = 'cfundo'; bg.dataset.c = c; bg.style.cssText = `left:${x0}px;height:${Math.max(y + 60, 900)}px`;
      bg.innerHTML = `<div class="ch"><b contenteditable="plaintext-only" spellcheck="false" data-f="titulo">${esc(COLS[c].titulo)}</b><span contenteditable="plaintext-only" spellcheck="false" data-f="sub">${esc(COLS[c].sub || '')}</span>${ns.length ? '' : '<button title="Apagar coluna">×</button>'}</div><div class="cto">${ct.foto ? `<img src="${esc(ct.foto)}">` : '<i></i>'}<div><b>${esc(ct.nome)}</b><span>online</span></div></div>`;
      $$('[data-f]', bg).forEach(e => { e.onmousedown = v => v.stopPropagation(); e.onkeydown = v => { v.stopPropagation(); if (v.key === 'Enter') { v.preventDefault(); e.blur() } }; e.oninput = () => { COLS[c][e.dataset.f] = e.textContent.trim().slice(0, 60); marca() }; e.onblur = () => Object.keys(dados()).forEach(refresca) });
      const x = $('.ch button', bg); if (x) { x.onmousedown = v => v.stopPropagation(); x.onclick = () => { COLS.splice(c, 1); Object.values(dados()).forEach(n => { if (n.data._col > c) n.data._col-- }); marca(); Object.keys(dados()).forEach(refresca) } }
      ed.precanvas.prepend(bg);
    });
    Object.keys(dados()).forEach(i => ed.updateConnectionNodes('node-' + i)); prende(); if (props.dataset.m === 'l') lista();
  };
  /* encaixa o bloco na sequência onde foi solto */
  const liga1 = (a, o, b) => { if (String(a) !== String(b)) ed.addConnection(a, b, o, 'input_1') };
  const encaixa = (id) => {
    const D = dados(), n = D[id]; if (!n || n.name === 'inicio') return true; const l = ordem(colDe(n)); const p = l[l.indexOf(n) - 1]; const ent = n.inputs.input_1 ? n.inputs.input_1.connections.map(c => ({ ...c })) : []; const ns = Object.keys(n.outputs).length;
    if (p && ent.some(c => +c.node === +p.id)) return true; if (!p) return !ent.length;
    const liv = Object.keys(p.outputs).length === 1 || (p.name === 'pergunta' && !opsDe(p.data).length); if (!liv || ent.length && ns !== 1) return !ent.length;
    const prox = ns === 1 && n.outputs.output_1.connections[0] ? n.outputs.output_1.connections[0].node : null;
    if (prox) ed.removeSingleConnection(id, prox, 'output_1', 'input_1');
    ent.forEach(c => { ed.removeSingleConnection(c.node, id, c.input, 'input_1'); if (prox) liga1(c.node, c.input, prox) });
    const dp = p.outputs.output_1.connections[0] ? p.outputs.output_1.connections[0].node : null; if (dp) ed.removeSingleConnection(p.id, dp, 'output_1', 'input_1');
    liga1(p.id, 'output_1', id); if (dp && ns) liga1(id, 'output_1', dp); return true
  };
  const refresca = (nid) => { const n = ed.getNodeFromId(nid); const el = $(`#node-${nid} .drawflow_content_node`); if (el) { const h = nodeHtmlCol(n.name, n.data, alvoDe(n), { nome: contato().nome, antes: tec ? [] : origem(dados()[nid]), solto: n.name !== 'inicio' && !(dados()[nid].inputs.input_1 || { connections: [] }).connections.length }); if (el._h !== h) { el._h = h; el.innerHTML = h } } agenda() };
  Object.keys(ed.drawflow.drawflow.Home.data).forEach(refresca);
  if (COLS) {
    const todos = () => Object.keys(dados()).forEach(refresca);
    /* ET-LIMITE: o funil nunca sai da tela (rolagem, arraste, zoom, janela) */
    const limita = () => { const W = cv.clientWidth, H = cv.clientHeight, z = ed.zoom; if (!W || !H) return; const fs = $$('.cfundo', ed.precanvas); if (!fs.length) return; const cw = Math.max(...fs.map(b => b.offsetLeft + b.offsetWidth)) * z, ch = Math.max(...fs.map(b => b.offsetHeight)) * z; const ox = W * (1 - z) / 2, oy = H * (1 - z) / 2; const p = (v, min, max) => Math.max(Math.min(min, max), Math.min(max, v)); ed.canvas_x = p(ed.canvas_x + ox, W - cw - Math.min(420, W * .4), 20) - ox; ed.canvas_y = p(ed.canvas_y + oy, H - ch - H * .3, 16) - oy };
    const mv = () => { limita(); ed.precanvas.style.transform = `translate(${ed.canvas_x}px,${ed.canvas_y}px) scale(${ed.zoom})` };
    const topo = () => { const nc = COLS.filter((_, c) => { const l = ordem(c); return !l.length || tec || l.some(n => !oculto(n)) }).length; ed.zoom = innerWidth < 800 ? .6 : Math.max(.62, Math.min(.8, (cv.clientWidth - 40) / (nc * CW))); ed.zoom_last_value = ed.zoom; ed.canvas_x = 20 - cv.clientWidth * (1 - ed.zoom) / 2; ed.canvas_y = 16 - cv.clientHeight * (1 - ed.zoom) / 2; mv() }; topo(); setTimeout(() => { $('#zC').onclick = topo }, 0);
    prende = () => { if (!ed.editor_selected && !ed.drag) mv() };
    ['mouseup', 'mouseleave', 'touchend'].forEach(t => cv.addEventListener(t, () => setTimeout(prende, 0))); ed.on('zoom', () => setTimeout(prende, 0)); let lw = cv.clientWidth, lh = cv.clientHeight; new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; ed.canvas_x -= (w - lw) * (1 - ed.zoom) / 2; ed.canvas_y -= (h - lh) * (1 - ed.zoom) / 2; lw = w; lh = h; prende() }).observe(cv);
    /* clicar no tempo ou na resposta abre a edição daquele bloco */
    cv.addEventListener('mousedown', e => { const q = e.target.closest && e.target.closest('[data-n]'); if (!q || e.button) return; e.stopPropagation(); e.preventDefault(); foca(q.dataset.n, true) }, true);
    cv.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); ed.canvas_x -= e.shiftKey ? e.deltaY : e.deltaX; if (!e.shiftKey) ed.canvas_y -= e.deltaY; mv() }, { passive: false });
    ed.precanvas.addEventListener('load', agenda, true); ed.precanvas.addEventListener('loadeddata', agenda, true);
    ed.on('nodeMoved', id => { const n = dados()[id]; if (!n) return; const a = onde[id]; let c = 0, m = 1e9; COLS.forEach((k, i) => { if (k._x >= 0 && Math.abs(k._x + 14 - n.pos_x) < m) { m = Math.abs(k._x + 14 - n.pos_x); c = i } }); n.data._col = c; if (!encaixa(id) && a) { n.data._col = a.c; n.pos_y = a.y; toast('Esse bloco não encaixa aí. Solte entre duas mensagens, ou use "Ver ligações".') } todos() });
    $('#eReg').onclick = () => { tec = !tec; $('#eReg .lbl').textContent = tec ? ' Esconder ligações' : ' Ver ligações'; todos() };
    $('#eCol').onclick = () => { COLS.push({ titulo: (COLS.length + 1) + '. Nova etapa', sub: 'Clique no título para mudar' }); marca(); todos() };
    ed.on('connectionCreated', () => setTimeout(todos, 30)); ed.on('connectionRemoved', () => setTimeout(todos, 30)); ed.on('nodeCreated', () => setTimeout(todos, 60)); ed.on('nodeRemoved', () => setTimeout(todos, 30));
    ed.on('nodeSelected', id => $$('.connection', ed.precanvas).forEach(s => s.classList.toggle('foco', s.classList.contains('node_out_node-' + id) || s.classList.contains('node_in_node-' + id))));
    ed.on('nodeUnselected', () => $$('.connection.foco', ed.precanvas).forEach(s => s.classList.remove('foco')));
  }
  const ajustaSaidas = (nid) => {
    const n = ed.getNodeFromId(nid); const want = nSaidas(n.name, n.data); let have = Object.keys(n.outputs).length;
    while (have < want) { ed.addNodeOutput(nid); have++ }
    while (have > want) { ed.removeNodeOutput(nid, 'output_' + have); have-- }
  };
  const addBloco = (t, x, y) => {
    if (t === 'inicio' && Object.values(ed.drawflow.drawflow.Home.data).some(n => n.name === 'inicio')) return toast('Já existe um Início');
    const d = t === 'espera' ? { valor: 30, unidade: 'm' } : t === 'midia' ? { tipo: 'audio' } : t === 'condicao' ? { campo: 'msg', op: 'contem' } : t === 'tag' ? { acao: 'add' } : {};
    const nid = ed.addNode(t, t === 'inicio' ? 0 : 1, nSaidas(t, d), x, y, t, d, nodeHtml(t, d)); marca();
    { let c = 0, m = 1e9; COLS.forEach((k, i) => { if (k._x >= 0 && Math.abs(k._x + 14 - x) < m) { m = Math.abs(k._x + 14 - x); c = i } }); const n = dados()[nid]; n.data._col = c; n.pos_y = y; if (TEC.includes(t) && !tec) $('#eReg').click(); encaixa(nid) }
    setTimeout(() => { const el = $('#node-' + nid); el && el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); el && el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); abrirProps(nid) }, 30);
    return nid;
  };
  const pos = (cx, cy) => { const r = ed.precanvas.getBoundingClientRect(); return [(cx - r.x) / ed.zoom, (cy - r.y) / ed.zoom] };
  $$('#paleta .blk').forEach(b => {
    b.ondragstart = e => e.dataTransfer.setData('t', b.dataset.t);
    b.onclick = () => { const r = cv.getBoundingClientRect(); const sl = ed.node_selected && dados()[ed.node_selected.id.slice(5)]; const [x, y] = sl ? [sl.pos_x, sl.pos_y + 1] : pos(r.x + r.width / 2 - 125, r.y + r.height / 3); addBloco(b.dataset.t, x, y); $('#paleta').classList.remove('on') };
  });
  cv.ondragover = e => e.preventDefault();
  cv.ondrop = e => { e.preventDefault(); const t = e.dataTransfer.getData('t'); if (!t) return; const [x, y] = pos(e.clientX, e.clientY); addBloco(t, x - 20, y - 20) };
  const props = $('#props');
  /* ET-LISTA: tudo que tem no funil, sempre à vista; clicar leva ao bloco e abre a edição */
  const nomeBloco = n => { const d = n.data || {}; if (n.name === 'inicio') return 'Quando o funil começa'; if (n.name === 'midia') return ({ imagem: 'Imagem', video: 'Vídeo', bolinha: 'Vídeo bolinha', audio: 'Áudio', documento: 'Documento' }[d.tipo || 'imagem']) + (d.legenda ? ': ' + d.legenda : ''); if (n.name === 'espera') return 'Esperar ' + (d.valor || 0) + ' ' + ({ s: 'segundos', m: 'minutos', h: 'horas', d: 'dias' }[d.unidade || 'm']); if (d.texto) return d.texto; const t = document.createElement('div'); t.innerHTML = resumo(n.name, d); const x = t.textContent.trim(); return (BL[n.name] || { n: n.name }).n + (x ? ': ' + x : '') };
  const lista = () => {
    const y = props.dataset.m === 'l' ? props.scrollTop : 0; props.dataset.m = 'l';
    props.innerHTML = `<div class="ph"><span style="flex:1">Editar funil</span><button class="ic so-mob" id="pX">${I('close', 20)}</button></div><div class="pc"><p class="ld">Clique em qualquer parte para mudar o texto, botão, vídeo ou tempo.</p>${COLS.map((c, i) => `<h5>${esc(c.titulo)}</h5>` + (ordem(i).map(n => { const b = BL[n.name] || { c: '#888', i: 'chat' }; return `<button class="li" data-i="${n.id}"><span class="bi" style="background:${b.c}">${I(b.i, 14)}</span><span class="lt">${esc(nomeBloco(n).replace(/[*_~]/g, '').replace(/\s+/g, ' ').slice(0, 90))}</span></button>` }).join('') || '<p class="ld">Coluna vazia</p>')).join('')}</div>`;
    $$('.li', props).forEach(b => b.onclick = () => foca(b.dataset.i)); $('#pX').onclick = () => props.classList.add('hide'); props.scrollTop = y;
  };
  const foca = (id, parado) => {
    const n = dados()[id]; if (!n) return; const el = $('#node-' + id);
    if (ed.node_selected) ed.node_selected.classList.remove('selected'); if (el) { el.classList.add('selected'); ed.node_selected = el }
    abrirProps(id);
    if (!parado) { const z = ed.zoom, W = cv.clientWidth, H = cv.clientHeight; ed.canvas_x = W / 2 - (n.pos_x + 200) * z - W * (1 - z) / 2; ed.canvas_y = H * .25 - n.pos_y * z - H * (1 - z) / 2; prende() }
  };
  const fechaProps = () => { if (innerWidth < 800) props.classList.add('hide'); else lista() };
  $('#eLst').onclick = () => { props.classList.remove('hide'); lista() };
  if (innerWidth < 800) props.classList.add('hide'); setTimeout(() => { if (props.dataset.m !== 'b') lista() }, 0);
  const abrirProps = (nid) => {
    const n = ed.getNodeFromId(nid); if (!n) return; const b = BL[n.name] || {};
    props.classList.remove('hide'); props.dataset.m = 'b'; props.scrollTop = 0;
    props.innerHTML = `<button class="vt" id="pLst">← Ver o funil todo</button><div class="ph"><span class="bi" style="background:${b.c};width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff">${I(b.i, 18)}</span><span style="flex:1">${b.n}</span>${n.name !== 'inicio' ? `<button class="ic" id="pDup" title="Duplicar">${I('copy', 20)}</button><button class="ic" id="pDel" title="Apagar">${I('trash', 20)}</button>` : ''}<button class="ic" id="pX">${I('close', 20)}</button></div><div class="pc"></div>`;
    const pc = $('.pc', props);
    if (n.name === 'inicio') {
      const g = S._gat;
      const rg = () => {
        pc.innerHTML = `<div class="campo"><label>Quando este fluxo começa?</label><select id="gT">${[['palavra', '💬 Cliente manda palavra-chave'], ['primeira', '👋 Primeira mensagem de um contato novo'], ['qualquer', '📩 Qualquer mensagem (se nenhum outro fluxo rodar)'], ['tag', '🏷️ Contato recebe uma etiqueta'], ['etapa', '🧭 Contato entra numa etapa do funil'], ['nenhum', '✋ Só manualmente / disparo / outro fluxo']].map(([k, nn]) => `<option value="${k}" ${(g.tipo || 'palavra') === k ? 'selected' : ''}>${nn}</option>`).join('')}</select></div>
        ${g.tipo === 'palavra' || !g.tipo ? `<div class="campo"><label>Palavras-chave (separe por vírgula)</label><input id="gP" value="${esc(g.palavras || '')}" placeholder="oi, quero, preço"></div><div class="campo"><label>A mensagem deve</label><select id="gM"><option value="contem">conter a palavra</option><option value="igual" ${g.modo === 'igual' ? 'selected' : ''}>ser exatamente a palavra</option><option value="comeca" ${g.modo === 'comeca' ? 'selected' : ''}>começar com a palavra</option></select></div>` : ''}
        ${g.tipo === 'tag' ? `<div class="campo"><label>Etiqueta</label><input id="gTag" value="${esc(g.tag || '')}" list="dlT2"><datalist id="dlT2">${S.tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>` : ''}
        ${g.tipo === 'etapa' ? `<div class="campo"><label>Etapa</label><select id="gEt">${etapas().map(e => `<option ${g.etapa === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></div>` : ''}
        ${S.insts.length > 1 ? `<div class="campo"><label>Só no número</label><select id="gI"><option value="">Todos os números</option>${S.insts.map(i => `<option value="${esc(i.nome)}" ${g.inst === i.nome ? 'selected' : ''}>${esc(i.rotulo)}</option>`).join('')}</select></div>` : ''}
        <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0"><span>Rodar só 1 vez por contato</span><label class="sw"><input type="checkbox" id="gU" ${g.uma_vez ? 'checked' : ''}><span></span></label></div>
        <p class="dica" style="font-size:12.5px;color:var(--txt2);line-height:1.5;margin-top:10px">Lembre de <b>ligar</b> o fluxo (chave no topo) para ele responder sozinho.</p>`;
        const sync = () => { g.tipo = $('#gT').value; if ($('#gP')) g.palavras = $('#gP').value; if ($('#gM')) g.modo = $('#gM').value; if ($('#gTag')) g.tag = $('#gTag').value; if ($('#gEt')) g.etapa = $('#gEt').value; if ($('#gI')) g.inst = $('#gI').value; g.uma_vez = $('#gU').checked; marca(); refresca(nid) };
        $$('input,select', pc).forEach(i => { i.oninput = sync; i.onchange = () => { sync(); if (i.id === 'gT') rg() } });
      }; rg();
    } else {
      const render = () => { pc.innerHTML = ''; pc.appendChild(formBloco(n.name, n.data, (k, re) => { if (dados()[nid]) n.data._col = dados()[nid].data._col; ed.updateNodeDataFromId(nid, n.data); ajustaSaidas(nid); refresca(nid); marca(); if (re) render() }, { selfId: f.id })) };
      render();
    }
    $('#pLst').onclick = lista; $('#pX').onclick = fechaProps;
    const del = $('#pDel'); if (del) del.onclick = () => { ed.removeNodeId('node-' + nid); fechaProps(); marca() };
    const dup = $('#pDup'); if (dup) dup.onclick = () => { const d = JSON.parse(JSON.stringify(n.data)); addBloco(n.name, n.pos_x + 40, n.pos_y + 260); const ids = Object.keys(ed.drawflow.drawflow.Home.data); const nn = ids[ids.length - 1]; ed.updateNodeDataFromId(nn, d); ajustaSaidas(nn); refresca(nn) };
  };
  ed.on('nodeSelected', id => abrirProps(id));
  ed.on('nodeCreated', marca); ed.on('nodeRemoved', marca); ed.on('connectionCreated', c => { marca(); const n = ed.getNodeFromId(c.output_id); const o = n.outputs[c.output_class]; if (o && o.connections.length > 1) { const old = o.connections[0]; ed.removeSingleConnection(c.output_id, old.node, c.output_class, old.output) } }); ed.on('connectionRemoved', marca); ed.on('nodeMoved', marca);
  $('#zIn').onclick = () => ed.zoom_in(); $('#zOut').onclick = () => ed.zoom_out(); $('#zC').onclick = () => { ed.zoom_reset(); ed.canvas_x = 0; ed.canvas_y = 0; ed.precanvas.style.transform = 'translate(0px,0px) scale(1)' };
  $('#ePal').onclick = () => $('#paleta').classList.toggle('on');
  $('#eNome').oninput = marca; $('#eAtivo').onchange = marca;
  if (confere) confere.then(() => { if (!novo || !document.body.contains(ov)) return; if (sujo) return toast('Este funil foi alterado em outro lugar. Reabra antes de salvar.', 6000); const px = ED; ov.remove(); if (ED === px) ED = null; editarFluxo(id) });
  const salvar = async () => {
    if (confere) { await confere; if (novo) throw new Error('Este funil foi alterado em outro lugar. Feche e abra de novo antes de salvar.') }
    const g = ed.export(); if (COLS) { g.layout = 'colunas'; g.colunas = COLS.map(c => ({ titulo: c.titulo, sub: c.sub || '' })); if (f.grafo && f.grafo.contato) g.contato = f.grafo.contato } const nodes = Object.values(g.drawflow.Home.data);
    if (!nodes.some(n => n.name === 'inicio')) throw new Error('Adicione o bloco Início');
    const ini = nodes.find(n => n.name === 'inicio'); if (!ini.outputs.output_1 || !ini.outputs.output_1.connections.length) throw new Error('Ligue o Início ao primeiro bloco');
    nodes.forEach(n => { n.html = '' });
    const r = await api('flow_save', { id: f.id, nome: $('#eNome').value || 'Sem nome', tipo: 'fluxo', ativo: $('#eAtivo').checked, gatilho: S._gat, grafo: g });
    if (!r || !r.id) throw new Error('Erro ao salvar');
    guardaFluxo(Object.assign({}, r, { grafo: g }));
    f.id = r.id; const k = S.flows.findIndex(x => x.id === r.id); if (k >= 0) S.flows[k] = r; else S.flows.unshift(r);
    sujo = false; toast('Fluxo salvo ✅' + (r.ativo ? '' : ' (desligado)'));
  };
  $('#eSalvar').onclick = () => salvar().catch(e => toast(e.message));
  $('#eTest').onclick = async () => {
    try { await salvar() } catch (e) { return toast(e.message) }
    modal('Testar fluxo', `<p style="color:var(--txt2);font-size:14px;margin-bottom:12px">O fluxo vai rodar agora para este número (pode ser o seu).</p><div class="campo"><label>Número com DDD</label><input id="tN" inputmode="tel" value="${esc(localStorage.getItem('zap_teste') || '')}" placeholder="82 99999-9999"></div>`, [{ t: 'Cancelar', cls: 'sec' }, { t: I('play', 16) + ' Rodar', f: async () => { let n = $('#tN').value.replace(/\D/g, ''); if (n.length < 10) throw new Error('Número inválido'); if (n.length <= 11) n = '55' + n; localStorage.setItem('zap_teste', $('#tN').value); const c = await api('contact_new', { numero: n }); if (!c || !c.id) throw new Error('Erro'); if (c.bot_pausado) await api('contact_upd', { cid: c.id, bot_pausado: false }); await api('camp_create', { flow_id: f.id, cids: [c.id], intervalo: 1, nome: 'Teste' }); toast('▶ Enviando para ' + fmtNum(n)) } }]);
  };
  $('#eX').onclick = async () => { if (sujo && !await confirma('Sair sem salvar as alterações?', 'Sair sem salvar')) return; ov.remove(); ED = null; ir(S.view) };
  document.addEventListener('keydown', function k(e) { if (!document.body.contains(ov)) return document.removeEventListener('keydown', k); if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); salvar().catch(x => toast(x.message)) } });
}
/* ---------- editor de automação (lista) ---------- */
async function editarAuto(id) {
  let f = { id: '', nome: 'Nova automação', tipo: 'auto', ativo: true, gatilho: { tipo: 'palavra', palavras: '', modo: 'contem' }, grafo: { linear: [] } };
  if (id) { const r = await api('flow_get', { id }); if (!r) return toast('Não encontrada'); f = r; if (!f.grafo || !Array.isArray(f.grafo.linear)) f.grafo = { linear: [] } }
  const passos = f.grafo.linear; const g = f.gatilho || {};
  const ov = document.createElement('div'); ov.id = 'editor';
  ov.innerHTML = `<div class="eh"><button class="ic" id="aX">${I('back')}</button><input class="nome" id="aNome" value="${esc(f.nome)}"><span class="lbl" style="font-size:13px;color:var(--txt2)">Ligada</span>${sw(f.ativo, 'aAtivo')}<button class="btn peq" id="aSalvar">${I('save', 16)}<span class="lbl"> Salvar</span></button></div><div style="flex:1;overflow:auto;padding:24px 16px"><div style="max-width:640px;margin:auto" id="aCorpo"></div></div>`;
  document.body.appendChild(ov);
  const TIPOS = ['mensagem', 'midia', 'digitando', 'espera', 'tag', 'etapa', 'variavel', 'condicao', 'humano', 'notificar', 'http', 'ia', 'fluxo'];
  const render = () => {
    const c = $('#aCorpo');
    c.innerHTML = `<div class="passo" style="border:2px solid var(--verde)"><div class="ph2"><span class="bi" style="background:var(--verde)">${I('bolt', 18)}</span><span class="sp">QUANDO</span></div><div id="aGat"></div></div>`;
    const gt = $('#aGat');
    gt.innerHTML = `<div class="campo"><select id="gT">${[['palavra', '💬 Receber mensagem com palavra-chave'], ['qualquer', '📩 Receber qualquer mensagem'], ['primeira', '👋 Contato novo mandar a 1ª mensagem'], ['tag', '🏷️ Contato receber uma etiqueta'], ['etapa', '🧭 Contato entrar numa etapa do funil'], ['nenhum', '✋ Só manual / disparo']].map(([k, n]) => `<option value="${k}" ${(g.tipo || 'palavra') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
     ${g.tipo === 'palavra' || !g.tipo ? `<div class="campo"><label>Palavras (vírgula)</label><input id="gP" value="${esc(g.palavras || '')}" placeholder="preço, valor, quanto custa"></div>` : ''}
     ${g.tipo === 'tag' ? `<div class="campo"><label>Etiqueta</label><input id="gTag" value="${esc(g.tag || '')}"></div>` : ''}
     ${g.tipo === 'etapa' ? `<div class="campo"><label>Etapa</label><select id="gEt">${etapas().map(e => `<option ${g.etapa === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></div>` : ''}
     <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:14px">Só 1 vez por contato</span><label class="sw"><input type="checkbox" id="gU" ${g.uma_vez ? 'checked' : ''}><span></span></label></div>`;
    const sg = () => { g.tipo = $('#gT').value; if ($('#gP')) g.palavras = $('#gP').value; if ($('#gTag')) g.tag = $('#gTag').value; if ($('#gEt')) g.etapa = $('#gEt').value; g.uma_vez = $('#gU').checked };
    $$('input,select', gt).forEach(i => { i.oninput = sg; i.onchange = () => { sg(); if (i.id === 'gT') render() } });
    passos.forEach((p, i) => {
      const b = BL[p.tipo]; c.insertAdjacentHTML('beforeend', `<div class="seta">${I('back', 20, 'transform:rotate(-90deg)')}</div><div class="passo" data-i="${i}"><div class="ph2"><span class="bi" style="background:${b.c}">${I(b.i, 18)}</span><span class="sp">${b.n}${p.tipo === 'condicao' ? ' <span style="font-weight:400;font-size:12px;color:var(--txt2)">(se não, para aqui)</span>' : ''}</span><button class="ic" data-sobe="${i}" title="Subir">${I('back', 18, 'transform:rotate(90deg)')}</button><button class="ic" data-rm="${i}">${I('trash', 18)}</button></div><div class="pf"></div></div>`);
      const box = $(`.passo[data-i="${i}"] .pf`, c); p.dados = p.dados || {};
      const rf = () => { box.innerHTML = ''; box.appendChild(formBloco(p.tipo, p.dados, (k, re) => { if (re) rf() }, { selfId: f.id })) }; rf();
    });
    c.insertAdjacentHTML('beforeend', `<div class="seta">${I('back', 20, 'transform:rotate(-90deg)')}</div><div class="passo"><div class="ph2"><span class="sp">ENTÃO — adicionar ação</span></div><div style="display:flex;flex-wrap:wrap;gap:8px">${TIPOS.map(t => `<button class="chip" data-add="${t}" style="display:inline-flex;align-items:center;gap:6px"><span style="color:${BL[t].c}">${I(BL[t].i, 16)}</span>${BL[t].n}</button>`).join('')}</div></div><div style="height:60px"></div>`);
    $$('[data-add]', c).forEach(b => b.onclick = () => { const t = b.dataset.add; passos.push({ tipo: t, dados: t === 'espera' ? { valor: 5, unidade: 'm' } : t === 'midia' ? { tipo: 'audio' } : t === 'tag' ? { acao: 'add' } : t === 'condicao' ? { campo: 'msg', op: 'contem' } : {} }); render(); setTimeout(() => ov.querySelector('[style*="overflow:auto"]').scrollTop = 1e6, 30) });
    $$('[data-rm]', c).forEach(b => b.onclick = () => { passos.splice(+b.dataset.rm, 1); render() });
    $$('[data-sobe]', c).forEach(b => b.onclick = () => { const i = +b.dataset.sobe; if (i > 0) { [passos[i - 1], passos[i]] = [passos[i], passos[i - 1]]; render() } });
  };
  render();
  $('#aSalvar').onclick = async () => { const r = await api('flow_save', { id: f.id, nome: $('#aNome').value, tipo: 'auto', ativo: $('#aAtivo').checked, gatilho: g, grafo: { linear: passos } }); if (r && r.id) { f.id = r.id; const k = S.flows.findIndex(x => x.id === r.id); if (k >= 0) S.flows[k] = r; else S.flows.unshift(r); toast('Automação salva ✅') } else toast('Erro ao salvar') };
  $('#aX').onclick = () => { ov.remove(); ir(S.view) };
}
