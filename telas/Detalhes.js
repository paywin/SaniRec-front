import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { obterBairro, nivel } from '../servicos/bairros';
import { buscarMunicipio } from '../servicos/ibge';
import { estilos } from '../estilos';

export default function Detalhes({ route }) {
  const bairro = obterBairro(route.params.codigo);
  const [municipio, setMunicipio] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    buscarMunicipio(bairro.codigoMunicipio)
      .then(dados => { if (ativo) setMunicipio(dados); })
      .catch(() => { if (ativo) setErro('Não foi possível consultar a média municipal no IBGE.'); });
    return () => { ativo = false; };
  }, [bairro.codigoMunicipio]);

  const itens = [
    ['Água da rede geral como fonte principal', 'agua'],
    ['Esgoto por rede geral/pluvial ou fossa ligada à rede', 'esgoto'],
    ['Lixo coletado por serviço de limpeza', 'lixo'],
  ];

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>{bairro.nome}</Text>
      <Text style={estilos.texto}>{bairro.municipio} · {bairro.posicao}º no ranking geral</Text>
      <Text style={{ color: nivel(bairro.indice).cor, fontSize: 19, fontWeight: 'bold' }}>
        Índice: {bairro.indice.toFixed(2)}%
      </Text>
      <Text style={estilos.subtitulo}>Indicadores do bairro</Text>
      {itens.map(([titulo, chave]) => (
        <View key={chave} style={estilos.cartao}>
          <Text style={estilos.texto}>{titulo}</Text>
          <Text style={estilos.subtitulo}>{bairro[chave].toFixed(2)}%</Text>
          {municipio && <Text style={estilos.menor}>Município no IBGE: {municipio[chave].toFixed(2)}%</Text>}
        </View>
      ))}
      {!municipio && <Text style={estilos.menor}>{erro || 'Consultando a API do IBGE...'}</Text>}
      <Text style={estilos.menor}>O índice do app é a média dos três percentuais. Dados do Censo 2022.</Text>
    </ScrollView>
  );
}
