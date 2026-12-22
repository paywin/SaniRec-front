import dados from '../dados/bairros.json';

export const cidades = [...new Set(dados.map(item => item.municipio))]
  .sort((a, b) => a.localeCompare(b, 'pt-BR'));

export function rankingDaCidade(cidade) {
  return dados.filter(item => item.municipio === cidade)
    .sort((a, b) => b.indice - a.indice || a.nome.localeCompare(b.nome, 'pt-BR'))
    .map((item, i) => ({ ...item, posicao: i + 1 }));
}

export function obterBairro(codigo) {
  const bairro = dados.find(item => item.codigo === codigo);
  return bairro ? rankingDaCidade(bairro.municipio).find(item => item.codigo === codigo) : null;
}

function dentroDoAnel(longitude, latitude, anel) {
  let dentro = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i];
    const [xj, yj] = anel[j];
    if ((yi > latitude) !== (yj > latitude) &&
      longitude < (xj - xi) * (latitude - yi) / (yj - yi) + xi) {
      dentro = !dentro;
    }
  }
  return dentro;
}

// O primeiro anel é o limite externo. Os demais representam buracos.
export function identificarBairro(latitude, longitude) {
  const bairro = dados.find(item => item.poligonos.some(aneis =>
    dentroDoAnel(longitude, latitude, aneis[0]) &&
    !aneis.slice(1).some(anel => dentroDoAnel(longitude, latitude, anel))
  ));
  return bairro
    ? rankingDaCidade(bairro.municipio).find(item => item.codigo === bairro.codigo)
    : null;
}

export function nivel(indice) {
  if (indice >= 80) return { texto: 'Bom', cor: '#18764e' };
  if (indice >= 60) return { texto: 'Regular', cor: '#946200' };
  return { texto: 'Baixo', cor: '#ad3737' };
}
