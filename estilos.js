import { StyleSheet } from 'react-native';

export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f5f7f6' },
  conteudo: { padding: 16 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#173d38', marginBottom: 6 },
  subtitulo: { fontSize: 16, fontWeight: 'bold', color: '#173d38', marginTop: 14, marginBottom: 8 },
  texto: { fontSize: 15, color: '#344b47', marginBottom: 6 },
  menor: { fontSize: 13, color: '#536660', marginBottom: 8 },
  cartao: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d5dfdb', borderRadius: 8, padding: 14, marginBottom: 10 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botao: { backgroundColor: '#176b63', borderRadius: 6, padding: 12, alignItems: 'center', marginBottom: 8 },
  botaoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  cidades: { paddingVertical: 8, gap: 8 },
  cidade: { borderWidth: 1, borderColor: '#9ab6ae', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 },
  cidadeAtiva: { backgroundColor: '#176b63', borderColor: '#176b63' },
  entrada: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#b9cbc5', borderRadius: 6, padding: 10, marginBottom: 10 },
});
