# Site modelo Forno & Brasa, versão vitrine

Este site apresenta a casa. Cardápio, preços, carrinho e pedidos ficam no PedeFácil.

## Ligar ao PedeFácil
Em `site/config.js`, preencha `pedefacil` com o endereço do cardápio da casa, começando com `https://`. Todos os botões "FAZER MEU PEDIDO" passam a abrir esse endereço. Vazio, eles mostram um aviso de integração pendente.

Para validar com uma loja de testes, use `pedidoTeste: true`: o rodapé avisa. Com o endereço da própria casa, deixe `false`.

## Trocar para um cliente real
Abra `site/config.js`. É o único arquivo de dados:

- `nome`, `whatsapp` (só dígitos, com 55 e DDD), `telefone`, `instagram`
- `endereco`, `cidade`, `mapa` (texto que o Google Maps procura)
- `horarioTexto`, `abre`, `fecha`, `tempoRetirada`, `tempoEntrega`, `areaEntrega`
- `cores` e `destaques` (vitrine: nome, foto e descrição, sem preço)
- `depoimentos` e `nota`: use só avaliações reais do cliente
- `siteModelo: false` tira os avisos de demonstração

Também em `site/index.html`: troque o `<title>`, a descrição, o endereço do site (`canonical`, `og:url` e `og:image`) e as outras linhas `og:` no topo, e apague a linha `noindex`, que hoje esconde o modelo do Google. Com `siteModelo: false`, os dados do restaurante para o Google (Schema.org) entram sozinhos. Troque também `img/compartilhar.jpg` e os `img/icone-*.png`.

## Trocar fotos e filme
Fotos ficam em `site/img`. Pode usar .jpg, .webp ou .avif, basta escrever o nome no config.js.
O filme de abertura são os quadros em `site/f`: p01 a p96 (pizza) e h01 a h96 (hambúrguer), 9,6 quadros por segundo.
A entrada toca os 3 primeiros segundos em vídeo: `site/f/entrada-p.mp4` (pizza) e `site/f/entrada-h.mp4` (hambúrguer, só em tela larga). Ao trocar o filme, troque os quadros e esses dois vídeos juntos.
Cada imagem .avif tem uma cópia .webp com o mesmo nome, usada por aparelhos que não abrem AVIF (iPad e iPhone com iOS 15 ou anterior, Android antigo). Ao trocar uma imagem .avif, troque também a .webp.

## Publicar
O projeto da Vercel usa a pasta `site`, sem etapa de build. Cada branch gera um endereço de teste; a branch `main` é a produção.

## Testar
`npm install` e `npm test`. Precisa do Google Chrome instalado. O teste percorre o site sem enviar nada.
O script curto no topo do `index.html` tem a assinatura registrada no `vercel.json` (segurança). Se mudar esse script, o `npm test` mostra a assinatura nova.

## Origem das imagens
Filme, Burger da Casa, Pizza Pepperoni e imagem final: vídeos do Sidcley.
Ambiente, "Feita à mão" e "O fogo não apaga": imagens criadas no Google Flow (originais em fonte/flow).
Demais fotos: Pexels, uso comercial gratuito (pexels.com/license). Números das fotos: 31300965, 33194921, 35017345, 6493570, 19247571, 19247573, 21821583, 19247562, 5836999, 8880734, 12339072, 8879617, 8880727, 11009214, 28167844, 18058337, 784633.
Fontes: Sofia Sans, licença livre OFL.
