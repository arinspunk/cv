---
id: prompt-contexto-memoria
lang: es
url: /blog/prompt-contexto-memoria.html
title: "Prompt, Contexto y memoria"
description: "Los tres pilares fundamentales de cualquier interacción con modelos de lenguaje IA."
image: /img/prompt-contexto-memoria-og.jpg
date: 2025-06-25
---

Empecé a usar IA en mi trabajo como desarrollador de software hace algo más de 2 años. [Con ChatGPT y de manera tosca](https://xulioze.com/blog/construir-pwa-con-chatgpt.html "Mi experiencia inicial con ChatGPT para construir una PWA"), igual que la mayoría, imagino 😅

A lo largo de este tiempo [refiné mi conversación con LLMs](https://xulioze.com/blog/como-hablar-con-chatgpt.html "Guía sobre cómo comunicarse efectivamente con ChatGPT"), comencé a usar asistentes de código (GitHub Copilot) y después asistentes con agentes (Cursor) e incluso desarrollé sistemas de agentes con frameworks como CrewAI. Pero no ha sido hasta ahora que he entendido de forma clara que cualquier interacción con modelos de lenguaje, [no importa que herramienta usemos](https://xulioze.com/blog/desarrollo-con-ia.html "Reflexiones sobre el desarrollo de software con inteligencia artificial"), se resume en tres puntos fundamentales: prompt, contexto y memoria.

## Prompt

A través del prompt creamos el experto que necesitamos para una determinada tarea, le indicamos qué hay que hacer y también qué no hay que hacer. Es el medio del que disponemos para alcanzar el resultado deseado.

Para escribir el prompt adecuado para cada tarea, tenemos la [ingeniería de prompts](https://www.promptingguide.ai/es "Guía completa de ingeniería de prompts"). Conocer sus principales técnicas es importante, pero lo que de verdad hace que mejoremos, es la práctica continua con los LLMs, nuestra conversación con la IA.

## Contexto

Los grandes modelos de lenguaje disponen de un vasto conocimiento, pero para determinadas tareas este no es suficiente. Proporcionarle contexto adicional se convierte en una necesidad ineludible.

Para dar contexto disponemos de diferentes vías, desde la simple inclusión de información relevante en el prompt, pasando por añadir documentos de referencia hasta [el uso de MCPs](https://www.anthropic.com/news/model-context-protocol "MCP explicado por Anthropic") que permiten a los LLMs acceder al contenido de múltiples plataformas (Jira, Drive, etc.) y herramientas ([Figma](https://xulioze.com/blog/claude-talk-to-figma-mcp.html "Cómo hacer que Claude se comunique con Figma usando MCP"), Draw.io, etc.).

## Memoria

Los LLMs tienen la capacidad de recordar nuestras conversaciones, pero esta memoria tiene un límite ([límite de la ventana de contexto](https://www.ibm.com/es-es/think/topics/context-window "Explicación sobre el límite de la ventana de contexto en LLMs")). Cuanto más compleja es la tarea a desarrollar, con mayor probabilidad superamos este límite y más necesario se hace extender la memoria del LLM.

Existen diferenetes técnicas para ampliar la memoria de los LLMs, algunas bastante sofisticadas como el uso de bases de datos clásicas y [vectoriales](https://xulioze.com/blog/bases-datos-vectoriales-introduccion.html "Introducción a las bases de datos vectoriales"), pero la forma más sencilla de hacerlo es introduciendo en nuestras rutinas estrategias de [contexto/memoria extendida](https://xulioze.com/blog/contexto-extendido.html "Estrategias para extender el contexto y memoria de los LLMs").

![Frank y el robot hablando](/img/prompt-contexto-memoria.jpg){width="900" height="383"}

## En perspectiva

Prompt, contexto y memoria. Es decir, las instrucciones correctas para lograr el objetivo deseado, la información necesaria para entender el proyecto y su objetivo, y el registro del trabajo completado (cuándo, cómo, dónde y por qué).

Si lo piensas por un momento, no es muy diferente de lo que los humanos necesitamos para desarrollar cualquier tarea compleja. Realmente cada vez que profundizamos en el uso de la IA nos encontramos con situaciones en las que vemos un paralelismo claro entre la forma en que los LLMs trabajan y la nuestra. No en vano estamos entrando en una era donde ya no "hablamos" con las máquinas a través de código, sino que hablamos con las máquinas de forma natural. [Algo que Frank ya descubrió hace más de 10 años](https://www.youtube.com/watch?v=YBPOguI-AFI&ab_channel=ChandanDatta "Conversación de Frank con su robot") 😎🤖.
