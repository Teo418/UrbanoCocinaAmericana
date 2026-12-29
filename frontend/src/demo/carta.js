// Carta del local (PDF de noviembre de 2026). Precios en pesos.
// [nombre, descripción, precio, foto en ./dishes, destacado]
// Las fotos salen del mismo PDF: solo las llevan los platos que se ven ahí.
const photos = import.meta.glob('./dishes/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const dishUrl = (name) => photos[`./dishes/${name}.webp`] || name;

const taco = (text) => `${text} Vienen 2, con papas fritas y dip de salsa.`;

export const carta = {
  Ribs: [
    ['Texas Barbecue Ribs', 'Ribs ahumadas y laqueadas con barbacoa, con ensalada coleslaw y papas fritas.', 45000, 'texas-ribs', true],
    ['Harlem Cheese Ribs', 'Ribs cubiertas con mix de quesos y verdeo fresco, con ensalada coleslaw y papas fritas.', 48000],
    ['Dakota Honey Ribs', 'Ribs ahumadas glaseadas con salsa bbq y cubiertas con cheddar California, con ensalada coleslaw y papas fritas.', 45000],
  ],
  Tacos: [
    ['Tacos Cow', taco('Carne asada ahumada, queso fundido, mix de quesos, cheddar en hebras y salsa ranchera cremosa.'), 22000, 'tacos-cow', true],
    ['Tacos Steakhouse', taco('Carne asada jugosa, queso fundido, salsa california, pico de gallo y lechuga.'), 22000],
    ['Tacos Velvet', taco('Bondiola al fuego, queso fundido, pickles y salsa velvet, dulce y suave, con un toque de honey.'), 22000],
    ['Ranch Chicken Tacos', taco('Pollo asado en tiras, queso fundido, salsa ranchera cremosa y vegetales frescos.'), 22000],
    ['Smoky Ribs Tacos', taco('Bondiola asada (pulled pork) con barbacoa ahumada, queso fundido y coleslaw.'), 22000],
    ['Taco Mex (veggie)', taco('Vegetales salteados con mix de quesos y alioli casero.'), 22000],
    ['Tacos California', taco('Pollo asado a la barbacoa, mix de quesos, cheddar y bacon ahumado crocante con verdeo.'), 22000],
  ],
  Burgers: [
    ['The Cheese Burger', 'Doble burger con doble cheddar, bacon ahumado, verdeo, lechuga capuchina y salsa california. Con papas fritas y dip de ranchera.', 23000, 'cheese-burger', true],
    ['American Burger', 'Cheddar, bacon ahumado grillado, pepinos agridulces, lechuga capuchina, cebollines y tomate. Con papas fritas y dip.', 26000],
    ['Rocket BBQ Burger', 'Queso dambo fundido, bacon grillado, salsa barbacoa, huevo frito y lechuga. Con papas fritas.', 26000],
  ],
  Steaks: [
    ['American Steak', 'Bife de chorizo con papa rellena gratinada con mix de quesos fundidos, chips de bacon y verdeo.', 48000, 'american-steak', true],
    ['Steakbone Grill', 'Bife de chorizo asado con Caesar Salad y papas fritas doradas.', 42000],
    ['Cadillac Steak', 'Ojo de bife con crema de cheddar, bacon grillado, verdeo y pimentón ahumado, con papas fritas.', 44000],
    ['Asado Americano', 'Asado americano con papas fritas y Caesar Salad, con dips de ranchera y chilli.', 48000],
  ],
  'Para compartir': [
    ['Plancha Wild Side', 'Costillas ahumadas con barbacoa, Big Potato gratinada con quesos, bacon y verdeo, coleslaw, papas fritas y dips de ranchera, tomato y cheddar.', 70000, 'wild-side', true],
    ['Plancha Taquera', 'Lomo, pollo y cerdo adobados, salteados con vegetales y salsa Tijuana. Con 6 tortillas de trigo, nachos, papas fritas y 4 salsas.', 60000, 'plancha-taquera'],
    ['Taco Houston Fest', '4 tacos (2 de carne y 2 de pollo asado) con salsa ranchera y quesos fundidos, nachos, papas fritas, cheddar caliente y salsas ranchera y chilli.', 48000, 'houston-fest'],
  ],
  'Finger food': [
    ['Kentucky Fried Chicken', 'Bastones de pollo ultra crispy, rebozados al estilo americano, con papas fritas y salsa barbacoa.', 23000, 'fried-chicken'],
    ['Cheese Crunch Sticks', 'Bastones de mozzarella con rebozado crocante y dip de alioli de salsa de tomate.', 19000, 'cheese-crunch'],
    ['Golden Rings', 'Aros de cebolla dorados, rebozados y crocantes, con dip cremoso de ranchera.', 14000, 'golden-rings'],
    ['Bacon Cheese Fries', 'Papas crocantes con chips de bacon grillado, salsa de queso cheddar, alioli ranchero y verdeo.', 12000],
  ],
  Ensaladas: [
    ['Caesar Salad', 'Láminas de pechuga asada sobre mix de verdes frescos, nachos crocantes, parmesano en hebras y aderezo Caesar.', 21000, 'caesar-salad', true],
    ['Caesar Crispy Chicken Salad', 'Bastones de pollo crispy con salsa california sobre mix de verdes frescos, nachos crocantes, parmesano y aderezo Caesar.', 29000],
  ],
  Kids: [
    ['Melt Burger', 'Con cheddar, papas fritas y jugo de naranja.', 12000],
    ['Taco Kids', '2 tacos de pollo con queso, papas fritas y jugo de naranja.', 12000],
  ],
  Postres: [
    ['Apple Pie', 'Crumble de manzana tibia con helado de crema americana y topping de dulce.', 14000, 'apple-pie', true],
    ['Berries Ice Cream', 'Frutos rojos con coulis, helado de crema y un toque crocante de praliné.', 10000, 'berries'],
    ['Oreo Cream', 'Helado de crema con galleta Oreo, salsa de chocolate y un toque de dulce de leche.', 9000],
    ['Cheesecake', 'Torta de queso crema suave sobre base crocante, con salsa de frutos rojos.', 14000],
  ],
  Bebidas: [
    ['Limonada Maracuyá 500 cc', 'Maracuyá, naranja y hielo.', 9000, 'limonada-maracuya'],
    ['Limonada Maracuyá 1 litro', 'Maracuyá, naranja y hielo.', 15000, 'limonada-maracuya'],
    ['Limonada Frutos Rojos 500 cc', 'Frutos rojos, menta y hielo.', 8000, 'limonada-frutos'],
    ['Limonada Frutos Rojos 1 litro', 'Frutos rojos, menta y hielo.', 14000, 'limonada-frutos'],
    ['Ginger Lemonade 500 cc', 'Menta, jengibre y hielo.', 7000],
    ['Ginger Lemonade 1 litro', 'Menta, jengibre y hielo.', 13000],
    ['Limonada Mango Lemon 500 cc', 'Mango, naranja y hielo.', 9000],
    ['Limonada Mango Lemon 1 litro', 'Mango, naranja y hielo.', 15000],
    ['Coca-Cola', 'Lata de 330 cc.', 4800],
    ['Coca-Cola Zero', 'Lata de 330 cc.', 4800],
    ['Sprite', 'Lata de 330 cc.', 4800],
    ['Fanta', 'Lata de 330 cc.', 4800],
    ['Agua con gas', 'Botella de 500 cc.', 4000],
    ['Agua sin gas', 'Botella de 500 cc.', 4000],
  ],
  Cócteles: [
    ['Aperol Spritz', 'Aperol, espumante, soda y rodaja de naranja.', 12000, 'aperol'],
    ['Saint Tropez', 'Aperol, frutos rojos, espumante, soda y menta.', 13000, 'saint-tropez'],
    ['Maracuyá Spritz', 'Maracuyá, lima y menta maceradas, con espumante.', 14000],
    ['Cooler Orange', 'Jugo de naranja, espumante, arándanos y granadina.', 12000, 'cooler-orange'],
    ['Fresh Mojito', 'Menta fresca y lima macerada con vodka premium, espumante extra brut y hielo.', 15000],
    ['Gin Tonic', 'Gin, agua tónica y pepino.', 12000],
    ['Hibiscus', 'Gin, infusión de hibiscus, tónica y lima.', 13000],
    ['Moulin Rouge', 'Gin, frutos rojos, tónica, menta y pepino.', 13000, 'moulin-rouge'],
    ['Gin de Maracuyá', 'Gin, maracuyá, tónica, lima y almíbar.', 13000],
    ['Blue Margarita', 'Tequila, blue curaçao, jugo de lima, almíbar y hielo frappé.', 14000],
    ['Tennessee Lemonade', 'Bourbon Jim Beam, frutillas y lima maceradas, soda de lima.', 15000],
    ['Vermut Rosso', 'Vermut rojo, pomelo, cítricos y soda.', 9000],
    ['Caipirinha', 'Cachaça, lima fresca, azúcar y hielo.', 12000],
    ['Caipirinha de Maracuyá', 'Cachaça, maracuyá, lima, azúcar, hielo y menta.', 12000],
    ['Mojito', 'Ron, lima, azúcar, menta, soda y hielo.', 13000],
    ["Berry's Caipiroska", 'Vodka, frutos rojos, lima, azúcar y hielo.', 13000],
    ['Caipiroska', 'Vodka, lima fresca, azúcar y hielo.', 12000],
    ['Daiquiri de Mango', 'Ron, mango fresco, limón y hielo frappé.', 14000],
    ['Negroni', 'Ginebra, vermut rojo y Campari, hielo y naranja.', 12000],
    ['Tinto de Verano', 'Vino tinto, jugo de naranja, almíbar y hielo.', 12000],
    ['Campari Orange', 'Campari con jugo de naranja, hielo y rodaja.', 12000],
    ['Cuba Libre', 'Ron, cola, jugo de lima y hielo.', 12000],
    ['Gancia Spritz', 'Gancia, limón, almíbar, soda y hielo.', 12000],
    ['Vermut Pink', 'Vermut rojo, soda, hielo y naranja.', 9000],
    ['Fernet Cola', 'Fernet con cola y hielo.', 12000],
    ['Vodka Driver', 'Vodka, jugo de naranja y hielo.', 12000],
  ],
  'Cervezas y vinos': [
    ['Stella Artois', 'Lata de 500 cc.', 8000, 'stella'],
    ['Patagonia Amber Lager', 'Botella de 750 cc.', 17000],
    ['Corona', 'Porrón de 330 cc.', 9000],
    ['Latitud 33 Malbec', 'Botella de 750 cc.', 18000],
    ['Latitud 33 Rosado', 'Botella de 750 cc.', 18000],
    ['Latitud 33 Sauvignon Blanc', 'Botella de 750 cc.', 18000],
    ['Copa de Malbec', 'Latitud 33.', 6000],
    ['Copa de Rosado', 'Latitud 33.', 6000],
    ['Copa de Sauvignon Blanc', 'Latitud 33.', 6000],
  ],
};
