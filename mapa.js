// 1. O mapa: um pacote sai de "você", passa pela raiz e chega na parte escolhida.
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pacote = document.getElementById('pacote');
const rota = document.getElementById('rota');
let viagem = 0;

function viajar(destino, aoChegar) {
  const minha = ++viagem;
  const trechos = [document.getElementById('fio-voce'), document.getElementById('fio-' + destino)];
  const tamanhos = trechos.map(t => t.getTotalLength());
  const total = tamanhos[0] + tamanhos[1];
  const inicio = performance.now();
  pacote.classList.add('vai');

  function quadro(agora) {
    if (minha !== viagem) return;               // outro clique cancelou esta viagem
    const parte = Math.min(1, Math.max(0, (agora - inicio) / 750));
    let andou = parte * total, i = 0;
    if (andou > tamanhos[0]) { andou -= tamanhos[0]; i = 1; }
    const ponto = trechos[i].getPointAtLength(andou);
    pacote.setAttribute('transform', `translate(${ponto.x} ${ponto.y})`);
    if (parte < 1) requestAnimationFrame(quadro);
    else { pacote.classList.remove('vai'); aoChegar(); }
  }
  requestAnimationFrame(quadro);
}

document.querySelectorAll('.no').forEach(no => {
  no.addEventListener('click', evento => {
    if (semMovimento || evento.ctrlKey || evento.metaKey) return;   // o link comum resolve
    evento.preventDefault();
    const destino = no.dataset.destino;
    document.querySelectorAll('.no').forEach(n => n.classList.toggle('ativo', n === no));
    rota.textContent = `você → raiz → ${destino}`;
    viajar(destino, () => {
      history.pushState(null, '', '#' + destino);
      const secao = document.getElementById(destino);
      secao.scrollIntoView();
      secao.focus({ preventScroll: true });
    });
  });
});

// 2. O caminho: o navegador mede cada etapa da visita. Nada é enviado para lugar nenhum.
function mostrarCaminho() {
  const m = performance.getEntriesByType('navigation')[0];
  if (!m || !m.responseEnd) return;
  const etapas = {
    dns: m.domainLookupEnd - m.domainLookupStart,
    conexao: m.connectEnd - m.connectStart,
    resposta: m.responseStart - m.requestStart,
    download: m.responseEnd - m.responseStart
  };
  const maior = Math.max(...Object.values(etapas), 1);
  for (const [nome, ms] of Object.entries(etapas)) {
    const linha = document.querySelector(`[data-etapa="${nome}"]`);
    linha.querySelector('b').textContent = ms < 1 ? 'menos de 1 ms' : Math.round(ms) + ' ms';
    linha.querySelector('i').style.width = (ms / maior * 100) + '%';
  }
  const guardado = etapas.dns < 1 && etapas.conexao < 1;
  document.getElementById('resumo').textContent = guardado
    ? '# seu navegador já conhecia o caminho, então pulou as primeiras etapas'
    : `# ${Math.round(m.responseEnd - m.startTime)} ms do seu toque até a página chegar inteira`;
}
if (document.readyState === 'complete') mostrarCaminho();
else addEventListener('load', mostrarCaminho);
