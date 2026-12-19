import {
  isReply,
  type AIResponse
} from "@/lib/ai-assistant";

export type Turn = {
  id: string;
  question: string;
  time: string;
  reply: AIResponse;
};

export type Chat = {
  id: string;
  turns: Turn[];
};

export function readChats(key: string): Chat[] {
  try {
    const chats: Chat[] = JSON.parse(
      sessionStorage.getItem(key) ?? "[]"
    );

    if (!Array.isArray(chats)) {
      return [];
    }

    return chats
      .filter(
        (chat) =>
          chat &&
          typeof chat.id === "string" &&
          Array.isArray(chat.turns) &&
          chat.turns.length > 0 &&
          chat.turns.length <= 15 &&
          chat.turns.every(
            (turn) =>
              turn &&
              typeof turn.id === "string" &&
              typeof turn.time === "string" &&
              typeof turn.question === "string" &&
              isReply(turn.reply)
          )
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function saveChats(
  key: string,
  chats: Chat[]
) {
  try {
    if (chats.length) {
      sessionStorage.setItem(
        key,
        JSON.stringify(chats)
      );
    } else {
      sessionStorage.removeItem(key);
    }

    return true;
  } catch {
    return false;
  }
}

export function addTurn(
  chats: Chat[],
  id: string,
  turn: Turn
): Chat[] {
  const past =
    chats.find((chat) => chat.id === id)
      ?.turns ?? [];

  return [
    {
      id,
      turns: [...past, turn].slice(-15)
    },
    ...chats.filter((chat) => chat.id !== id)
  ].slice(0, 5);
}