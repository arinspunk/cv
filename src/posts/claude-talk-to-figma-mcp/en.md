---
id: claude-talk-to-figma-mcp
lang: en
url: /en/blog/claude-talk-to-figma-mcp.html
title: "Claude Talk to Figma, my first MCP server"
description: "My experience creating an MCP server that connects Claude with Figma, allowing AI to directly interact with UX/UI designs."
image: /img/claude-talk-to-figma-metas.jpg
date: 2025-04-08
---

![Theodore thinking](/img/claude-talk-to-figma-metas.jpg){width="768"}

Last week [Marc](https://www.linkedin.com/in/marc-wabnitz-0135ba24/ "LinkedIn profile"), a colleague from the amazing UX/UI team at [Making Science](https://www.makingscience.es/ "AI Powered Digital Acceleration"), shared with us an MCP server to connect Cursor to Figma and provide its agents with the ability not only to view designs in Figma, but also to manipulate them 😳

The MCP was [Cursor Talk to Figma](https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp "project repository"), by [Sunny Lazuardi](https://sonnylab.framer.website/ "personal page"). If you're looking for a way to connect Cursor with Figma, look no further, this is your MCP 👌🏻

Since I have a Cursor license, I told him I could install it and do a test with them. The test went well, it was actually quite surprising to see Cursor's agent take control of Figma and modify a design, but shortly after I began to wonder if this was the right way for the UX/UI team to introduce AI into their workflow, mainly because Cursor is a tool focused on code development.

Reviewing the MCP code, I saw that perhaps it could be adapted for use in Claude Desktop, since my UX/UI colleagues have licenses for this tool. The truth is that the original could already connect to Claude, but the way to do it wasn't obvious and wasn't described in the documentation, so with the aim of tinkering a bit and learning how an MCP server works from the inside, I got to work:

1. I wrote [a script to configure Claude automatically](https://github.com/arinspunk/claude-talk-to-figma-mcp/blob/main/scripts/configure-claude.js "code on GitHub") by running a command via terminal: `bun run configure-claude`.
2. [Extended the socket features](https://github.com/arinspunk/claude-talk-to-figma-mcp/commit/9de571d6bff9ea552b2a22cb2ca0b89f0108853c#diff-8d97fde957b1b60105e210d02f027f6a1babb3f5521e88d87d888171763bf08e "commit of changes"):
   1. Improved logging
   2. Creation of status endpoint `/status`
   3. Channel system to allow different clients to join specific channels
   4. Inclusion of statistics for each channel
3. [Added tests](https://github.com/arinspunk/claude-talk-to-figma-mcp/blob/main/TESTING.md "test documentation on GitHub") to verify correct project integration.
4. Wrote a [README.md](https://github.com/arinspunk/claude-talk-to-figma-mcp/blob/main/readme.md "project documentation") with documentation now oriented toward its use in Claude.
5. Published the MCP server as an [npm package](https://www.npmjs.com/package/claude-talk-to-figma-mcp "package page on NPM").
6. Published the project on GitHub...

And voilà, my first MCP server: [Claude Talk To Figma MCP](https://github.com/arinspunk/claude-talk-to-figma-mcp "project repository") 🥳

## Update, April 11

After a few days of testing, the UX/UI team detected that in the initial collection of tools for modifying designs, some important ones were missing such as auto layout (layoutMode, paddingTop, paddingBottom, etc.), typography control (fontName, fontSize, fontWeight, etc.) or shape creation (createEllipse, createPolygon, createStar, etc.), so we are currently adding them little by little. You can follow the progress in [the project's changelog](https://github.com/arinspunk/claude-talk-to-figma-mcp/blob/main/CHANGELOG.md "visit the changelog in GitHub").
