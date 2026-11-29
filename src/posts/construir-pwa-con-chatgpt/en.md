---
id: construir-pwa-con-chatgpt
lang: en
url: /en/blog/build-pwa-with-chatgpt.html
title: "How to build a PWA with ChatGPT before it sends us to unemployment"
description: "Experimentando o ChatGPT antes que ele nos mande para o desemprego"
image: /img/xulio-ze-chatgpt.png
date: 2023-04-14
---

![David Bowman in front of HAL 9000](/img/chatgpt-hal-9000.jpg){width="655"}

<figure>
					<blockquote>
						<p>Any sufficiently advanced technology is indistinguishable from magic.</p>
					</blockquote>
					<figcaption><cite>Arthur C. Clarke</cite></figcaption>
				</figure>

The first AI I used (consciously) was [Midjourney](https://www.midjourney.com/ "IA's site"): write a prompt, press enter, wait a moment and the image appeared out of nowhere. Beautiful, sophisticated, and strange. It was like witnessing a magic act.

Then I tried [Dall·E](https://openai.com/research/dall-e "IA's site") and [Stable Diffusion](https://stablediffusionweb.com/ "IA's site"), equally spectacular, but in the end, boredom overcame magic. I didn't find them useful for me, I prefer [to generate images in my own way](https://twitter.com/naia_ze/status/1621621795907420162 "fio em Twitter").

The months passed, and people stopped talking so much about them, there was a new toy in town, [ChatGPT](https://stablediffusionweb.com/ "IA's site").

It took me a while to use it, but last week I copied a JavaScript snippet from an old website, pasted it into the chat box, and asked, "Could you optimize this code fragment?" And the text grew as it said, of course, you can improve this with that, and that with this, etc. Here's an example. The example made sense and it worked. Again, an apparently magical act. Again, excitement. But now also a different sensation, a little bit of fear.

![you're fired](/img/fired.gif){width="655"}

Just a little bit. The truth is, I don't believe in magic (except for [Tamariz](https://www.nytimes.com/2023/01/02/magazine/juan-tamariz-magic.html "The Man Who Made Spain the Magic Capital of the World - NYT")'s'), I already saw the adjective "disruptive" being overused in the first decade of the century, and the best way to overcome fear is to get to know something, so I got to work, before it sent us straight to unemployment.

## Experiment

Hmm... where to start? Well, [Naia and I](https://twitter.com/naia_ze "NZ&A en Twitter") have the idea of creating a weather application in which, instead of the classic icons, some slightly more fun drawings are displayed. So, taking advantage of the excuse, I wrote the following question:

![first question to ChatGPT and its answer](/img/chatgpt-01.jpg){width="655"}

Perfect. In its first response, ChatGPT provided an HTML, a JS snippet, and a detailed explanation of the entire code.

I replaced `your_openweathermap_api_key_here` with a valid API key from OpenWeatherMap, and it worked. The only noteworthy error was the city temperature, as it indicated that it was in Celsius degrees, but in reality, the value was in Kelvin.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="chatGPT 01" src="https://codepen.io/arinspunk/embed/GRYpLrL?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/GRYpLrL">
					chatGPT 01</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

After some more testing, I noticed that if the city name did not exist in the API database, for example Portox, I would get an error in the fetch (with the message we passed in the code, "Failed to fetch weather data for Portox"). It also happened that if several cities shared the same name, such as Porto, which exists in Portugal, Brazil, and Spain, the data we saw belonged only to one of them. So I wrote a second question:

![second question to ChatGPT and its answer](/img/chatgpt-02.jpg){width="655"}

This time, ChatGPT didn't get it right. Or rather, it got it right, but I didn't provide the correct question. It simply checked if the city existed in the database before searching for weather information. However, for the user, there was no difference compared to the previous version, except for the exchange of messages. Additionally, the problem of cities with the same name remained unsolved.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 02" src="https://codepen.io/arinspunk/embed/qBJOzJX?default-tab=js%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/qBJOzJX">
					PWA com ChatGPT 02</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Mea culpa and a new question. Now focused on cities with the same name:

![terça question to ChatGPT and its answer](/img/chatgpt-03.jpg){width="655"}

With the new code, the list of cities was displayed, but it was not possible to click on them to obtain the data of just one when pressing the "Search" button.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 02" src="https://codepen.io/arinspunk/embed/oNajrao?default-tab=js%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/oNajrao">
					PWA com ChatGPT 02</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Another question:

![fourth question to ChatGPT and its answer](/img/chatgpt-04.jpg){width="655"}

With the change, it was possible to click on one of the cities in the list, and upon doing so, the weather data for that city was obtained.

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 04" src="https://codepen.io/arinspunk/embed/abRpbjQ?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/abRpbjQ">
					PWA com ChatGPT 04</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

But there were still some points to polish:

- The "Search" button didn't really do anything.
- The list should disappear when clicking on one of the options.
- The temperature needed to be changed to Celsius.
- It would be good to indicate the name of the country to the right of each city.

It was at this point where I decided to leave autopilot and switch to "manual mode," as I thought it would be faster to modify the code myself than to keep asking questions.

Here's the result with the "human modifications":

<iframe class="c-post__body-iframe" height="300" style="width: 100%;" scrolling="no" title="PWA com ChatGPT 05" src="https://codepen.io/arinspunk/embed/wvYgBdP?default-tab=html%2Cresult" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
					See the Pen <a href="https://codepen.io/arinspunk/pen/wvYgBdP">
					PWA com ChatGPT 05</a> by Arinspunk (<a href="https://codepen.io/arinspunk">@arinspunk</a>)
					on <a href="https://codepen.io">CodePen</a>.
				</iframe>

Now that the code was ready, it was time to turn our site into a PWA (Progressive Web App):

![fifth question to ChatGPT and its answer](/img/chatgpt-05.jpg){width="655"}

It worked on the first try 🥳

This is the result: <a href="https://xulioze.com/test/pwa/" target="_blank" rel="noopener" title="Visita e descarrega a PWA">Pe Man</a>

Thank you very much, ChatGPT!

![last question to ChatGPT and its answer](/img/chatgpt-06.jpg){width="655"}

## Conclusions

The first conclusion is that ChatGPT is capable of understanding even bad English like mine very well 😬

The second is that it can be useful for:

- Writing a base code, helping us to save time. After analyzing my experiment, I must state that the best strategy is to write a prompt that is as broad and contextualized as possible, instead of formulating many short questions.
- Making improvements/changes in the code. To a certain point, it is better to switch to manual/human mode.
- Performing queries to an API that we do not know without the need to visit its documentation.
- Optimizing the code.
- Expanding knowledge about a language, knowing other approaches.
- Starting with new languages/technologies.

And last but not least, it is not going to directly send us programmers to unemployment. At least not in the coming months…

🥹

![you are fired](/img/fired.gif){width="655"}
