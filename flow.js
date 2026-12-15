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
function nodeHtmlCol(t, d, alvo) {
  d = d || {}; const b = BL[t] || { n: t }; const s = saidas(t, d);
  const links = String(d.botoes || '').split('\n').filter(l => l.includes('|')).slice(0, 3).map(l => `<div class="cb">↗ ${esc(l.slice(0, l.lastIndexOf('|')).trim())}</div>`).join('');
  const ops = s ? `<div class="co">${s.map((x, i) => { let nm = esc(x); if (t === 'pergunta' && x === 'Sem resposta') nm = 'Sem resposta' + (tempoTxt(d) ? ' em ' + tempoTxt(d) : ''); const a = alvo(i); return `<div><span>${nm}</span><i>${a ? '→ ' + esc(a) : (t === 'pergunta' && x === 'Sem resposta' ? 'espera' : 'fim')}</i></div>` }).join('')}</div>` : '';
  if (t === 'inicio') return `<div class="cp cp-i">▶ ${gatTxt({ gatilho: S._gat || {} })}</div>`;
  if (t === 'digitando' || t === 'espera' || t === 'tag' || t === 'etapa' || t === 'variavel' || t === 'fim' || t === 'fluxo') return `<div class="cp">${resumo(t, d)}</div>`;
  if (t === 'midia') {
    const u = esc(mediaUrl(d.media || d.url)); const tp = d.tipo || 'imagem';
    if (tp === 'bolinha') return `<div class="cv"><video src="${u}#t=2" preload="metadata" muted playsinline></video><u>▶</u></div>`;
    if (tp === 'imagem') return `<div class="cm">${u ? `<img src="${u}" loading="lazy">` : ''}${d.legenda ? `<div class="ct">${waTxt(d.legenda)}</div>` : ''}</div>`;
    return `<div class="cm"><div class="ct">${resumo(t, d)}</div></div>`;
  }
  if (t === 'humano') return `${d.texto ? `<div class="cm"><div class="ct">${waTxt(d.texto)}</div></div>` : ''}<div class="cp">🙋 O robô para e o atendente assume</div>`;
  if (t === 'mensagem' || t === 'pergunta') return `<div class="cm"><div class="ct">${d.texto ? waTxt(d.texto) : '<i>Clique para escrever</i>'}</div>${links}${ops}</div>`;
  return `<div class="cm cl"><div class="ct"><small>${b.n}</small>${resumo(t, d)}</div>${ops}</div>`;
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
async function editarFluxo(id) {
  let f = { id: '', nome: 'Novo fluxo', tipo: 'fluxo', ativo: false, gatilho: { tipo: 'palavra', palavras: 'oi, olá, quero', modo: 'contem' }, grafo: null };
  if (id) { const r = await api('flow_get', { id }); if (!r) return toast('Fluxo não encontrado'); f = r }
  S._gat = f.gatilho || {};
  const ov = document.createElement('div'); ov.id = 'editor';
  const grupos = {}; Object.entries(BL).forEach(([k, b]) => { if (b.g) (grupos[b.g] = grupos[b.g] || []).push(k) });
  ov.innerHTML = `<div class="eh"><button class="ic" id="eX" title="Voltar">${I('back')}</button><button class="ic so-mob" id="ePal">${I('plus')}</button><input class="nome" id="eNome" value="${esc(f.nome)}"><span class="lbl" style="font-size:13px;color:var(--txt2)">Ligado</span>${sw(f.ativo, 'eAtivo')}<button class="btn sec peq" id="eTest" title="Testar">${I('play', 16)}<span class="lbl"> Testar</span></button><button class="btn peq" id="eSalvar">${I('save', 16)}<span class="lbl"> Salvar</span></button></div>
  <div class="eb"><div id="paleta">${Object.entries(grupos).map(([g, ks]) => `<h5>${g}</h5>` + ks.map(k => `<div class="blk" draggable="true" data-t="${k}"><span class="bi" style="background:${BL[k].c}">${I(BL[k].i, 16)}</span>${BL[k].n}</div>`).join('')).join('')}<p style="font-size:12px;color:var(--txt2);margin:14px 4px;line-height:1.5">Arraste os blocos para a tela e ligue a bolinha verde de um bloco na entrada do próximo. Clique num bloco para editar.</p></div>
  <div id="canvas"><div class="zoom"><button id="zIn">${I('plus', 20)}</button><button id="zOut">${I('minus', 20)}</button><button id="zC" title="Centralizar">${I('center', 20)}</button></div></div><div id="props" class="hide"></div></div>`;
  document.body.appendChild(ov);
  const cv = $('#canvas'); const ed = new Drawflow(cv); ED = ed;
  ed.reroute = false; ed.curvature = .4; ed.zoom_min = .3; ed.zoom_max = 1.6; ed.start();
  const COLS = f.grafo && f.grafo.layout === 'colunas' && Array.isArray(f.grafo.colunas) ? f.grafo.colunas : null; const CW = 420;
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
  let _ag = 0; const agenda = () => { clearTimeout(_ag); _ag = setTimeout(arruma, 60) };
  const arruma = () => {
    if (!COLS || !document.body.contains(ov)) return; const D = dados(); const por = COLS.map(() => []);
    Object.values(D).forEach(n => por[colDe(n)].push(n));
    $$('.cfundo', ed.precanvas).forEach(x => x.remove());
    por.forEach((ns, c) => {
      ns.sort((a, b) => a.pos_y - b.pos_y); let y = 96;
      ns.forEach(n => { const el = $('#node-' + n.id); if (!el) return; n.pos_x = c * CW + 30; n.pos_y = y; el.style.left = n.pos_x + 'px'; el.style.top = y + 'px'; y += el.offsetHeight + 22 });
      const bg = document.createElement('div'); bg.className = 'cfundo'; bg.style.cssText = `left:${c * CW}px;top:0;width:${CW - 40}px;height:${y + 14}px`; bg.innerHTML = `<div><b>${esc(COLS[c].titulo)}</b><span>${esc(COLS[c].sub || '')}</span></div>`; ed.precanvas.prepend(bg);
    });
    por.forEach(ns => ns.forEach((n, i) => {
      ed.updateConnectionNodes('node-' + n.id); const prox = ns[i + 1]; const sai = Object.keys(n.outputs).length;
      Object.entries(n.outputs).forEach(([o, v]) => v.connections.forEach(k => $$(`.connection.node_out_node-${n.id}.${o}.node_in_node-${k.node}`, ed.precanvas).forEach(s => s.classList.toggle('longe', !(sai === 1 && prox && +prox.id === +k.node)))));
    }));
  };
  const refresca = (nid) => { const n = ed.getNodeFromId(nid); const el = $(`#node-${nid} .drawflow_content_node`); if (el) el.innerHTML = COLS ? nodeHtmlCol(n.name, n.data, alvoDe(n)) : nodeHtml(n.name, n.data); if (COLS) { agenda(); return } setTimeout(() => ed.updateConnectionNodes('node-' + nid), 10) };
  Object.keys(ed.drawflow.drawflow.Home.data).forEach(refresca);
  if (COLS) {
    const todos = () => Object.keys(dados()).forEach(refresca);
    const mv = () => { ed.precanvas.style.transform = `translate(${ed.canvas_x}px,${ed.canvas_y}px) scale(${ed.zoom})` };
    const topo = () => { ed.zoom = innerWidth < 800 ? .6 : .75; ed.zoom_last_value = ed.zoom; ed.canvas_x = 20 - cv.clientWidth * (1 - ed.zoom) / 2; ed.canvas_y = 16 - cv.clientHeight * (1 - ed.zoom) / 2; mv() }; topo(); setTimeout(() => { $('#zC').onclick = topo }, 0);
    cv.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); ed.canvas_x -= e.shiftKey ? e.deltaY : e.deltaX; if (!e.shiftKey) ed.canvas_y -= e.deltaY; mv() }, { passive: false });
    ed.precanvas.addEventListener('load', agenda, true); ed.precanvas.addEventListener('loadeddata', agenda, true);
    ed.on('nodeMoved', id => { const n = dados()[id]; if (n) { delete n.data._col; colDe(n); todos() } });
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
    setTimeout(() => { const el = $('#node-' + nid); el && el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); el && el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); abrirProps(nid) }, 30);
    return nid;
  };
  const pos = (cx, cy) => { const r = ed.precanvas.getBoundingClientRect(); return [(cx - r.x) / ed.zoom, (cy - r.y) / ed.zoom] };
  $$('#paleta .blk').forEach(b => {
    b.ondragstart = e => e.dataTransfer.setData('t', b.dataset.t);
    b.onclick = () => { const r = cv.getBoundingClientRect(); const [x, y] = pos(r.x + r.width / 2 - 125, r.y + r.height / 3); addBloco(b.dataset.t, x, y); $('#paleta').classList.remove('on') };
  });
  cv.ondragover = e => e.preventDefault();
  cv.ondrop = e => { e.preventDefault(); const t = e.dataTransfer.getData('t'); if (!t) return; const [x, y] = pos(e.clientX, e.clientY); addBloco(t, x - 20, y - 20) };
  const props = $('#props');
  const abrirProps = (nid) => {
    const n = ed.getNodeFromId(nid); if (!n) return; const b = BL[n.name] || {};
    props.classList.remove('hide');
    props.innerHTML = `<div class="ph"><span class="bi" style="background:${b.c};width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff">${I(b.i, 18)}</span><span style="flex:1">${b.n}</span>${n.name !== 'inicio' ? `<button class="ic" id="pDup" title="Duplicar">${I('copy', 20)}</button><button class="ic" id="pDel" title="Apagar">${I('trash', 20)}</button>` : ''}<button class="ic" id="pX">${I('close', 20)}</button></div><div class="pc"></div>`;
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
      const render = () => { pc.innerHTML = ''; pc.appendChild(formBloco(n.name, n.data, (k, re) => { ed.updateNodeDataFromId(nid, n.data); ajustaSaidas(nid); refresca(nid); marca(); if (re) render() }, { selfId: f.id })) };
      render();
    }
    $('#pX').onclick = () => props.classList.add('hide');
    const del = $('#pDel'); if (del) del.onclick = () => { ed.removeNodeId('node-' + nid); props.classList.add('hide'); marca() };
    const dup = $('#pDup'); if (dup) dup.onclick = () => { const d = JSON.parse(JSON.stringify(n.data)); addBloco(n.name, n.pos_x + 40, n.pos_y + 260); const ids = Object.keys(ed.drawflow.drawflow.Home.data); const nn = ids[ids.length - 1]; ed.updateNodeDataFromId(nn, d); ajustaSaidas(nn); refresca(nn) };
  };
  ed.on('nodeSelected', id => abrirProps(id));
  ed.on('nodeCreated', marca); ed.on('nodeRemoved', marca); ed.on('connectionCreated', c => { marca(); const n = ed.getNodeFromId(c.output_id); const o = n.outputs[c.output_class]; if (o && o.connections.length > 1) { const old = o.connections[0]; ed.removeSingleConnection(c.output_id, old.node, c.output_class, old.output) } }); ed.on('connectionRemoved', marca); ed.on('nodeMoved', marca);
  $('#zIn').onclick = () => ed.zoom_in(); $('#zOut').onclick = () => ed.zoom_out(); $('#zC').onclick = () => { ed.zoom_reset(); ed.canvas_x = 0; ed.canvas_y = 0; ed.precanvas.style.transform = 'translate(0px,0px) scale(1)' };
  $('#ePal').onclick = () => $('#paleta').classList.toggle('on');
  $('#eNome').oninput = marca; $('#eAtivo').onchange = marca;
  const salvar = async () => {
    const g = ed.export(); if (COLS) { g.layout = 'colunas'; g.colunas = COLS } const nodes = Object.values(g.drawflow.Home.data);
    if (!nodes.some(n => n.name === 'inicio')) throw new Error('Adicione o bloco Início');
    const ini = nodes.find(n => n.name === 'inicio'); if (!ini.outputs.output_1 || !ini.outputs.output_1.connections.length) throw new Error('Ligue o Início ao primeiro bloco');
    nodes.forEach(n => { n.html = '' });
    const r = await api('flow_save', { id: f.id, nome: $('#eNome').value || 'Sem nome', tipo: 'fluxo', ativo: $('#eAtivo').checked, gatilho: S._gat, grafo: g });
    if (!r || !r.id) throw new Error('Erro ao salvar');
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
