// dados.js — base do IPTU 2027 por cidade.
//
// REGRA DE HONESTIDADE: só entra como "confirmado" o desconto/prazo
// coletado na análise de mercado de 12/12/2026 (dados publicados até
// 11/12/2026), com fonte e data registrados. Cidade sem confirmação
// nessa base fica "a verificar": fora da vitrine de confirmados, sem
// data nem desconto inventados — o simulador usa parâmetros editáveis
// rotulados como exemplo. Número de parcelas não consta da fonte para
// nenhuma cidade: é sempre campo editável, nunca apresentado como regra
// oficial da prefeitura.

export const DATA_CONFERENCIA = '12/12/2026';
export const FONTE_BASE = 'Análise de mercado de 12/12/2026 (sinais publicados até 11/12/2026): descontos à vista do IPTU 2027 por cidade e alerta das prefeituras sobre boleto falso por WhatsApp.';

export const CIDADES_CONFIRMADAS = [
  {
    id: 'campo-grande-ms', nome: 'Campo Grande', uf: 'MS', confirmado: true,
    descontoVista: 20, dataCotaUnica: '2027-01-11', descontoSobre: 'imposto',
    condicao: 'Desconto de 20% na cota única até 11/01/2027, para imóvel sem débito em dívida ativa.',
    notas: [
      'Imóvel com débito em dívida ativa não entra no desconto — confira a situação antes de contar com os 20%.',
      'A fonte não detalha se taxas entram na base do desconto: informe as taxas do carnê no simulador e confira a composição no carnê oficial.',
    ],
    recebedorEsperado: 'Prefeitura Municipal de Campo Grande / Secretaria Municipal de Finanças — nunca pessoa física ou empresa.',
    canalOficial: 'Site oficial da Prefeitura de Campo Grande (domínio .gov.br do município) — digite o endereço, não clique em link de mensagem.',
    fonte: FONTE_BASE,
  },
  {
    id: 'florianopolis-sc', nome: 'Florianópolis', uf: 'SC', confirmado: true,
    descontoVista: 20, dataCotaUnica: '2027-01-05', descontoSobre: 'imposto',
    condicao: 'Desconto de 20% na cota única até 05/01/2027.',
    notas: [
      'É um dos prazos mais cedo do lote: quem deixa para depois do Ano-Novo tem poucos dias úteis.',
      'A fonte não detalha se taxas entram na base do desconto: informe as taxas do carnê no simulador e confira a composição no carnê oficial.',
    ],
    recebedorEsperado: 'Prefeitura Municipal de Florianópolis / Secretaria Municipal da Fazenda — nunca pessoa física ou empresa.',
    canalOficial: 'Site oficial da Prefeitura de Florianópolis (domínio .gov.br do município) — digite o endereço, não clique em link de mensagem.',
    fonte: FONTE_BASE,
  },
  {
    id: 'natal-rn', nome: 'Natal', uf: 'RN', confirmado: true,
    descontoVista: 16, dataCotaUnica: '2027-01-08', descontoSobre: 'imposto',
    condicao: 'Desconto de 16% na cota única até 08/01/2027, só sobre o imposto: a taxa de lixo é cobrada integral.',
    notas: [
      'Desconto efetivo menor que 16%: a taxa de lixo sem desconto dilui o percentual sobre o total do carnê. O simulador mostra o efetivo.',
      'Separe no carnê o valor do imposto e o da taxa de lixo antes de simular — é essa separação que muda a conta.',
    ],
    recebedorEsperado: 'Prefeitura Municipal de Natal / Secretaria Municipal de Tributação — nunca pessoa física ou empresa.',
    canalOficial: 'Site oficial da Prefeitura de Natal (domínio .gov.br do município) — digite o endereço, não clique em link de mensagem.',
    fonte: FONTE_BASE,
  },
  {
    id: 'pelotas-rs', nome: 'Pelotas', uf: 'RS', confirmado: true,
    descontoVista: 10, dataCotaUnica: '2026-12-21', descontoSobre: 'imposto',
    condicao: 'Desconto de 10% na cota única até 21/12/2026 — ainda em dezembro de 2026.',
    notas: [
      'Prazo mais cedo do lote: vence antes do Natal de 2026. Quem espera o carnê de janeiro já perdeu o desconto.',
      'A fonte não detalha se taxas entram na base do desconto: informe as taxas do carnê no simulador e confira a composição no carnê oficial.',
    ],
    recebedorEsperado: 'Prefeitura Municipal de Pelotas / Secretaria Municipal da Fazenda — nunca pessoa física ou empresa.',
    canalOficial: 'Site oficial da Prefeitura de Pelotas (domínio .gov.br do município) — digite o endereço, não clique em link de mensagem.',
    fonte: FONTE_BASE,
  },
];

export const CIDADES_A_VERIFICAR = [
  { id: 'sao-paulo-sp', nome: 'São Paulo', uf: 'SP' },
  { id: 'rio-de-janeiro-rj', nome: 'Rio de Janeiro', uf: 'RJ' },
  { id: 'belo-horizonte-mg', nome: 'Belo Horizonte', uf: 'MG' },
  { id: 'curitiba-pr', nome: 'Curitiba', uf: 'PR' },
  { id: 'porto-alegre-rs', nome: 'Porto Alegre', uf: 'RS' },
  { id: 'salvador-ba', nome: 'Salvador', uf: 'BA' },
  { id: 'fortaleza-ce', nome: 'Fortaleza', uf: 'CE' },
  { id: 'goiania-go', nome: 'Goiânia', uf: 'GO' },
  { id: 'outra', nome: 'Outra cidade', uf: '' },
];

export function buscarCidade(id) {
  const codigo = String(id ?? '').trim().toLowerCase();
  const confirmada = CIDADES_CONFIRMADAS.find((c) => c.id === codigo);
  if (confirmada) return confirmada;
  const aVerificar = CIDADES_A_VERIFICAR.find((c) => c.id === codigo);
  if (aVerificar) return { ...aVerificar, confirmado: false };
  return null;
}

export function dataCotaUnica(cidade) {
  if (!cidade || !cidade.confirmado) return null;
  return cidade.dataCotaUnica ?? null;
}

export function diasAtePrazo(cidade, hojeIso) {
  const alvo = dataCotaUnica(cidade);
  if (!alvo || typeof hojeIso !== 'string') return null;
  const m = hojeIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const hoje = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const [a, b, c] = alvo.split('-').map(Number);
  const prazo = Date.UTC(a, b - 1, c);
  if (Number.isNaN(hoje) || Number.isNaN(prazo)) return null;
  return Math.round((prazo - hoje) / 86_400_000);
}

export function rotuloPrazo(dias) {
  if (dias === null || dias === undefined) return 'prazo a verificar';
  if (dias < 0) return `prazo vencido há ${Math.abs(dias)} dia(s)`;
  if (dias === 0) return 'vence hoje';
  if (dias === 1) return 'vence amanhã';
  return `faltam ${dias} dias`;
}
