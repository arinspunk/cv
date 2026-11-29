---
id: bases-datos-vectoriales-introduccion
lang: pt
url: /pt/blogue/bases-dados-vectoriais-introducao.html
title: "Introdução às bases de dados vetoriais: dados, mais dados!"
description: "Descobre o que são as bases de dados vetoriais, como armazenam embeddings e por que são fundamentais no desenvolvimento de software com IA."
image: /img/vectorstore-embeddings.png
date: 2025-03-05
---

![Johnny nº5 a ler um livro](/img/vectorstores-johnny-5-input.webp){width="768"}

Já estou há alguns dias a desenvolver com o meu colega Olivier um projeto de IA. A nossa ideia é criar uma ferramenta que permita automatizar tarefas de documentação, refatoração e escrita de testes para o código de um repositório. Atualmente, não temos a certeza se do ponto de vista operacional vale a pena o esforço, principalmente porque estamos a verificar que existem serviços desenvolvidos especificamente para isto, como [Cursor](https://www.cursor.com/ "Site oficial") ou [Pythagora](https://www.pythagora.ai/ "Site oficial"). No entanto, o que é certo é que estamos a aprender muito, além de perder algumas horas de sono... 😴

Quando nos aproximamos pela primeira vez de uma tecnologia, o habitual é sentirmo-nos arrastados por uma torrente de novos conceitos e ferramentas. No caso do desenvolvimento de software com IA, a inundação inicial traz-nos termos como LLMs, bases de dados vetoriais, retrievers, RAGs, agentes de IA, sentence transformers, etc.

Neste artigo vou focar-me nas bases de dados vetoriais (o título não engana). Por ser uma das peças fundamentais neste âmbito e também porque a melhor maneira de compreender um conceito é ser capaz de explicá-lo de forma simples. Se também te ajudar, significará que não as compreendi mal de todo. 😊

## Vetores

Para entender o que são e como funcionam as bases de dados vetoriais, primeiro devemos saber o que é um vetor.

No âmbito da aprendizagem automática, um vetor é uma lista ordenada de números que representa dados de qualquer tipo, inclusive não estruturados, como documentos de texto, imagens, áudios ou vídeos.

A quantidade de números que compõem um vetor é conhecida como dimensão, e as bases de dados vetoriais gerem vetores de várias centenas de dimensões. Por exemplo, o modelo [`text-embedding-3-small`](https://platform.openai.com/docs/guides/embeddings#how-to-get-embeddings "How to get embeddings, por Open AI") da OpenAI gera vetores de 1536 dimensões.

1536 dimensões formam uma lista de números muito grande. Se colocássemos um aqui, o mais provável é que abandonasses o artigo aborrecido de fazer scroll. Assim, para um exemplo mais manejável, podemos mostrar a representação vetorial em 3 dimensões da palavra "amor":

```
[ 0.1234, -0.2567, 0.5432 ]
```

## Embeddings

Agora que temos mais claro o que são os vetores, é altura de conhecer como são armazenados numa base de dados vetorial. A forma de o fazer é incrustando-os como pontos num espaço multidimensional.

O número de dimensões do espaço é determinado pela dimensionalidade dos vetores guardados. Para mim, imaginar pontos distribuídos em 768, 1536 ou 3072 dimensões é um pouco complicado. Embora talvez tenhas visto *Interstellar* n vezes e te sintas capaz de o fazer. 😅

Se não for o caso, voltemos ao nosso exemplo anterior. Como representámos "amor" com um vetor de apenas 3 dimensões, este dispor-se-á junto dos restantes embeddings como um ponto num eixo de coordenadas XYZ. Assim é mais fácil de visualizar, não é verdade?

![embeddings num espaço multidimensional](/img/vectorstores-embeddings.png){width="768"}

## Consultas

Agora que sabemos como se armazenam os dados numa base de dados vetorial, vejamos como se realizam as consultas.

Em primeiro lugar, a consulta é convertida num embedding que pode ser comparado com os restantes vetores da base de dados.

Dado que os embeddings são representações numéricas, é possível medir a distância entre eles utilizando diferentes métricas matemáticas, entre as mais comuns:

- Distância euclidiana ( √Σ(xᵢ - yᵢ)² ): mede a distância geométrica num espaço multidimensional.
- Similaridade do cosseno ( cosθ ): mede o ângulo entre dois vetores, indicando quão semelhantes são em direção.
- Distância de Manhattan ( Σ \|xᵢ - yᵢ\| ): calcula a soma das diferenças absolutas entre cada coordenada.

As bases de dados vetoriais empregam algoritmos como `k-NN` (k-Nearest Neighbors) e `ANN` (Approximate Nearest Neighbors) que utilizam estas métricas para devolver os vetores mais próximos ao da consulta.

Esta forma de trabalhar permite realizar pesquisas eficientes em grandes volumes de dados, já que não é necessário analisar o conteúdo interno de cada vetor, basta simplesmente comparar as suas posições dentro do espaço multidimensional.

Embora a eficiência nas consultas seja muito importante, a característica fundamental das bases de dados vetoriais é a sua capacidade para encontrar os vetores mais próximos da consulta, processo conhecido como pesquisa por similaridade.

## Importância da pesquisa por similaridade

Mas, por que é tão importante a pesquisa por similaridade? Para entendê-lo bem, temos de voltar ao ponto inicial: a transformação dos dados em vetores, também conhecida como embedding.

Quem se encarrega de gerar os embeddings não é a própria base de dados, mas sim um modelo de linguagem especializado, chamado modelo de embedding. Estes modelos não fazem uma simples tradução numérica dos dados, mas encapsulam a sua semântica e contexto.

![embeddings próximos semanticamente](/img/vectorstores-semantic-similarity.png){width="768"}

E aqui é onde encontramos a chave para compreender a importância deste tipo de pesquisa. As pesquisas por similaridade não só identificam elementos próximos em termos numéricos, como capturam similaridades semânticas, permitindo aos LLMs reconhecer relações profundas dentro dos dados armazenados.

Em suma, as bases de dados vetoriais não só facilitam o acesso à informação, como ampliam a capacidade dos LLMs para interpretar e aproveitar o conhecimento disponível. [O que a Stephanie teria dado para ter uma em 1986](https://www.youtube.com/watch?v=WnTKllDbu5o "input, more input!")!
