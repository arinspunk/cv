---
id: construir-pwa-con-chatgpt
lang: pt
url: /pt/blogue/construir-pwa-com-chatgpt.html
title: "Como construir uma PWA com o ChatGPT antes que ele nos mande para o desemprego"
description: "Experimentando o ChatGPT antes que ele nos mande para o desemprego"
image: /img/xulio-ze-chatgpt.png
date: 2023-04-14
---

![David Bowman perante HAL 9000](/img/chatgpt-hal-9000.jpg){width="655"}

<figure>
					<blockquote>
						<p>Qualquer tecnologia suficientemente avançada é indistinguível da magia.</p>
					</blockquote>
					<figcaption><cite>Arthur C. Clarke</cite></figcaption>
				</figure>

A primeira IA que usei (conscientemente) foi a [Midjourney](https://www.midjourney.com/ "site da IA"): escrever um prompt, pressionar enter, esperar um instante e a imagem surgia do nada. Linda, sofisticada e estranha. Foi como presenciar um ato mágico.

Depois experimentei o [Dall·E](https://openai.com/research/dall-e "site da IA") e o [Stable Diffusion](https://stablediffusionweb.com/ "site da IA"), igualmente espetaculares, mas no final o tédio venceu a magia. Não achei utilidade para mim, prefiro [gerar imagens do meu jeito](https://twitter.com/naia_ze/status/1621621795907420162 "fio em Twitter").

Os meses passaram e deixou-se de falar tanto sobre elas, havia novo brinquedo, o [ChatGPT](https://stablediffusionweb.com/ "site da IA").

Demorei para usá-lo, mas a semana passada copiei um snippet de JavaScript de um site antigo, colei-o na caixa do chat e perguntei: "Could you optimize this code snippet?" E o texto foi crescendo enquanto dizia, claro, você pode melhorar isso com aquilo, e aquilo com isso, etc. Deixo um exemplo para você. O exemplo fazia sentido e funcionava. Novamente um ato aparentemente mágico. Novamente a emoção. Mas agora também uma sensação diferente, um pouco de medo.

![está despedido](/img/fired.gif){width="655"}

Solo un poquito. La verdad es que no creo en la magia (excepto en la de [Tamariz](https://www.nytimes.com/2023/01/02/magazine/juan-tamariz-magic.html "The Man Who Made Spain the Magic Capital of the World - NYT")), ya vi gastar el adjetivo disruptivo en la primera década del siglo y como la mejor manera de perder el miedo a algo es conocerlo, me puse manos a la obra, antes de que nos enviara derechas al desempleo.

## Experimento

Hmm… ¿Por dónde empezar? Bueno, [Naia y yo](https://twitter.com/naia_ze "NZ&A en Twitter") tenemos la idea de crear una aplicación meteorológica en la que, en lugar de los clásicos iconos, se muestren unos dibujos un poco más divertidos. Así que aprovechando la excusa, escribí la siguiente pregunta:

![primera pregunta a ChatGPT y su respuesta](/img/chatgpt-01.jpg){width="655"}

Perfecto. En su primera respuesta, ChatGPT proporcionó un HTML, un fragmento de JS y una explicación detallada de todo el código.

Reemplacé `your_openweathermap_api_key_here` por una clave válida de la API OpenWeatherMap y funcionó. El único error reseñable fue la temperatura de la ciudad, ya que indicaba que estaba en grados Celsius, pero en realidad el valor estaba en Kelvin.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="chatGPT 01" src="https://codepen.io/arinspunk/embed/GRYpLrL?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/GRYpLrL">
					chatGPT 01</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Después de algunas pruebas más, noté que si el nombre de la ciudad no existía en la base de datos de la API, por ejemplo Portox, obtenía un error en el fetch (con el mensaje que pasábamos en el código, "Failed to fetch weather data for Portox"). También ocurría que si varias ciudades compartían el mismo nombre, como Porto, que hay en Portugal, Brasil y España, los datos que veíamos pertenecían solo a una de ellas. Por lo que escribí una segunda pregunta:

![segunda pergunta a ChatGPT e a sua resposta](/img/chatgpt-02.jpg){width="655"}

Desta vez o ChatGPT não acertou. Ou melhor, acertou mas eu não forneci o contexto correto. Ele simplesmente verificava se a cidade existia na base de dados antes de buscar as informações meteorológicas. No entanto, para o usuário não havia diferença em relação à versão anterior, exceto pela troca de mensagens. Além disso, o problema das cidades com o mesmo nome não era resolvido.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 02" src="https://codepen.io/arinspunk/embed/qBJOzJX?default-tab=js%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/qBJOzJX">
					PWA com ChatGPT 02</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Mea culpa e nova pergunta. Agora focada nas cidades de mesmo nome:

![terça pergunta a ChatGPT e a sua resposta](/img/chatgpt-03.jpg){width="655"}

Com o código novo conseguia exibir a lista das cidades, mas não era possível clicar nelas, obtendo como resultado os dados de apenas uma ao pressionarmos o botão "Search".

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 02" src="https://codepen.io/arinspunk/embed/oNajrao?default-tab=js%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/oNajrao">
					PWA com ChatGPT 02</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Mais outra pergunta:

![quarta pergunta a ChatGPT e a sua resposta](/img/chatgpt-04.jpg){width="655"}

Com a troca sim era possível clicar numa das cidades da lista e, ao fazê-lo, obtiamos os seus dados meteorológicos.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 04" src="https://codepen.io/arinspunk/embed/abRpbjQ?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/abRpbjQ">
					PWA com ChatGPT 04</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Mas ainda restavam alguns pontos por polir:

- O botão "Search" realmente não servia para nada.
- A lista deveria desaparecer ao clicarmos numa das opções.
- Havia que passar a temperatura a Celsius.
- Estaria bem indicar o nome do país à direita de cada cidade.

Foi neste ponto que decidi deixar o piloto automâtico e passar a "modo manual", pois achei mais rápido modificar eu o código que continuar a perguntar.

Eis o resultado com as "modifciações humanas":

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 05" src="https://codepen.io/arinspunk/embed/wvYgBdP?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/wvYgBdP">
					PWA com ChatGPT 05</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Já com o código pronto, chegava a hora de transformar nosso site em uma PWA (Progressive Web App):

![quinta pergunta a ChatGPT e a sua resposta](/img/chatgpt-05.jpg){width="655"}

E na primeira tentativa funcionou 🥳

Eis o resultado: <a href="https://xulioze.com/test/pwa/" target="_blank" rel="noopener" title="Visita e descarrega a PWA">Pe Man</a>

Muito obrigado ChatGPT!

![última pergunta a ChatGPT e a sua resposta](/img/chatgpt-06.jpg){width="655"}

## Conclusões

A primeira conclusão é que o ChatGPT é capaz de compreender muito bem até mesmo um inglês ruim como o meu 😬

A segunda é que ele pode ser útil para:

- Escrever um código base, ajudando-nos a poupar tempo. Depois de analisar o meu experimento, devo constatar que a melhor estratégia é escrever um prompt o mais amplo e contextualizado possível, em vez de formular muitas perguntas curtas.
- Fazer melhorias/trocas no código. Até certo ponto, depois é melhor passarmos ao modo manual/humano.
- Realizar consultas a uma API que não conhecemos sem necessidade de visitar sua documentação.
- Optimizar o código.
- Ampliar o conhecimento sobre uma linguagem, conhecendo outras abordagens.
- Iniciar-se em novas linguagens/tecnologias.

E a última e mais importante, é que ele não nos vai mandar as programadoras diretinhas para o desemprego. Pelo menos nos próximos meses…

🥹

![primeira pergunta a ChatGPT e a sua resposta](/img/fired.gif){width="655"}
