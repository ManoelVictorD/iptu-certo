// golpe.js — analisador local de mensagem suspeita de IPTU.
// Prefeituras alertaram em dezembro de 2026 para boleto falso de IPTU
// por WhatsApp — inclusive aparecendo no DDA do banco (aparecer no DDA
// não prova que é da prefeitura: qualquer emissor pode registrar um
// boleto). Análise 100% no aparelho.

const SINAIS = [
  {
    id: 'link', rotulo: 'Contém link', peso: 35,
    padrao: /(https?:\/\/|www\.)[^\s]+/i,
    detalhe: 'Carnê oficial não chega por link de mensagem. Digite você mesmo o endereço da prefeitura no navegador.',
  },
  {
    id: 'encurtador', rotulo: 'Link encurtado ou domínio estranho', peso: 30,
    padrao: /(bit\.ly|tinyurl|encurtador|t\.co\/|goo\.gl|rb\.gy|shorturl)/i,
    detalhe: 'Encurtador esconde o destino. Prefeitura usa domínio .gov.br, sem encurtar.',
  },
  {
    id: 'whatsapp-boleto', rotulo: 'Boleto enviado por mensagem', peso: 30,
    padrao: /(boleto|carn[êe]|guia)\s+(anex|em anexo|segue|por aqui|neste chat)|segue\s+(o\s+)?(boleto|carn[êe])/i,
    detalhe: 'Boleto de IPTU que chega pronto por WhatsApp, SMS ou e-mail é o golpe alertado pelas prefeituras. Emita a guia no site oficial.',
  },
  {
    id: 'urgencia', rotulo: 'Pressão de urgência', peso: 20,
    padrao: /(última chance|ultima chance|vence hoje|expira|urgente|imediat|bloqueio|protesto|negativ)/i,
    detalhe: 'Pressa é a ferramenta do golpe: sem tempo de conferir o recebedor, a vítima paga.',
  },
  {
    id: 'desconto-absurdo', rotulo: 'Desconto bom demais', peso: 30,
    padrao: /(\b[3-9]\d\s?%|\b\d{3}\s?%)\s*(de\s*)?(desconto|off)/i,
    detalhe: 'O maior desconto confirmado na base de 12/12/2026 é 20% (Campo Grande e Florianópolis). Promessa acima disso não é da prefeitura.',
  },
  {
    id: 'pix-chave', rotulo: 'Pede Pix para chave avulsa', peso: 25,
    padrao: /(chave pix|pix copia|qr ?code|copia e cola)/i,
    detalhe: 'Pix do IPTU só é gerado dentro do site oficial, com recebedor sendo a prefeitura / secretaria de finanças do município.',
  },
  {
    id: 'dados-pessoais', rotulo: 'Pede dados ou senha', peso: 30,
    padrao: /(senha|token|código de verificação|codigo de verificacao|confirme seus dados|atualize seu cadastro)/i,
    detalhe: 'Nenhuma prefeitura pede senha ou código por mensagem.',
  },
];

export function analisarMensagem(texto) {
  const limpo = typeof texto === 'string' ? texto.slice(0, 5000) : '';
  if (!limpo.trim()) {
    return { risco: 0, nivel: 'vazio', sinais: [], veredito: 'Cole o texto da mensagem para analisar.' };
  }
  const sinais = SINAIS.filter((s) => s.padrao.test(limpo))
    .map(({ id, rotulo, detalhe, peso }) => ({ id, rotulo, detalhe, peso }));
  const risco = Math.min(100, sinais.reduce((soma, s) => soma + s.peso, 0));
  let nivel;
  let veredito;
  if (risco >= 50) {
    nivel = 'nao-pague';
    veredito = 'Não pague. Os sinais batem com o golpe do boleto falso de IPTU por WhatsApp. Apague a mensagem e emita a guia só no site oficial da prefeitura, digitando o endereço.';
  } else if (risco >= 20) {
    nivel = 'suspeito';
    veredito = 'Suspeito. Não clique em nada desta mensagem: abra o site oficial da prefeitura digitando o endereço e confira o débito pela inscrição do imóvel.';
  } else {
    nivel = 'sem-sinal';
    veredito = 'Nenhum sinal clássico encontrado neste texto — mas isso não prova que é oficial. Guia e Pix do IPTU só nascem no site da prefeitura; confira o recebedor no app do banco antes de confirmar.';
  }
  return { risco, nivel, sinais, veredito };
}

export const CHECKLIST_GUIA_OFICIAL = [
  'Digite o endereço da prefeitura no navegador (domínio .gov.br do município) — nunca clique em link de WhatsApp, SMS, anúncio ou resultado patrocinado.',
  'Emita a guia dentro do site oficial, com a inscrição imobiliária do carnê; boleto que chega pronto por mensagem é sinal de golpe.',
  'Antes de confirmar, confira o RECEBEDOR no app do banco: tem que ser a prefeitura municipal / secretaria de finanças. Nome de pessoa física ou empresa = pare, não pague.',
  'Aparecer no DDA não prova nada: qualquer emissor pode registrar boleto. O que vale é o recebedor e a emissão no canal oficial.',
  'Confira valor, exercício (2027), inscrição do imóvel, endereço e vencimento — divergência é sinal para parar e falar com a prefeitura.',
  'Desconto acima de 20% não consta da base conferida em 12/12/2026 — promessa maior é golpe até prova em contrário no canal oficial.',
  'Guarde o comprovante e confira a baixa no canal oficial dias depois.',
  'Se já pagou um boleto falso: avise o banco imediatamente, registre boletim de ocorrência e guarde a mensagem original.',
];
