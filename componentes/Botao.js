import React from 'react';
import { Pressable, Text } from 'react-native';
import { estilos } from '../estilos';

export default function Botao({ titulo, aoPressionar, desativado = false }) {
  return (
    <Pressable accessibilityRole="button" disabled={desativado} onPress={aoPressionar}
      style={[estilos.botao, desativado && { opacity: 0.5 }]}>
      <Text style={estilos.botaoTexto}>{titulo}</Text>
    </Pressable>
  );
}
