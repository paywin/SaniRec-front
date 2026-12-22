import csv
import json
import sqlite3
import struct
import tempfile
import urllib.request
import zipfile
from pathlib import Path

temporario = tempfile.TemporaryDirectory()
base = Path(temporario.name)
destino = Path(__file__).resolve().parents[1] / "dados"
destino.mkdir(parents=True, exist_ok=True)

ftp = "https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios"
arquivos = {
    "domicilios": f"{ftp}/Agregados_por_Bairro_csv/Agregados_por_bairros_caracteristicas_domicilio1_BR_20261021.zip",
    "domicilios2": f"{ftp}/Agregados_por_Bairro_csv/Agregados_por_bairros_caracteristicas_domicilio2_BR_20250417.zip",
}
for pasta, endereco in arquivos.items():
    arquivo = base / f"{pasta}.zip"
    urllib.request.urlretrieve(endereco, arquivo)
    with zipfile.ZipFile(arquivo) as zipado:
        zipado.extractall(base / pasta)
urllib.request.urlretrieve(
    f"{ftp}/malha_com_atributos/bairros/gpkg/UF/PE/PE_bairros_CD2022.gpkg",
    base / "bairros.gpkg",
)
urllib.request.urlretrieve(
    "https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/municipios",
    base / "municipios.json",
)

# Municípios da Região Metropolitana do Recife, conforme a lista estadual.
nomes = {
    "Abreu e Lima", "Araçoiaba", "Cabo de Santo Agostinho", "Camaragibe",
    "Igarassu", "Ilha de Itamaracá", "Ipojuca", "Itapissuma",
    "Jaboatão dos Guararapes", "Moreno", "Olinda", "Paulista", "Recife",
    "São Lourenço da Mata",
}
municipios = json.loads((base / "municipios.json").read_text(encoding="utf-8-sig"))
municipios = {str(m["id"]): m["nome"] for m in municipios if m["nome"] in nomes}
assert len(municipios) == len(nomes), municipios

def geometria(blob):
    # O arquivo GeoPackage guarda a geometria em WKB após o cabeçalho.
    envelope = (blob[3] >> 1) & 7
    pos = 8 + [0, 32, 48, 48, 64][envelope]

    def ler():
        nonlocal pos
        ordem = "<" if blob[pos] else ">"
        pos += 1
        def numero(tipo):
            nonlocal pos
            valor = struct.unpack_from(ordem + tipo, blob, pos)[0]
            pos += struct.calcsize(ordem + tipo)
            return valor
        tipo = numero("I")
        if tipo == 3:
            aneis = []
            for _ in range(numero("I")):
                pontos = []
                for _ in range(numero("I")):
                    pontos.append([round(numero("d"), 5), round(numero("d"), 5)])
                aneis.append(pontos)
            return [aneis]
        if tipo == 6:
            poligonos = []
            for _ in range(numero("I")):
                poligonos.extend(ler())
            return poligonos
        raise ValueError(f"Geometria inesperada: {tipo}")
    return ler()

conexao = sqlite3.connect(base / "bairros.gpkg")
limites = {}
for codigo, municipio, blob in conexao.execute(
    'select CD_BAIRRO, CD_MUN, geom from "PE_bairros_CD2022"'
):
    if municipio in municipios and codigo and blob:
        limites[codigo] = geometria(blob)
conexao.close()

bairros = []
with next((base / "domicilios").glob("*.csv")).open(encoding="cp1252", newline="") as arquivo:
    totais = {r["CD_BAIRRO"]: int(r["V00001"]) for r in csv.DictReader(arquivo, delimiter=";")
              if r["CD_BAIRRO"][:7] in municipios and r["V00001"].isdigit()}
with next((base / "domicilios2").glob("*.csv")).open(encoding="cp1252", newline="") as arquivo:
    for linha in csv.DictReader(arquivo, delimiter=";"):
        codigo = linha["CD_BAIRRO"]
        if codigo[:7] not in municipios or codigo not in limites or codigo not in totais:
            continue
        try:
            total = totais[codigo]
            agua = int(linha["V00111"])
            esgoto = int(linha["V00309"]) + int(linha["V00310"])
            lixo = int(linha["V00397"]) + int(linha["V00398"])
        except ValueError:
            continue
        if total <= 0:
            continue
        assert all(0 <= valor <= total for valor in [agua, esgoto, lixo]), codigo
        bairros.append({
            "codigo": codigo, "nome": linha["NM_BAIRRO"],
            "municipio": municipios[codigo[:7]], "codigoMunicipio": codigo[:7],
            "agua": round(100 * agua / total, 2),
            "esgoto": round(100 * esgoto / total, 2),
            "lixo": round(100 * lixo / total, 2),
            "indice": round(100 * (agua + esgoto + lixo) / (3 * total), 2),
        })

for bairro in bairros:
    bairro["poligonos"] = limites[bairro["codigo"]]
with (destino / "bairros.json").open("w", encoding="utf-8") as arquivo:
    json.dump(bairros, arquivo, ensure_ascii=False, separators=(",", ":"))
print("Bairros com dados e limites:", len(bairros))
print("Municípios:", sorted({b["municipio"] for b in bairros}))
print("Recife:", sum(b["codigoMunicipio"] == "2611606" for b in bairros))
