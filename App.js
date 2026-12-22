import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Inicio from './telas/Inicio';
import Detalhes from './telas/Detalhes';
import Localizacao from './telas/Localizacao';
import Historico from './telas/Historico';

const Pilha = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Pilha.Navigator screenOptions={{
          headerStyle: { backgroundColor: '#176b63' },
          headerTintColor: '#fff',
        }}>
          <Pilha.Screen name="SaniRec" component={Inicio} />
          <Pilha.Screen name="Detalhes" component={Detalhes} />
          <Pilha.Screen name="Localização" component={Localizacao} />
          <Pilha.Screen name="Histórico" component={Historico} />
        </Pilha.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
