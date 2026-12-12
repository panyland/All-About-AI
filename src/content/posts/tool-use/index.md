---
title: "Tool Use"
date: 2026-12-03
order: 63
description: ""
tags: []
stage: llms-agents
draft: false
---

Tool use is a language model getting things done that it can't do by writing text, with the help of programs that the application runs for it. Such a program is called a tool. It can be a calculator, a search, or anything else that takes some input and gives a result back.

The last two notes each ended on something the model couldn't do. A [reasoning model](/posts/reasoning-models/#limits) still does every calculation with the network itself, and in [retrieval](/posts/retrieval-augmented-generation/#limits) the application searched once, and the model couldn't ask for a search of its own. Tools fix both.

## A call is just text

A language model can only do one thing, which is to write the next token. So it can't run a calculator. What it can do is write down that it wants the calculator to be run, and with what. The application reads that, runs the calculator and gives the model the result.

The example is a multiplication, $4817 \times 392$. A model can try it by [writing out steps](/posts/reasoning-models/#writing-the-steps-out), but with numbers this size there are many steps, and each one is a chance for a slip. A calculator program doesn't slip.

The [chat format](/posts/instruction-tuning/#a-conversation-as-one-text) gets two more markers. `<tool_call>` comes before a request to run a tool, and `<tool_result>` before what the tool gave back. The whole exchange is still one text:

```
<user> what is 4817 × 392 ?
<assistant> <tool_call> calculator ( 4817 × 392 ) <end>
<tool_result> 1888264
<assistant> 4817 × 392 is 1888264 . <end>
```

It comes about in four steps.

1. The model reads the question and writes its turn. The turn is not an answer. It is a tool call, the name of a tool and the input for it, and then `<end>`.
2. The application sees that the turn contains a `<tool_call>`, so it doesn't show it to the person. It runs the calculator with $4817 \times 392$ and gets 1888264.
3. The application adds a `<tool_result>` line with that number to the context, and a new `<assistant>` marker after it.
4. The application runs the model again. The model now has the result in its context, and it writes the answer.

<figure>
<div class="linear-maps single"><tool-plot label="Three boxes in a row: language model, application and calculator. Below them, the context as a list of lines, each marked with who wrote it. At the start the context has one line: user, what is 4817 × 392 ?, written by the person. Then an arrow labelled the context leads from the application to the model and an arrow labelled a tool call leads back, and a second line appears: assistant, tool call, calculator ( 4817 × 392 ), end, written by the model. Then an arrow labelled 4817 × 392 leads from the application to the calculator and an arrow labelled 1888264 leads back. A third line appears: tool result 1888264, written by the application. Then the context goes to the model again and the answer comes back, and a fourth line appears: assistant, 4817 × 392 is 1888264, end, written by the model. At the end all lines fade except the question and the answer, the two that the person is shown."></tool-plot></div>
<figcaption>One tool call. The model writes the call, the application runs the tool and adds the result to the context, and the model is run a second time to write the answer.</figcaption>
</figure>

The model was run twice, and between the two runs it did nothing. It never touched the calculator. Everything that isn't text is done by the application, and the model's part is to write a call and, later, to read a result that has appeared in its context.

The form of the call is simplified here. Real systems use a stricter layout, so that a program can read the name and the input without mistakes, but it is text all the same.

## How the model knows its tools

The model has to know that a calculator exists, what it is called and what to give it. This is written into the [system prompt](/posts/in-context-learning/#the-system-prompt-and-the-context), as one description for each tool:

```
<system> you can use these tools .
calculator ( expression ) : works out a calculation .
search ( query ) : finds notes that fit the query .
```

A description has the name of the tool, the inputs it takes, and a sentence on what it does. That is all the model ever learns about a tool. It is [in-context learning](/posts/in-context-learning/), so a new tool needs only a new description, and no training. The application can hand the same model a different set of tools in every conversation.

What does come from training is the habit. The model has to write a well-formed call at the right moment, stop, and then use the result instead of ignoring it. This is taught by [fine-tuning](/posts/instruction-tuning/#supervised-fine-tuning) on conversations that contain tool calls and their results, in the layout above. After that, the layout is as familiar to the model as a question and an answer.

## The model decides

In the calculator example the model could hardly do otherwise. The second tool shows more. It is the search from the [previous note](/posts/retrieval-augmented-generation/#the-whole-loop), which takes a text, finds the nearest chunks of the notes and returns them. There, the application ran it before every answer. Here it is a tool, and it runs only when the model calls it.

```
<user> what does mila eat ?
<assistant> <tool_call> search ( what mila eats ) <end>
<tool_result> mila is a cat and eats fish . mila sleeps on the chair .
<assistant> mila eats fish . <end>
```

The model wrote the query itself. It doesn't have to be the person's question word for word, and for a long or vague question the model can search for the part that matters. If the result doesn't hold the answer, it can call the search again with other words, which the fixed loop couldn't do.

A question that needs no search gets none:

```
<user> what is a cat ?
<assistant> a cat is an animal . <end>
```

Deciding is nothing new inside the model. After `<assistant>`, it gives every token a probability as always, and `<tool_call>` is one of the tokens. For a question about an unknown name, with a search tool described in the context, `<tool_call>` is the probable next token. For a question the model can answer from its weights, an ordinary word is.

A web search works the same way. The tool passes the query to a search engine and returns the top results as text, and this is how an assistant answers questions about things that happened after its training.

## Reading, computing and acting

Tools fall into three kinds, by what they do.

- **Reading.** The tool looks something up and brings it into the context, such as a search, a file or a web page.
- **Computing.** The tool works something out, such as a calculation or a piece of program code that the model has written and wants run.
- **Acting.** The tool changes something outside the conversation. It sends a message, saves a file or books a meeting.

The first two only add text to the context, as long as code is run in a sandbox, a closed-off computer where it can reach nothing else. A wrong call wastes a little time. The third kind is different, because a message that has been sent stays sent.

This is where it matters that the model only asks. The application runs the tools, so the application has the last word. It decides which tools the model is given at all, and before a call that acts on the world it can stop and ask the person whether to go ahead.

## The Model Context Protocol

So far the tools were part of the application. Whoever built the application also wrote the calculator and the search, their descriptions, and the code that runs them.

That doesn't scale. Every application has its own way of describing and running tools, so a tool written for one has to be written again for the next. With 5 applications and 20 tools, that is $5 \times 20 = 100$ connections to build and keep working.

The Model Context Protocol (MCP) is a shared standard for this connection. A protocol is an agreed set of messages that two programs use to talk to each other. MCP was published by Anthropic in late 2024, is open for anyone to use, and has since been taken up by the other large makers of models and by many applications.

The tools move out of the application into small programs of their own, called MCP servers. A server offers one or more tools. The application is the MCP client, and it talks to every server with the same messages. For tools, two kinds matter.

1. **Which tools do you have?** The server answers with a list, with a name, a description and the inputs for each tool. The application puts these into the model's context, as the descriptions were above.
2. **Run this call.** When the model writes a tool call, the application sends the name and the input to the server that has the tool. The server runs it and sends the result back, and the application adds it to the context.

![A diagram. On the left a large box, application, the MCP client, with a grey box inside it, language model, sees only text. On the right three purple-framed boxes one below the other: MCP server calculator, MCP server search and MCP server send_message. A purple double arrow labelled MCP connects the application with each server. A small arrow leads from each server on to what it works with: a calculator program, the notes, a mail account. Below, two lines of text. 1. The application asks each server for its tools: names, descriptions, arguments. 2. When the model writes a call, the application sends it to the right server and gets the result](./figures/mcp.svg "One application and three MCP servers. Every connection uses the same messages, so a server can be plugged into any application that speaks the protocol.")

Now each tool is written once, as a server, and each application learns the protocol once. The 5 applications and 20 tools need $5 + 20 = 25$ pieces instead of 100 connections, and any of the applications can use any of the tools. A server can run on the same computer as the application or somewhere on the internet.

A server can offer other things in the same way, such as documents to read into the context. Tools are the part that matters here.

For the model, nothing has changed. It still reads descriptions in its context and still writes a call as text. MCP lives entirely between the application and the tools, and the model never sees a single message of it. The name says what it is for, a protocol for getting things into the model's context.

## Limits

The model can call the wrong tool, or the right tool with the wrong input. It writes a call the way it writes everything, as probable text, and a call can be well-formed and still not be what the task needed. It can also get a correct result and misread it.

Every call costs a further run of the model, on a context that has grown by the call and its result. The descriptions of the tools take up room too, in every conversation, whether or not a tool is used.

A tool result is text from outside. The model reads a web page that a search brought in the same way it reads everything else in its context, so a sentence on that page that looks like an instruction may be followed as one. With a server written by someone else, the tool descriptions are text from outside too. With tools that act, this is a [real risk](/posts/ai-safety-and-alignment/#text-that-gives-orders).

And one call is one step. Many tasks take a whole series of calls, each depending on the results of the ones before, until the job is done. A model that works in such a loop is an [agent](/posts/ai-agents/).

## Summary

A tool is a program that the application runs for the model. The model asks for it by writing a tool call, the application runs the tool and adds the result to the context, and the model is run again and goes on from there. In the example, the model wrote a call to a calculator and answered with its result, 1888264, without doing the multiplication. The model knows its tools from descriptions in its context, it writes calls well because it was fine-tuned on conversations with them, and whether it calls a tool is decided by the probability of the `<tool_call>` token. Tools read, compute or act, and the application has the last word on what runs. The Model Context Protocol is a shared standard between applications and tools. Each tool is offered by a server that lists its tools and runs calls, so a tool written once works with every application.
