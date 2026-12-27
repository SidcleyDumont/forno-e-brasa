/* ============================================================
   TROQUE TUDO AQUI. Este é o único arquivo que muda por cliente.
   Preço: escreva com ponto (54.90). Foto: nome do arquivo na pasta img.
   ============================================================ */
window.CASA = {
  nome: "Forno & Brasa",
  whatsapp: "5583993500340",            // 55 + DDD + número, só dígitos
  telefone: "(83) 99350-0340",
  instagram: "@fornoebrasa.modelo",
  endereco: "Rua Exemplo, 100, Centro",
  cidade: "Mamanguape, PB",
  mapa: "Centro, Mamanguape - PB",      // o que o Google Maps vai procurar
  horarioTexto: "Todos os dias, das 17h às 23h",
  abre: 17,                             // hora cheia, de 0 a 23
  fecha: 23,
  taxaEntrega: 5.00,
  tempoEntrega: "35 a 50 minutos",
  tempoRetirada: "25 minutos",
  areaEntrega: "Centro e bairros de Mamanguape a até 5 km",
  siteModelo: true,                     // cliente real: mude para false (tira os avisos de demonstração)

  cores: { brasa: "#ff6a13", tomate: "#d92b1c", queijo: "#ffc24b" },

  // Os 4 itens do carrossel, pelo id do cardápio
  destaques: ["pepperoni", "da-casa", "calabresa", "cebola"],

  cardapio: [
    { aba: "Pizzas", itens: [
      { id: "calabresa", nome: "Pizza Calabresa", foto: "pizza-calabresa.avif",
        texto: "Molho de tomate, mussarela, calabresa, cogumelo e cebola roxa",
        tamanhos: [["média", 39.90], ["grande", 54.90]] },
      { id: "pepperoni", nome: "Pizza Pepperoni", foto: "pizza-pepperoni.avif",
        texto: "Molho de tomate, muita mussarela, pepperoni e manjericão",
        tamanhos: [["média", 44.90], ["grande", 59.90]] },
      { id: "marguerita", nome: "Pizza Marguerita", foto: "pizza-marguerita.avif",
        texto: "Molho de tomate, mussarela, tomate cereja e manjericão fresco",
        tamanhos: [["média", 39.90], ["grande", 54.90]] },
      { id: "quatro-queijos", nome: "Pizza Quatro Queijos", foto: "pizza-quatro-queijos.avif",
        texto: "Mussarela, provolone, parmesão e requeijão cremoso",
        tamanhos: [["média", 44.90], ["grande", 59.90]] },
      { id: "da-horta", nome: "Pizza da Horta", foto: "pizza-da-horta.avif",
        texto: "Mussarela, cheddar, cogumelo e pimentão vermelho",
        tamanhos: [["média", 39.90], ["grande", 54.90]] }
    ]},
    { aba: "Hambúrgueres", itens: [
      { id: "da-casa", nome: "Burger da Casa", foto: "burger-da-casa.avif",
        texto: "Carne de 180 g na brasa, cheddar, alface, tomate, picles e cebola roxa", preco: 28.90 },
      { id: "cebola", nome: "Burger Cebola Crocante", foto: "burger-cebola.avif",
        texto: "Carne de 180 g, cheddar, bacon, barbecue, cebola crocante e maionese da casa", preco: 32.90 },
      { id: "bacon", nome: "Burger Bacon", foto: "burger-bacon.avif",
        texto: "Carne de 150 g, cheddar e fatias de bacon crocante no pão brioche", preco: 27.90 },
      { id: "ovo", nome: "Burger com Ovo", foto: "burger-ovo.avif",
        texto: "Carne de 150 g, ovo de gema mole, bacon e barbecue", preco: 29.90 },
      { id: "queijo", nome: "Cheeseburger", foto: "burger-smash.avif",
        texto: "Carne prensada na chapa e cheddar derretido no pão brioche", preco: 19.90 }
    ]},
    { aba: "Porções", itens: [
      { id: "fritas", nome: "Batata Frita", foto: "porcao-fritas.avif",
        texto: "Batata crocante com parmesão ralado e salsinha",
        tamanhos: [["individual", 14.90], ["família", 26.90]] },
      { id: "frango", nome: "Tiras de Frango", foto: "porcao-frango.avif",
        texto: "Peito de frango empanado e temperado com ervas, 400 g", preco: 29.90 },
      { id: "aneis", nome: "Anéis de Cebola", foto: "porcao-aneis.avif",
        texto: "Dez anéis empanados, com molho barbecue", preco: 19.90 }
    ]},
    { aba: "Bebidas", itens: [
      { id: "refri-2l", nome: "Refrigerante 2 litros", foto: "bebida-2l.avif",
        texto: "Bem gelado, para a mesa toda. Diga o sabor na observação", preco: 12.00 },
      { id: "refri-lata", nome: "Refrigerante lata", foto: "bebida-lata.avif",
        texto: "350 ml. Diga o sabor na observação", preco: 6.00 },
      { id: "suco", nome: "Suco de Laranja", foto: "bebida-suco.avif",
        texto: "Laranja espremida na hora, 400 ml", preco: 9.00 },
      { id: "agua", nome: "Água com gás", foto: "bebida-agua.avif",
        texto: "500 ml, com rodela de limão se você quiser", preco: 4.50 }
    ]}
  ],

  depoimentos: [
    { texto: "A pizza chegou quente e com a borda crocante. Aqui em casa virou pedido de sexta.", nome: "Juliana", bairro: "Centro" },
    { texto: "Hambúrguer alto, no ponto, e o cheddar ainda derretendo quando abri a caixa.", nome: "Rafael", bairro: "Planalto" },
    { texto: "Montei o pedido pelo celular e em 40 minutos já estava na mesa.", nome: "Dona Socorro", bairro: "Areal" }
  ],
  nota: "4,9"
};
