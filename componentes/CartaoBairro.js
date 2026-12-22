import React from 'react';
import { Pressable, Text } from 'react-native';
import { nivel } from '../servicos/bairros';
import { estilos } from '../estilos';

export default function CartaoBairro({ bairro, aoAbrir }) {
  const qualidade = nivel(bairro.indice);
  return (
    <Pressable style={estilos.cartao} onPress={aoAbrir}>
      <Text style={estilos.menor}>{bairro.posicao}º lugar · {bairro.municipio}</Text>
      <Text style={[estilos.subtitulo, { marginTop: 0 }]}>{bairro.nome}</Text>
      <Text style={{ color: qualidade.cor, fontWeight: 'bold' }}>
        {bairro.indice.toFixed(2)}% · {qualidade.texto}
      </Text>
    </Pressable>
  );
}
