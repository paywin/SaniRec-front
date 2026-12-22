const base = 'https://servicodados.ibge.gov.br/api/v3/agregados';

const consultas = [
  { nome: 'agua', tabela: 6803, classificacao: '1821[72144]' },
  { nome: 'esgoto', tabela: 6805, classificacao: '11558[46290]' },
  { nome: 'lixo', tabela: 6892, classificacao: '67[2520]' },
];

// A API oferece esses valores por município. O bairro vem do arquivo do Censo.
export async function buscarMunicipio(codigo) {
  const resultados = await Promise.all(consultas.map(async consulta => {
    const url = `${base}/${consulta.tabela}/periodos/2022/variaveis/1000381?localidades=N6[${codigo}]&classificacao=${consulta.classificacao}`;
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error('Não foi possível consultar o IBGE.');
    const dados = await resposta.json();
    const valor = Number(dados[0]?.resultados[0]?.series[0]?.serie['2022']);
    if (!Number.isFinite(valor)) throw new Error('Dado municipal indisponível.');
    return [consulta.nome, valor];
  }));
  return Object.fromEntries(resultados);
}
