declare global {
  interface Window {
    puter: {
      ai: {
        chat: (
          messages: string | Array<{ role: string; content: string }>,
          options?: {
            model?: string;
            stream?: boolean;
          }
        ) => Promise<any>;
      };
    };
  }
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function streamPuterChat(
  messages: ChatMessage[],
  onChunk: (chunk: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    if (!window.puter?.ai?.chat) {
      throw new Error("Puter.ai not loaded");
    }

    const response = await window.puter.ai.chat(messages, {
      model: "gpt-4o",
      stream: true,
    });

    if (response && typeof response[Symbol.asyncIterator] === "function") {
      for await (const chunk of response) {
        if (chunk?.text) {
          onChunk(chunk.text);
        }
      }
    } else if (response?.message?.content) {
      onChunk(response.message.content);
    } else if (typeof response === "string") {
      onChunk(response);
    }

    onComplete();
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}

export async function chatWithPuter(
  messages: ChatMessage[]
): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error("Puter.ai not loaded");
  }

  const response = await window.puter.ai.chat(messages, {
    model: "gpt-4o",
  });

  if (response?.message?.content) {
    return response.message.content;
  } else if (typeof response === "string") {
    return response;
  }

  throw new Error("Unexpected response format");
}
