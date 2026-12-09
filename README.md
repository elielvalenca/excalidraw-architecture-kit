# Excalidraw Architecture Kit

Bibliotecas `.excalidrawlib` com padrão de design system para diagramas de arquitetura:
componentes, dados e mensageria, conectores e anotações, ícones oficiais da AWS e do
Google Cloud e logos open source monocromáticos.

> Projeto da comunidade, sem vínculo com o Excalidraw, a AWS, o Google ou os donos das
> marcas incluídas.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png">
  <img alt="Amostra das bibliotecas: componentes, dados e mensageria, conectores, AWS, Google Cloud e logos open source, desenhados pelo próprio Excalidraw" src="docs/preview.png">
</picture>

Os 137 itens, por biblioteca, estão na tabela abaixo. A imagem é gerada com `npm run readme-image`.

```
npm install
npm run build     # baixa os ícones oficiais (1ª vez) e gera dist/*.excalidrawlib
npm run preview   # build + galeria renderizada pelo próprio Excalidraw em http://127.0.0.1:8765/preview/
```

Para usar: no Excalidraw, painel **Biblioteca → ⋯ → Abrir** e escolha um arquivo de `dist/`
(ou arraste o arquivo para o canvas).

## Bibliotecas

| Arquivo | Itens | Fonte dos glifos |
|---|---|---|
| `01-components` | 20 | Lucide (ISC) |
| `02-data-messaging` | 22 | Lucide (ISC) + glifos próprios em `sources/glyphs` |
| `03-connectors-annotations` | 21 | setas (incl. polling e SSE), limites, passos, notas, legenda, status (`src/annotations.mjs`) |
| `10-aws` | 20 | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), pacote 2026-07-31, importados no build |
| `11-gcp` | 20 | [Google Cloud icons](https://cloud.google.com/icons): ícones de 2025 onde existem, o conjunto legado para o resto, importados no build |
| `20-oss-data` | 16 | Simple Icons (CC0), monocromático |
| `21-oss-platform` | 18 | Simple Icons (CC0), monocromático |

Comandos de revisão (cada um refaz `dist/` e usa o Chrome headless):

```
npm run shot -- --only=10-aws --dark --size=200   # print em preview/out/shot-dark.png
npm run gallery                                     # gera gallery/index.html (página estática)
```

Para adicionar itens, veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Padrões

- Tile 64×64, grade de 8 px, raio 12, glifo 32 px, traço 2, `roughness: 0` (Architect).
- Cores só da paleta nativa do Excalidraw: preenchimento no tom 0 e traço no tom 8 de cada cor.
  - azul: compute
  - violeta: mensageria/integração
  - verde: dados
  - laranja: borda/rede
  - vermelho: segurança
  - teal: observabilidade
  - cinza: atores/externos
- Rótulo em Nunito 16, 10 px abaixo do tile. Rótulos com mais de 104 px quebram em duas linhas.
- Logos de terceiros: AWS com cores oficiais (sem alterar), open source em `#1e1e1e` sobre tile branco.
- Ids, seeds e índices determinísticos: rodar o build de novo não gera diff se nada mudou.

## Como os logos viram elementos nativos

O formato `.excalidrawlib` não carrega imagens (não existe `files` em `ExportedLibraryData`).
Por isso cada SVG é convertido em elementos nativos:

1. Curvas são achatadas em segmentos (subdivisão adaptativa) e simplificadas com RDP.
2. O Excalidraw não desenha polígono com furo. Então cada contorno vira um polígono sólido
   (`line` fechado), empilhado de fora para dentro.
3. A cor de cada contorno é decidida pela regra de preenchimento do SVG (`nonzero`/`evenodd`):
   se a região logo dentro dele é preenchida, usa a cor do logo; se é furo, usa a cor do tile.
   Por isso todo logo fica sobre um tile.
4. O `<rect>` de fundo dos ícones da AWS vira o retângulo nativo do tile.

## Ícones de nuvem: importados no build, não versionados

O repositório **não guarda** os ícones da AWS nem do Google Cloud. Ele guarda:

- `sources/vendor.json`: de onde baixar (pacotes oficiais) e qual release;
- `sources/vendor.lock.json`: o sha256 de cada ícone usado.

`npm run build` chama `scripts/vendor.mjs`, que baixa os pacotes (cache em `.cache/`),
extrai só os ícones do catálogo para `sources/aws` e `sources/gcp` (ignorados pelo git) e
confere cada hash. Se um ícone mudar na origem, o build para; aceitar a mudança é um passo
explícito: `npm run vendor -- --update`. Ver CONTRIBUTING §2.

O `dist/` ainda contém os desenhos convertidos: é o produto. A importação evita
redistribuir os arquivos originais e deixa a origem rastreável.

## Licenças e marcas (ler antes de publicar)

- **Código e arte original deste repositório:** [MIT](LICENSE). A arte de terceiros no `dist/` segue as próprias regras, listadas em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Lucide:** licença ISC, e MIT para os ícones herdados do Feather (usamos `database`, `server`, `key`, `smartphone`, `rss`). Os avisos exigidos estão em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), que deve acompanhar qualquer distribuição do `dist/`.
- **Simple Icons:** os desenhos são CC0, mas as marcas continuam pertencendo aos donos.
  Ver o [disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md).
- **Google Cloud icons:** a página oficial oferece os ícones "para seus diagramas" e não fala em
  modificar. Mesmo critério da AWS: ícones fiéis, sobre um tile neutro.
- **AWS Architecture Icons:** a AWS permite usar os ícones "para criar diagramas de
  arquitetura" e lista ferramentas de terceiros que trazem os ícones. A página não fala em
  modificar os ícones nem em redistribuí-los. Por isso os ícones aqui ficam **fiéis ao
  original** (cor e forma), trazem a data do pacote e citam a biblioteca oficial:
  [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/).
  - Revisar antes de publicar.
  - Atualizar a cada release trimestral.
- **Modo escuro:** o Excalidraw inverte as cores do canvas. Os ícones da AWS aparecem com o
  matiz invertido no editor. Exportando em modo claro, as cores saem corretas.
