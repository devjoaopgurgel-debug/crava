# CRAVA — Landing de lançamento

Landing responsiva em Next.js, TypeScript, Tailwind CSS, Framer Motion e GSAP/ScrollTrigger. Sem backend ou cadastro.

A narrativa acompanha um único projeto: alterações geram as versões V01, V02 e V03; o cliente confere e aprova pelo Link CRAVA; a versão aprovada segue para produção. O comparador, o catálogo público configurável, o histórico e a aprovação são demonstrações interativas. Todo CTA de início ou criação abre o aviso **EM PRODUÇÃO!**.

## Rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Para verificar a versão de produção: `npm run build` e `npm start`.

## Deploy

Importe esta pasta como projeto Next.js na Vercel. Não são necessárias variáveis de ambiente.

## Assets

- `public/assets/crava-wordmark.png`: logo oficial, aplicada sem redesenho.
- `public/assets/crava-symbol.png`: símbolo oficial, aplicado sem redesenho.
- `public/assets/workshop.jpg`: fotografia de referência da oficina.

As composições de projeto e celular são elementos de interface ilustrativos da landing; não representam telas de um produto existente. A foto da oficina aparece uma vez, no hero. A logo e o símbolo oficiais permanecem sem redesenho.

## Movimento e acessibilidade

As cenas usam rolagem e profundidade em desktop e celular. Com a preferência de movimento reduzido do sistema, a narrativa fica estática e todos os conteúdos continuam disponíveis. O catálogo opera apenas no navegador e não envia pedidos.

## Polimento final encerrado

O catálogo preserva três materiais, duas tonalidades por material e os controles de comprimento, largura, espessura, acabamento, cuba e observação. SVG e texturas procedurais determinísticas produzem o volume e as superfícies; as cotas usam os mesmos valores animados da geometria. Não foi adicionada biblioteca 3D.

As cinco escolhas convergem para a ficha de solicitação. O modelo recua, a ficha recebe foco e a criação de projeto abre o aviso de lançamento. Esse fluxo continua sendo uma demonstração local, sem backend.

Duas passagens conectam documento V03/comparação e aprovação/produção. O histórico tem dez eventos sincronizados com o documento. A lista editorial de segmentos responde com materiais abstratos. As superfícies claras usam tons de pedra quente e texto secundário com maior contraste.

A preferência de movimento reduzido é acompanhada durante o uso; a seleção por teclado, toque e scroll permanece funcional. A entrega final foi revisada em 375, 390, 430, 768, 1024 e 1440 px. Consulte `QA-FINAL.md` para o registro da revisão.
