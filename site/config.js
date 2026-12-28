/* ============================================================
   TROQUE TUDO AQUI. Este é o único arquivo que muda por cliente.
   Foto: nome do arquivo na pasta img.
   ============================================================ */
window.CASA = {
  nome: "Forno & Brasa",

  // Endereço do cardápio no PedeFácil. Todos os botões "FAZER MEU PEDIDO" usam este campo.
  // Vazio, eles mostram o aviso de integração pendente.
  pedefacil: "https://www.pedefacil.site/padaria-novo-lar",
  // true: o endereço acima é de uma loja de testes, não desta casa. O rodapé avisa.
  // Ao colocar o endereço da própria casa, mude para false.
  pedidoTeste: true,

  whatsapp: "5583993500340",            // dúvidas e atendimento: 55 + DDD + número, só dígitos
  telefone: "(83) 99350-0340",
  instagram: "@fornoebrasa.modelo",
  endereco: "Rua Exemplo, 100, Centro",
  cidade: "Mamanguape, PB",
  mapa: "Centro, Mamanguape - PB",      // o que o Google Maps vai procurar
  horarioTexto: "Todos os dias, das 17h às 23h",
  abre: 17,                             // hora cheia, de 0 a 23
  fecha: 23,
  tempoEntrega: "35 a 50 minutos",
  tempoRetirada: "25 minutos",
  areaEntrega: "Centro e bairros de Mamanguape a até 5 km",
  siteModelo: true,                     // cliente real: mude para false (tira os avisos de demonstração)

  cores: { brasa: "#ff6a13", tomate: "#d92b1c", queijo: "#ffc24b" },

  // Vitrine: só apresenta. Cardápio, preços e pedidos ficam no PedeFácil.
  destaques: [
    { nome: "Pizza Pepperoni", foto: "pizza-pepperoni.avif", texto: "Molho de tomate, muita mussarela, pepperoni e manjericão" },
    { nome: "Burger da Casa", foto: "burger-da-casa.avif", texto: "Carne de 180 g na brasa, cheddar, alface, tomate, picles e cebola roxa" },
    { nome: "Pizza Calabresa", foto: "pizza-calabresa.avif", texto: "Molho de tomate, mussarela, calabresa, cogumelo e cebola roxa" },
    { nome: "Burger Cebola Crocante", foto: "burger-cebola.avif", texto: "Carne de 180 g, cheddar, bacon, barbecue, cebola crocante e maionese da casa" }
  ],

  depoimentos: [
    { texto: "A pizza chegou quente e com a borda crocante. Aqui em casa virou pedido de sexta.", nome: "Juliana", bairro: "Centro" },
    { texto: "Hambúrguer alto, no ponto, e o cheddar ainda derretendo quando abri a caixa.", nome: "Rafael", bairro: "Planalto" },
    { texto: "Montei o pedido pelo celular e em 40 minutos já estava na mesa.", nome: "Dona Socorro", bairro: "Areal" }
  ],
  nota: "4,9"
};
