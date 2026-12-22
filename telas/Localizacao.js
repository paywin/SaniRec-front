import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as LocalizacaoDispositivo from 'expo-location';
import { identificarBairro, rankingDaCidade } from '../servicos/bairros';
import { mensagemBackend, registrarConsulta } from '../servicos/api';
import Cidades from '../componentes/Cidades';
import Botao from '../componentes/Botao';
import { estilos } from '../estilos';

export default function Localizacao({ navigation }) {
  const [coordenadas, setCoordenadas] = useState(null);
  const [atual, setAtual] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [manual, setManual] = useState(false);
  const [cidade, setCidade] = useState('Recife');
  const [busca, setBusca] = useState('');
  const [escolhido, setEscolhido] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState('');
  const assinatura = useRef(null);
  const tentativa = useRef(0);

  function parar() {
    tentativa.current += 1;
    assinatura.current?.remove();
    assinatura.current = null;
    setBuscando(false);
  }

  useFocusEffect(useCallback(() => () => {
    tentativa.current += 1;
    assinatura.current?.remove();
    assinatura.current = null;
  }, []));

  async function iniciar() {
    parar();
    setErroSalvar('');
    const numero = tentativa.current;
    setManual(false);
    setAtual(null);
    setCoordenadas(null);
    setMensagem('');
    setBuscando(true);
    try {
      const permissao = await LocalizacaoDispositivo.requestForegroundPermissionsAsync();
      if (numero !== tentativa.current) return;
      if (permissao.status !== 'granted') {
        setMensagem('Permissão negada. Você pode escolher um bairro manualmente.');
        parar();
        return;
      }
      const nova = await LocalizacaoDispositivo.watchPositionAsync(
        { accuracy: LocalizacaoDispositivo.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 20 },
        posicao => {
          if (numero !== tentativa.current) return;
          const { latitude, longitude } = posicao.coords;
          setCoordenadas({ latitude, longitude });
          setAtual(identificarBairro(latitude, longitude));
          setMensagem('Localização recebida.');
        }
      );
      if (numero !== tentativa.current) nova.remove();
      else assinatura.current = nova;
    } catch {
      if (numero === tentativa.current) {
        setMensagem('Não foi possível obter a localização.');
        parar();
      }
    }
  }

  function abrirManual() {
    parar();
    setErroSalvar('');
    setManual(true);
    setEscolhido(null);
    setBusca('');
    setMensagem('');
  }

  async function salvar() {
    const bairro = manual ? escolhido : atual;
    if (!bairro) return;
    setSalvando(true);
    setErroSalvar('');
    try {
      await registrarConsulta(bairro, manual ? null : coordenadas);
      navigation.navigate('Histórico');
    } catch (erro) {
      setErroSalvar(mensagemBackend(erro));
    } finally {
      setSalvando(false);
    }
  }

  const bairro = manual ? escolhido : atual;
  const encontrados = manual && !escolhido
    ? rankingDaCidade(cidade).filter(item => item.nome.toLowerCase().includes(busca.toLowerCase()))
    : [];

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>Meu bairro</Text>
      <Text style={estilos.texto}>Use a localização para encontrar o bairro onde você está ou escolha um bairro manualmente.</Text>
      <Botao titulo={buscando ? 'Parar localização' : 'Usar minha localização'}
        aoPressionar={buscando ? parar : iniciar} />
      <Botao titulo="Escolher manualmente" aoPressionar={abrirManual} />
      {!!mensagem && <Text style={estilos.menor}>{mensagem}</Text>}
      {!manual && coordenadas && !atual &&
        <Text style={estilos.texto}>Nenhum bairro com dados foi encontrado neste ponto.</Text>}
      {manual && !escolhido && (
        <View>
          <Text style={estilos.subtitulo}>Município</Text>
          <Cidades cidade={cidade} aoEscolher={setCidade} />
          <TextInput style={estilos.entrada} placeholder="Buscar bairro" value={busca} onChangeText={setBusca} />
          {encontrados.map(item => (
            <Pressable key={item.codigo} style={estilos.cartao} onPress={() => setEscolhido(item)}>
              <Text style={estilos.texto}>{item.nome}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {bairro && (
        <View style={estilos.cartao}>
          <Text style={estilos.subtitulo}>{manual ? 'Bairro escolhido' : 'Bairro atual'}</Text>
          <Text style={estilos.texto}>{bairro.nome} · {bairro.municipio}</Text>
          <Text style={estilos.texto}>{bairro.posicao}º no ranking geral · {bairro.indice.toFixed(2)}%</Text>
          <Text style={estilos.menor}>
            {manual ? 'Será salvo sem coordenadas.' : 'Ao registrar, suas coordenadas serão enviadas ao backend.'}
          </Text>
          <Botao titulo={salvando ? 'Salvando...' : 'Registrar consulta'} aoPressionar={salvar} desativado={salvando} />
          {!!erroSalvar && <Text style={estilos.texto}>{erroSalvar}</Text>}
          {manual && <Botao titulo="Trocar bairro" aoPressionar={() => setEscolhido(null)} />}
        </View>
      )}
    </ScrollView>
  );
}
