# Envio ao catálogo oficial (libraries.excalidraw.com)

O catálogo aceita bibliotecas pelo botão **Publish** do painel de biblioteca do Excalidraw.
O botão abre um formulário, e o bot `excalibot` abre o PR em `excalidraw/excalidraw-libraries`
com o arquivo, a imagem de prévia e o registro no `libraries.json`.

**Como enviar:**
1. Abra o excalidraw.com e, no painel de biblioteca, escolha **Load** com um arquivo de `dist/`.
2. Selecione todos os itens e clique em **Publish**.
3. Preencha o formulário com os textos abaixo.

Faça um envio por biblioteca: o catálogo pede uma categoria por biblioteca.

**Vão ao catálogo:** só as 3 bibliotecas de conceitos (ver o fim do arquivo). Enviadas em 2026-12-09.

Para atualizar uma biblioteca já enviada, reenvie os mesmos itens com o mesmo nome de biblioteca.

Regras do catálogo (README do repositório): só inglês, itens úteis e agrupados, pelo menos 3
itens relacionados, nada trivial como uma seta simples, nada copiado de outra biblioteca.

## Autor (igual em todos)

- **Name:** elielvalenca
- **GitHub:** https://github.com/elielvalenca
- **Website:** https://github.com/elielvalenca/excalidraw-architecture-kit

## 1. `dist/01-components.excalidrawlib` (20 itens)

- **PR:** https://github.com/excalidraw/excalidraw-libraries/pull/3073

- **Name:** Architecture Kit: Components
- **Description:** Design-system tiles for architecture diagrams: services, functions, containers, gateways, load balancers, CDN, DNS, firewall, identity, secrets, clients and users. Consistent 64px tiles, colour-coded by category with Excalidraw's own palette, editable labels. Glyphs derived from Lucide (ISC, (c) Lucide Icons and Contributors) and Feather (MIT, (c) Cole Bemis). Part of https://github.com/elielvalenca/excalidraw-architecture-kit

## 2. `dist/02-data-messaging.excalidrawlib` (22 itens)

- **PR:** https://github.com/excalidraw/excalidraw-libraries/pull/3074

- **Name:** Architecture Kit: Data & Messaging
- **Description:** Data stores and messaging building blocks for system design: databases, cache, object storage, warehouse, lake, queue, dead-letter queue, topic, event stream, event bus, CDC, transactional outbox and relay, ETL and schema registry. Same 64px tile system as the Components library. Glyphs derived from Lucide (ISC, (c) Lucide Icons and Contributors) and Feather (MIT, (c) Cole Bemis). Part of https://github.com/elielvalenca/excalidraw-architecture-kit

## 3. `dist/03-connectors-annotations.excalidrawlib` (21 itens)

- **PR:** https://github.com/excalidraw/excalidraw-libraries/pull/3075

- **Name:** Architecture Kit: Connectors & Annotations
- **Description:** A connector vocabulary for architecture diagrams with a matching legend: sync call, async message, event, request/response, data stream, polling and server-sent events, plus boundaries (account, region, VPC, subnet, namespace, trust zone), step badges, notes, a diagram header and status pills. Part of https://github.com/elielvalenca/excalidraw-architecture-kit
- **Risco:** a regra 2 do catálogo veta itens triviais "como uma seta simples". A descrição põe
  na frente o vocabulário com legenda e os selos de polling e SSE. Se pedirem mudança, a saída
  é tirar as 5 setas simples desta biblioteca.

## Fora do catálogo

`10-aws`, `11-gcp`, `20-oss-data` e `21-oss-platform` ficam só neste repositório. As de nuvem
por decisão de licença; as de logos porque o catálogo já tem bibliotecas de logos e a regra 3
veta republicar itens de outras bibliotecas.
