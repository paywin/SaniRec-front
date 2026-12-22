import { Platform } from 'react-native';

const endereco = Platform.OS === 'web'
  ? window.location.origin + '/api'
  : process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000');

export async function listarConsultas() {
  const resposta = await fetch(`${endereco}/consultas`);
  if (!resposta.ok) throw new Error('Falha ao buscar o histórico.');
  return resposta.json();
}

export async function registrarConsulta(bairro, coordenadas) {
  const resposta = await fetch(`${endereco}/consultas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      codigoBairro: bairro.codigo,
      nomeBairro: bairro.nome,
      municipio: bairro.municipio,
      posicao: bairro.posicao,
      agua: bairro.agua,
      esgoto: bairro.esgoto,
      lixo: bairro.lixo,
      indice: bairro.indice,
      latitude: coordenadas?.latitude ?? null,
      longitude: coordenadas?.longitude ?? null,
      modo: coordenadas ? 'localizacao' : 'manual',
    }),
  });
  if (!resposta.ok) throw new Error('Falha ao registrar a consulta.');
  return resposta.json();
}
