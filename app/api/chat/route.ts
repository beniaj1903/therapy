import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { db } from "@/lib/db";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, threadId, learningResourceId } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Si hay un threadId existente, usarlo. Si no, crear uno nuevo
    let openaiThreadId = threadId;
    let dbThread = null;

    if (threadId) {
      // Buscar el thread en la base de datos
      dbThread = await db.chatThread.findUnique({
        where: { threadId },
      });
    }

    if (!dbThread) {
      // Crear un nuevo thread en OpenAI
      const thread = await openai.beta.threads.create();
      openaiThreadId = thread.id;

      // Crear el thread en la base de datos
      dbThread = await db.chatThread.create({
        data: {
          threadId: thread.id,
          title: message.substring(0, 50),
          learningResourceId: learningResourceId || null,
        },
      });
    }

    // Agregar el mensaje del usuario al thread
    await openai.beta.threads.messages.create(openaiThreadId, {
      role: "user",
      content: message,
    });

    // Guardar el mensaje del usuario en la base de datos
    await db.chatMessage.create({
      data: {
        chatThreadId: dbThread.id,
        role: "user",
        content: message,
      },
    });

    // Crear un run con el asistente
    const run = await openai.beta.threads.runs.create(openaiThreadId, {
      assistant_id: process.env.OPENAI_ASSISTANT_ID!,
    });

    // Esperar a que el run se complete
    let runStatus = await openai.beta.threads.runs.retrieve(run.id, {
      thread_id: openaiThreadId,
    });

    while (runStatus.status !== "completed") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      runStatus = await openai.beta.threads.runs.retrieve(run.id, {
        thread_id: openaiThreadId,
      });

      if (runStatus.status === "failed" || runStatus.status === "cancelled") {
        throw new Error(`Run ${runStatus.status}: ${runStatus.last_error}`);
      }
    }

    // Obtener los mensajes del thread
    const messages = await openai.beta.threads.messages.list(openaiThreadId);
    const latestMessage = messages.data[0];

    // Extraer el contenido del mensaje
    let assistantResponse = "";
    if (latestMessage.content[0].type === "text") {
      assistantResponse = latestMessage.content[0].text.value;
    }

    // Guardar la respuesta del asistente en la base de datos
    await db.chatMessage.create({
      data: {
        chatThreadId: dbThread.id,
        role: "assistant",
        content: assistantResponse,
      },
    });

    return NextResponse.json({
      threadId: openaiThreadId,
      message: assistantResponse,
      dbThreadId: dbThread.id,
    });
  } catch (error) {
    console.error("Error in chat API:", error);
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}

// GET endpoint para obtener el historial de un thread
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const threadId = searchParams.get("threadId");

    if (!threadId) {
      return NextResponse.json(
        { error: "Thread ID is required" },
        { status: 400 }
      );
    }

    const thread = await db.chatThread.findUnique({
      where: { threadId },
      include: {
        messages: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    if (!thread) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 });
    }

    return NextResponse.json(thread);
  } catch (error) {
    console.error("Error fetching thread:", error);
    return NextResponse.json(
      { error: "Failed to fetch thread" },
      { status: 500 }
    );
  }
}
