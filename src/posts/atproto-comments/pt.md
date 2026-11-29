---
id: atproto-comments
lang: pt
url: /pt/blogue/atproto-comments.html
title: "atproto-comments"
description: "atproto-comments é um web component que leva os comentários do AT Protocol (Bluesky, Mu, Deer…) a qualquer site, sem servidor nem base de dados."
image: /img/leiras-og.jpg
date: 2026-10-19
---

<figure class="c-post__body-img c-post__body-img--figure">
          <img src="../../img/leiras.jpg" alt="Nuvens, muinhos e leiras fotografados desde o ceu" width="1200" loading="lazy">
          <figcaption>Atmosfera, muinhos e leiras (Thomas Richter)</figcaption>
        </figure>

Acabei de publicar o atproto-comments (no [npm](https://www.npmjs.com/package/atproto-comments "atproto-comments no npm") e no [JSR](https://jsr.io/@arinspunk/atproto-comments "atproto-comments no JSR")), um web component que leva os comentários do AT Protocol a qualquer site, de forma simples e sem servidor nem base de dados.

1. Publicas um artigo no teu site.
2. Publicas um post numa app do AT Protocol (Bluesky, Mu, Deer, etc.) com a ligação para esse artigo.
3. Inseres o componente no teu HTML, apontando para o post através da sua AT URI ([como obtê-la](https://github.com/arinspunk/atproto-comments#getting-the-at-uri-of-your-post "Como obter a AT URI do teu post")):

```
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/atproto-comments@2/dist/atproto-comments.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/atproto-comments@2/dist/index.js"></script>
<atproto-comments thread-uri="at://did:plc:xxxx/app.bsky.feed.post/yyyy"></atproto-comments>
```

E pronto: as respostas a esse post aparecem como comentários no teu artigo. Além disso, se um visitante com conta no AT Protocol quiser comentar, escolhe a sua app e é redirecionado para o post.

O objetivo é duplo. Por um lado, oferecer um sistema de comentários fácil de integrar, sem base de dados própria e sem depender de plataformas como o Disqus. Por outro, trazer para o teu site as conversas que hoje ficam fechadas dentro das redes sociais.

Se não conheces o AT Protocol, continua a ler. Vou-che contar o caminho que segui até o conhecer e entender, porque tenho a intuição de que vai ser mais útil do que uma definição de manual.

Há um ano e meio, farto da esterqueira em que se converteu o X, procurei alternativas. Dei com o Bluesky, que prometia ser uma rede aberta e tinha uma interface com vibes do velho Twitter. Gostei: case sem ruído, nazis e bots. Mas não entendi o porquê do "aberta".

Em março vi um chio da Eurosky, iniciativa europeia independente que trabalha para construir uma web social aberta, no que [convidavam a mudar as nossas contas do Bluesky, alojadas em servidores nos EUA, para os seus servidores na Europa](https://eurosky.tech/accounts/migrate/ "How to move your account to Eurosky"), e a continuar a conversar no Bluesky. Como? Isto já era um chisco mais estranho. Mas era verdade: movi a minha conta para a Eurosky e continuei a conversar no Bluesky.

Em junho, [outro chio da Eurosky](https://bsky.app/profile/eurosky.social/post/3mnyoeuenq225 "Muve to the beat"). Desta vez anunciavam o [mu.social](https://mu.social "mu.social"), uma nova app de microblogging. Experimentei entrar com as minhas credenciais do Bluesky e fiquei co cu torto. Ali estava o meu perfil, com os meus posts, a gente que sigo e os meus seguidores. Tudo. Depois dei com o Deer, testei e passou a mesma cousa.

Para entenderes a minha surpresa, aqui está o mesmo post da Eurosky visto através de três apps:

- [ Chio da Eurosky no Bluesky ](https://bsky.app/profile/eurosky.social/post/3mnyoeuenq225 "chio da Eurosky no Bluesky")
- [ Chio da Eurosky no mu.social ](https://mu.social/profile/eurosky.social/post/3mnyoeuenq225 "chio da Eurosky no mu.social")
- [ Chio da Eurosky no Deer ](https://deer.social/profile/eurosky.social/post/3mnyoeuenq225 "chio da Eurosky no Deer")

Espera, isto lembrava-me algo que já tinha vivido. Claro, que saudade! Os blogues, o RSS, o Google Reader e o Feedly. Quando a internet era descentralizada, o que publicávamos era nosso e o que líamos não estava deformado polos algoritmos de empresas privadas.

Investiguei e recapitulei. Isto era possível porque o Bluesky está construído sobre o AT Protocol, um protocolo aberto para redes sociais descentralizadas. Nele, cada conta tem um identificador permanente (DID) e os seus dados vivem num servidor de dados pessoal (PDS), assinados criptograficamente. Por isso podemos mudar de fornecedor sem perder a conta nem os seguidores (os dados são nossos!), e até montar [o nosso próprio servidor](https://sliplane.io/blog/self-hosting-bluesky-pds-from-scratch "Self-hosting Bluesky PDS from Scratch"). Podemos consumir os nossos dados e os das pessoas que seguimos a partir de diferentes apps. E podemos desenvolver ferramentas como o atproto-comments sem depender do que uma empresa decida em cada momento.

## Como funciona por dentro

Se queres conhecer as peças do puzzle, estas são as que entram em jogo quando o atproto-comments carrega os comentários:

- Identidade (DID e handle): cada conta tem um identificador permanente (`did:plc:...`) e um nome legível (`@xulioze.eurosky.social`). O DID é o que permite mudar de servidor sem perder nada.
- PDS (Personal Data Server): o servidor onde vivem os teus dados, num repositório assinado. Pode ser o do Bluesky, o da Eurosky ou o teu próprio.
- Lexicons e registos: cada tipo de dado tem um esquema público. Um post é um registo da coleção `app.bsky.feed.post`; por isso a AT URI aponta para `at://<did>/app.bsky.feed.post/<id>`.
- Relay: como os dados estão espalhados por muitos PDS, o Relay junta-os e reemite as suas mudanças num único fluxo em tempo real (o *firehose*).
- AppView: consome esse fluxo, indexa-o e serve vistas já montadas, como o fio de respostas de um post. O atproto-comments pede esse fio à API pública do AppView do Bluesky (`app.bsky.feed.getPostThread`), mas podes apontá-lo para outro AppView com o atributo `appview`. Tem em conta que esse pedido sai do navegador de cada visitante e que, ao carregarem-se com JavaScript, os motores de busca não costumam indexar os comentários.
- Apps clientes: Bluesky, Mu, Deer… são só interfaces diferentes sobre os mesmos dados, e cada uma pode decidir como os mostra: que algoritmo usa, como ordena o feed, que moderação aplica. Se um dia não gostar de como o Bluesky me serve o feed, mudo para outra app que o faça mais ao meu gosto, sem perder nada.

No fundo, a ideia é muito semelhante à do RSS e dos blogues: os dados são de quem os publica e pode levá-los para onde quiser. Cada um decide como e onde os consumir. E qualquer pessoa pode desenvolver ferramentas para o ecossistema sem pedir licença a ninguém, como o atproto-comments, que estreamos hoje aqui.

Se já tens conta no AT Protocol, deixa um comentário aqui em baixo a partir da tua app favorita (Bluesky, Mu, Deer…) e vais vê-lo aparecer. Se não tens, [cria uma conta na Eurosky](https://portal.eurosky.tech/create-account "Create your Eurosky account") e usa-a na app que quiseres. Bem-vinda às redes sociais abertas!

## Comentários {.c-post__body-title}

<atproto-comments thread-uri="at://did:plc:myufvpeutlocqv3tpnzsvwoe/app.bsky.feed.post/3mysat3y3wc2x">
</atproto-comments>
