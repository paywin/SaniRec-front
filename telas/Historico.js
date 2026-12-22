import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { enderecoBackend, listarConsultas, mensagemBackend } from '../servicos/api';
import { obterBairro } from '../servicos/bairros';
import Botao from '../componentes/Botao';
import { estilos } from '../estilos';

export default function Historico() {
  const [consultas, setConsultas] = useState([]);
  const [mensagem, setMensagem] = useState('');

  const carregar = useCallback(async () => {
    setMensagem('Carregando...');
    try {
      setConsultas(await listarConsultas());
      setMensagem('');
    } catch (erro) {
      setConsultas([]);
      setMensagem(mensagemBackend(erro));
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  return (
    <View style={estilos.tela}>
      <FlatList data={consultas} keyExtractor={item => String(item.id)}
        contentContainerStyle={estilos.conteudo}
        ListHeaderComponent={
          <View>
            <Text style={estilos.titulo}>Histórico</Text>
            <Text style={estilos.menor}>Consultas salvas neste servidor.</Text>
            <Text style={estilos.menor}>Servidor · {enderecoBackend}</Text>
            <Botao titulo="Atualizar" aoPressionar={carregar} />
            {!!mensagem && <Text style={estilos.texto}>{mensagem}</Text>}
            {!mensagem && consultas.length === 0 && <Text style={estilos.texto}>Nenhuma consulta registrada.</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <View style={estilos.cartao}>
            <Text style={estilos.subtitulo}>{item.nomeBairro}</Text>
            <Text style={estilos.texto}>
              {item.municipio}
              {obterBairro(item.codigoBairro) ? ` · ${obterBairro(item.codigoBairro).posicao}º geral` : ''}
            </Text>
            <Text style={estilos.texto}>Índice: {item.indice.toFixed(2)}%</Text>
            <Text style={estilos.menor}>{new Date(item.criadoEm).toLocaleString('pt-BR')} · {item.modo}</Text>
          </View>
        )} />
    </View>
  );
}
