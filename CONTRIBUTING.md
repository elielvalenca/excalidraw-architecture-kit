# Como adicionar itens

Tudo em `dist/` é gerado. Nunca edite um `.excalidrawlib` à mão: mude o catálogo e rode o build.

```
src/catalog.mjs       listas de itens (componentes, dados, AWS, GCP, open source)
src/annotations.mjs   conectores e anotações (desenhados em código)
sources/glyphs/       glifos próprios (SVG no estilo Lucide)
sources/vendor.json   pacotes oficiais da AWS e do Google Cloud (URL e release)
sources/vendor.lock.json  sha256 de cada ícone de nuvem usado (versionado)
sources/aws|gcp/      extraídos no build (git-ignored); nunca edite
scripts/vendor.mjs    baixa, extrai e confere os ícones de nuvem
scripts/build.mjs     catálogo → dist/*.excalidrawlib
```

Fluxo: **cadastrar → `npm run build` → `npm run shot` (claro e escuro) → revisar → `npm run gallery`**.

---

## 1. Componente ou item de dados/mensageria

Uma linha em `COMPONENTS` ou `DATA` (`src/catalog.mjs`):

```js
["rate-limiter", "Rate limiter", "lucide:gauge", "orange"],
//  key (único,     rótulo         glifo           tom
//  kebab-case)
```

**Rótulo**
- Em inglês, como os demais.
- Curto: até ~13 caracteres cabem numa linha. Acima de 104 px, quebra em duas.
- Prefira o termo que aparece em diagramas ("Load balancer", não "Application load balancing service").

**Tom:** a semântica é fixa. Não crie cores novas.

| Tom | Uso |
|---|---|
| `blue` | compute: serviço, função, container, worker |
| `violet` | mensageria e integração: fila, tópico, evento, webhook |
| `green` | dados em repouso: bancos, cache, storage |
| `orange` | borda e rede: gateway, LB, CDN, DNS |
| `red` | segurança: auth, segredos, firewall |
| `teal` | observabilidade |
| `gray` | atores e sistemas externos |

**Glifo**
1. Procure no Lucide: `ls node_modules/lucide-static/icons | grep -i <termo>`. Escreva como `lucide:<nome>`.
2. Se não existir, desenhe em `sources/glyphs/<nome>.svg` e escreva como `glyph:<nome>`. Use `queue.svg` como modelo:
   - `viewBox="0 0 24 24"`, `fill="none"`, `stroke-width="2"`, pontas e junções arredondadas.
   - Margem de ~2 unidades nas bordas. Formas simples, legíveis a 32 px.
   - Só `path`, `line`, `polyline`, `rect`, `circle` e `ellipse`. Sem `transform`, que o conversor de traço recusa.
   - `circle`, `ellipse` e `rect` viram formas nativas, mais lisas e editáveis. Prefira-os a arcos em `path`.

## 2. Ícone da AWS

Os SVGs não são versionados: o build extrai do pacote oficial listado em `sources/vendor.json`.

1. Ache o nome no pacote: `Arch_<Nome>_48.svg`. Para listar os nomes, abra o ZIP em
   `.cache/vendor/` (depois do primeiro build) ou baixe pelo site.
2. Adicione `["<Nome>", "<rótulo curto>"]` em `AWS`. Rótulo é o nome curto oficial: "SQS", "Step Functions".
3. `npm run build`: o ícone novo é extraído e o hash dele entra no `vendor.lock.json`. Versione o lock.

**Novo release trimestral** (jan, abr, jul):

1. Troque a URL e o `release` em `sources/vendor.json`.
   A URL do ZIP muda a cada release: pegue em <https://aws.amazon.com/architecture/icons/>.
2. Rode `npm run vendor`. Ele **para** se algum ícone usado mudou.
3. Confira os que mudaram com `npm run shot -- --only=10`.
4. Aceite com `npm run vendor -- --update`.

## 3. Ícone do Google Cloud

Mesmo esquema: pacotes em `sources/vendor.json`, extraídos no build.

1. O script procura primeiro nos core products de 2025 (`<Nome>-512-color.svg`) e depois no
   conjunto legado (`<nome>/<nome>.svg`). Use no catálogo o nome do arquivo sem extensão:
   `BigQuery` (novo), `pubsub` (legado).
2. Adicione `[arquivo, rótulo]` em `GCP` e rode `npm run build`. O tamanho dentro do tile é
   ajustado sozinho: 40 px para os SVGs de 512, 44 px para os de 24.

## 4. Logo open source ou de outra marca

1. Procure no Simple Icons: `ls node_modules/simple-icons/icons | grep -i <marca>`.
2. Adicione `[slug, rótulo]` em `OSS_DATA` (dados e mensageria) ou `OSS_PLATFORM` (infra, entrega, observabilidade).
   - **Uma marca, um item.** Recurso de um projeto sem logo próprio (ex.: NATS JetStream) não ganha item de marca duplicado: use o item do projeto e, se o conceito importar, um item genérico em `DATA`.
3. **Se não estiver no Simple Icons, não busque o SVG em outro lugar sem antes checar o guia de marca do dono.** Várias marcas, como AWS, Azure e Slack, foram removidas de lá a pedido delas. Prefira o kit oficial da marca e registre a fonte no README.

## 5. Conector ou anotação

Em `src/annotations.mjs`, use os helpers prontos ou monte com `ItemBuilder`.

- `arrowItem`: seta com rótulo.
- `badgeArrowItem`: seta com selo de glifo na origem, para dizer *como* a interação acontece (polling, SSE).
- `boundaryItem`, `pillItem`: limites e pílulas de status.

Estilo da linha tem significado fixo, que aparece na legenda: sólida = síncrono, tracejada = mensagem assíncrona, pontilhada = evento, grossa = stream. Não invente um estilo novo; combine um existente com um selo.

Primitivas do `ItemBuilder`:

- `rect`, `ellipse`, `line`, `arrow`, `text`
- `boundText`: texto preso dentro de uma forma ou seta

Mantenha traço 2 (1 para elementos finos), cores de `TONES` e Nunito 14 ou 16.

## 6. Nova biblioteca (categoria)

1. Crie a lista em `src/catalog.mjs`.
2. Registre em `libs` (`scripts/build.mjs`). O prefixo numérico ordena:
   - `0x`: conceitos
   - `1x`: nuvens
   - `2x`: open source
3. Adicione título e descrição em `META` (`scripts/gallery.mjs`).
4. Mantenha ~20 itens por biblioteca. Passou de 24, divida.

## 7. Remover um item

1. Apague a linha no catálogo (`src/catalog.mjs`) ou o bloco em `src/annotations.mjs`.
2. Apague a fonte que ficou sem uso:
   - glifo próprio em `sources/glyphs/*.svg` (confira antes com `grep -rn "<nome>" src scripts`);
   - ícones de nuvem saem do `vendor.lock.json` sozinhos no próximo `npm run vendor`.
3. Se o item exigiu código só para ele (um campo, um helper, um caso no conversor), remova também.
4. Atualize as contagens no README e, se a biblioteca ficou vazia, tire-a de `libs` e de `META`.
5. Rode o fluxo de revisão normal. Os vizinhos não mudam: ids vêm da `key` de cada item, não da posição.

Quem já importou a biblioteca continua com o item na própria biblioteca local do Excalidraw. A remoção vale para novas importações.

---

## Revisão (checklist)

- [ ] `npm run build` passa. Ele falha em glifo inexistente e em `key` ou nome duplicado.
- [ ] `npm run shot -- --only=<lib> --size=200` e o mesmo com `--dark`. Abra os PNGs em `preview/out/`.
- [ ] Logos: furos no lugar certo (miolo de letras, aros), nada sumiu nem virou bloco sólido.
- [ ] Logos de nuvem idênticos ao original. Mudança de cor ou forma não é permitida.
- [ ] Rótulo numa linha, ou numa quebra que faz sentido.
- [ ] Glifo novo coerente com os vizinhos: mesmo peso e mesma densidade.
- [ ] `npm run gallery` e republicar a galeria. Ver CLAUDE.md.

## Limites do conversor

- **Ícones de preenchimento** (`fillIcon`): leem `fill`, `fill-rule`, classes CSS, `style` inline e `transform`.
  - Ignoram `mask`, `clipPath`, gradientes e traços (`stroke`). Um logo que dependa disso precisa de revisão manual.
  - Furos são pintados com a cor do tile, por isso todo logo precisa de tile.
- **Ícones de traço** (`strokeIcon`): não aceitam `transform` nem preenchimento.
- **ids:** saem da `key`. Renomear a `key` de um item já publicado gera um item "novo" para quem reimportar. Evite.
