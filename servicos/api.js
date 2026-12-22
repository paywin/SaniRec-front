import { Platform } from 'react-native';
import Constants from 'expo-constants';

// No Expo Go em rede local, o host do Expo costuma ser o IP do computador.
const host = Constants.expoConfig?.hostUri?.match(/^(?:[a-z]+:\/\/)?([^/:]+)/i)?.[1];
const hostLocal = host && /^\d+\.\d+\.\d+\.\d+$/.test(host) &&
  host !== '127.0.0.1' && host !== '0.0.0.0' ? host : null;
const enderecoConfigurado = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export const enderecoBackend = Platform.OS === 'web'
  ? window.location.origin + '/api'
  : enderecoConfigurado || (hostLocal ? `http://${hostLocal}:3000`
    : Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000');

async function chamarBackend(caminho, opcoes = {}) {
  const controle = new AbortController();
  const tempo = setTimeout(() => controle.abort(), 10000);
  try {
    const resposta = await fetch(`${enderecoBackend}${caminho}`, {
      ...opcoes, signal: controle.signal,
    });
    if (!resposta.ok) throw new Error(`Servidor respondeu HTTP ${resposta.status}.`);
    return await resposta.json();
  } finally {
    clearTimeout(tempo);
  }
}

export function mensagemBackend(erro) {
  if (Platform.OS === 'web' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname) &&
    window.location.port !== '8091') {
    return 'Para usar o histórico no navegador, rode npm run web e abra http://localhost:8091.';
  }
  if (erro?.message?.startsWith('Servidor respondeu HTTP')) return erro.message;
  return `Não foi possível acessar ${enderecoBackend}. Confira se o backend está em execução e o endereço está correto.`;
}

export function listarConsultas() {
  return chamarBackend('/consultas');
}

export function registrarConsulta(bairro, coordenadas) {
  return chamarBackend('/consultas', {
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
}
