import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { cidades } from '../servicos/bairros';
import { estilos } from '../estilos';

export default function Cidades({ cidade, aoEscolher, incluirTodos = false }) {
  const opcoes = incluirTodos ? ['Todos', ...cidades] : cidades;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }} contentContainerStyle={estilos.cidades}>
      {opcoes.map(item => (
        <Pressable key={item} onPress={() => aoEscolher(item)}
          style={[estilos.cidade, item === cidade && estilos.cidadeAtiva]}>
          <Text style={{ color: item === cidade ? '#fff' : '#173d38' }}>{item}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
