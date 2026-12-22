import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { rankingDaCidade, rankingGeral } from '../servicos/bairros';
import Cidades from '../componentes/Cidades';
import CartaoBairro from '../componentes/CartaoBairro';
import Botao from '../componentes/Botao';
import { estilos } from '../estilos';

export default function Inicio({ navigation }) {
  const [cidade, setCidade] = useState('Todos');
  const ranking = cidade === 'Todos' ? rankingGeral() : rankingDaCidade(cidade);

  return (
    <View style={estilos.tela}>
      <FlatList data={ranking} keyExtractor={item => item.codigo}
        contentContainerStyle={estilos.conteudo}
        ListHeaderComponent={
          <View>
            <Text style={estilos.titulo}>Ranking de saneamento</Text>
            <Text style={estilos.menor}>Censo 2022 · ranking geral da região</Text>
            <Botao titulo="Meu bairro atual" aoPressionar={() => navigation.navigate('Localização')} />
            <Botao titulo="Histórico de consultas" aoPressionar={() => navigation.navigate('Histórico')} />
            <Cidades cidade={cidade} aoEscolher={setCidade} incluirTodos />
            <Text style={estilos.subtitulo}>
              {cidade === 'Todos' ? 'Todos os bairros' : cidade + ' · posição geral'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CartaoBairro bairro={item}
            aoAbrir={() => navigation.navigate('Detalhes', { codigo: item.codigo })} />
        )} />
    </View>
  );
}
