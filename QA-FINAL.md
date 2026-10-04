# CRAVA — QA da última rodada de polimento

Data: 04/10/2026. Base: implementação existente em `outputs/crava-landing`.

## Escopo concluído

- Catálogo: materiais, volume, deformação com cotas interpoladas e convergência das cinco escolhas para a ficha.
- Continuidade: documento V03 para comparação; check de aprovação para o selo de produção.
- Superfícies claras: warm stone, contraste secundário e bordas mais definidas no catálogo e documento do histórico.
- Histórico: dez eventos, progressão da linha, um evento em foco, versão/etapa/timestamp sincronizados.
- Segmentos: lista editorial preservada, com pedra, madeira, vidro, metal, impressão e material personalizado.
- Movimento reduzido: preferência reativa, incluindo mudanças com a página aberta.

Hero, problema, Link CRAVA, header, CTA final e marca foram preservados. A preferência de movimento reduzido do modal foi corrigida sem alterar conteúdo ou comportamento de lançamento. Não foi adicionado backend, material novo, dependência 3D ou imagem de stock.

## Matriz responsiva

| Largura | Altura usada | Catálogo / solicitação / modal | Histórico | Overflow horizontal da página |
|---|---:|---|---|---|
| 375 | 812 | Aprovado | Aprovado | Ausente |
| 390 | 844 | Aprovado | Aprovado | Ausente |
| 430 | 932 | Aprovado | Aprovado | Ausente |
| 768 | 1024 | Aprovado | Aprovado | Ausente |
| 1024 | 900 | Aprovado | Aprovado | Ausente |
| 1440 | 1000 | Aprovado | Aprovado | Ausente |

O histórico usa overflow interno intencional no rail de eventos. A largura da página foi comparada com `documentElement.clientWidth`, considerando a barra de rolagem. As cotas máximas foram conferidas também por seus limites dentro da cena, para não confundir ausência de overflow com ausência de recorte.

## Interações verificadas no navegador

- Três materiais e suas duas variações de cor.
- Comprimento 160–300 cm, largura 50–90 cm e espessura 2–6 cm.
- Geometria crescendo e encolhendo; números intermediários nas cotas acompanhando o movimento.
- Polido, fosco e acetinado; cuba simples, dupla e sem cuba.
- Observação preservada no resumo e na solicitação congelada.
- Cinco valores em movimento durante a organização; remoção das camadas ao concluir.
- Revisar escolhas, copiar resumo e criar projeto.
- Todos os três CTAs “Iniciar agora” abrem “EM PRODUÇÃO!”; Escape fecha o modal.
- Dez eventos do histórico, inclusive navegação por teclado com End.
- Sete segmentos respondendo com o material correspondente.
- Segmentos respondendo por scroll no mobile, inclusive com movimento reduzido.
- As duas camadas de continuidade ficam visíveis durante a passagem e devolvem a visibilidade aos elementos originais ao concluir; limites mobile conferidos em 375 px.
- Movimento reduzido remove as camadas de passagem, mantém o histórico navegável e conclui a solicitação sem movimento de valores.

O link WhatsApp foi conferido na interface; nenhum envio externo foi executado.

## Correções encontradas no QA

1. Granulação procedural usava precisão de `Math.sin` que variava entre servidor e navegador. Substituída por PRNG inteiro e coordenadas arredondadas; carregamento final sem erro de hidratação.
2. Cota de largura era recortada no modelo máximo em mobile. Escala adicional retirada e rótulos ajustados.
3. Sliders tinham trilho como área de toque. Inputs ganharam 44 px, preservando o trilho fino; controles auxiliares móveis também têm 44 px.
4. A biblioteca de motion não acompanhava a mudança de preferência após montagem. Hook reativo com valor de servidor estável e listener com cleanup resolve o caso.
5. Clones do documento precisavam de isolamento de IDs e referências SVG. Cada clone agora usa suas próprias definições.
6. A mudança de altura da ficha atualiza os cálculos das cenas de scroll posteriores.

## Build e performance

- `npm run build`: aprovado, compilação e TypeScript sem erros. Rota principal prerenderizada como conteúdo estático.
- Console da versão de produção: nenhum erro ou aviso capturado no carregamento e nas interações finais.
- Sem novas dependências. SVG, CSS e WAAPI mantêm o polimento leve.
- Dimensões usam MotionValues, sem render React a cada frame.
- Geometria de origem/destino das passagens fica em cache; não é medida em cada frame.
- Timers, listeners, ScrollTriggers, animações WAAPI e camadas temporárias possuem cleanup.

Não foi feita uma medição laboratorial de FPS em aparelhos físicos; não há alegação de 60 fps garantidos ou pontuação Lighthouse.

## Encerramento

A rodada solicitada foi concluída. Esta é a versão final da landing para entrega. Novos redesenhos dependem de um novo pedido do usuário.
