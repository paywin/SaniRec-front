# SaniRec

Aplicativo simples para consultar o ranking de saneamento dos bairros do Recife e da Região Metropolitana. Feito com React Native, Expo e React Navigation.

## O que o aplicativo faz

- Mostra os bairros de cada município em ordem de índice.
- Abre os detalhes de água, esgoto e lixo de um bairro.
- Consulta a API do IBGE para mostrar os valores do município nos detalhes.
- Com permissão, acompanha a localização enquanto a tela está aberta e procura o bairro nos limites do IBGE.
- Permite escolher um bairro manualmente e registrar a consulta no backend.
- Mostra o histórico salvo no backend.

## Como executar

Use Node.js 22.13 ou superior e o aplicativo Expo Go no celular.

1. Instale as dependências com `npm install`.
2. Inicie o [backend](https://github.com/paywin/SaniRec-Back) seguindo o README dele.
3. Copie `.env.example` para `.env` e troque o endereço pelo IP do computador na rede local, mantendo a porta do backend.
4. Rode `npm start` e leia o QR code no Expo Go. O celular e o computador precisam estar na mesma rede.

No emulador Android, sem arquivo `.env`, o endereço padrão é `http://10.0.2.2:3000`. No simulador iOS, o padrão é `http://localhost:3000`.

Para abrir a prévia web local, inicie o backend e rode `npm run web`. Abra `http://localhost:8091`. Se o backend usar outra porta, informe-a em `API_PORTA`.

## Estrutura

- `telas/` contém as telas de ranking, detalhes, localização e histórico.
- `componentes/` contém botões, cartões e seleção de município.
- `servicos/` contém as consultas ao IBGE, ao backend e a busca por bairro.
- `dados/bairros.json` contém os dados e limites dos bairros usados no ranking.
- `scripts/gerar_dados.py` gera o arquivo de dados a partir das fontes oficiais.

## Dados e cálculo

A API de [Agregados do IBGE](https://servicodados.ibge.gov.br/api/docs/agregados?versao=3) oferece as tabelas [6803](https://sidra.ibge.gov.br/tabela/6803), [6805](https://sidra.ibge.gov.br/tabela/6805) e [6892](https://sidra.ibge.gov.br/tabela/6892) por município. Para os bairros, o aplicativo usa os arquivos de [Agregados por bairro do Censo 2022](https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Bairro_csv/). Os limites vêm da [malha de Pernambuco](https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/malha_com_atributos/bairros/gpkg/UF/PE/PE_bairros_CD2022.gpkg).

Os percentuais usam os domicílios particulares permanentes ocupados como base. Água considera a rede geral como fonte principal. Esgoto soma rede geral ou pluvial e fossa séptica ou filtro ligado à rede. Lixo soma coleta no domicílio e depósito em caçamba do serviço de limpeza.

O índice do aplicativo é a média simples desses três percentuais. Ele serve para comparação didática e não é um índice oficial do IBGE. A posição é calculada dentro de cada município. Empates no índice exibido são ordenados pelo nome. As faixas visuais do aplicativo são bom a partir de 80%, regular a partir de 60% e baixo abaixo de 60%.

A base incluída reúne 311 bairros de 12 municípios com dados e limites disponíveis. Moreno e Ilha de Itamaracá fazem parte da região considerada, mas não aparecem na base usada. Bairros sem dados numéricos ou sem limite correspondente também ficam fora do ranking. A identificação por coordenadas pode variar perto dos limites e depende da precisão do dispositivo.

Para gerar novamente a base, execute `python scripts/gerar_dados.py` na pasta do projeto. O script usa apenas a biblioteca padrão do Python e baixa arquivos do IBGE. As versões dos arquivos estão indicadas no script.

## Localização e privacidade

A permissão solicitada é de uso em primeiro plano. A localização é comparada aos limites no próprio aplicativo. As coordenadas só são enviadas ao backend quando a pessoa toca em **Registrar consulta**. A escolha manual é salva sem coordenadas. Use o backend apenas para demonstração local e evite publicar o banco com registros reais.
