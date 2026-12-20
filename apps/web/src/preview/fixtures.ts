import { CardState, DEFAULT_RULES, RoundStatus } from "../types";
import type { BlackCard, CardDeck, GameRound, Rules, User, WhiteCard } from "../types";

// Edit these fixtures to preview different content; Vite reloads the preview on save.
const timestamp = new Date("2025-01-01T00:00:00Z");
const card = (id: string, text: string): WhiteCard => ({
  id, text, deckIds: ["preview-deck"], isCustom: false,
  state: CardState.AVAILABLE, createdAt: timestamp, updatedAt: timestamp,
});

export const previewPlayers: User[] = [
  { id: "you", username: "You", isActive: true, points: 2, isCardCzar: false, newHandsRemaining: 2 },
  { id: "alex", username: "Alex", isActive: true, points: 4, isCardCzar: false, newHandsRemaining: 1 },
  { id: "sam", username: "Sam", isActive: true, points: 1, isCardCzar: false, newHandsRemaining: 0 },
  { id: "jordan", username: "Jordan", isActive: true, points: 3, isCardCzar: false, newHandsRemaining: 1 },
];

export const previewHand: WhiteCard[] = [
  card("hand-1", "A very enthusiastic houseplant."),
  card("hand-2", "An unexpected plot twist."),
  card("hand-3", "The world's smallest parade."),
  card("hand-4", "A suspiciously specific instruction manual."),
  card("hand-5", "A dramatic pause."),
  card("hand-6", "One more cup of coffee."),
  card("hand-7", "A masterpiece made entirely of cheese."),
  card("hand-8", "An extremely long answer that wraps onto several lines to help test how cards handle larger amounts of text."),
  card("hand-9", "A tiny umbrella."),
  card("hand-10", "The last slice of pizza."),
];

export const previewBlackCard: BlackCard = {
  id: "prompt", deckIds: ["preview-deck"], text: "The secret ingredient was always ____.",
  pick: 1, state: CardState.IN_USE, createdAt: timestamp, updatedAt: timestamp,
};

export const previewDecks: CardDeck[] = [{
  id: "preview-deck", name: "Layout preview deck", description: "Sample cards",
  numberOfWhiteCards: 100, numberOfBlackCards: 50, cahOfficial: false,
  createdAt: timestamp, updatedAt: timestamp,
}];

export const previewRules: Rules = { ...DEFAULT_RULES, newHandsPerGame: 2 };

export type Scenario = "lobby" | "waiting" | "selecting" | "winner";
export type Role = "player" | "czar";

export function makePlayers(count: number): User[] {
  return Array.from({ length: count }, (_, index) => previewPlayers[index] ?? {
    id: `preview-player-${index + 1}`,
    username: `Player ${index + 1}`,
    isActive: true,
    points: 0,
    isCardCzar: false,
    newHandsRemaining: 0,
  });
}

export function makeRound(scenario: Scenario, role: Role, players: User[]): GameRound | undefined {
  if (scenario === "lobby") return undefined;
  const cardCzarId = role === "czar" ? "you" : (players.find((player) => player.id !== "you")?.id ?? "you");
  const answerTexts = ["A very confident pigeon.", "A surprise dance party.", "A questionable life choice."];
  const answerPlayers = players.filter((player) => player.id !== cardCzarId);
  const answers = Object.fromEntries(answerPlayers.map((player, index) => [
    player.id, [card(`play-${player.id}`, answerTexts[index % answerTexts.length])],
  ]));
  const plays = scenario === "waiting"
    ? Object.fromEntries(answerPlayers.filter((player) => player.id !== "you").slice(0, 1).map((player) => [player.id, []]))
    : answers;
  const winnerId = answerPlayers.find((player) => player.id === "sam")?.id ?? answerPlayers[0]?.id;
  return {
    id: "preview-round", blackCard: previewBlackCard, cardCzarId, plays,
    status: scenario === "waiting" ? RoundStatus.WAITING_FOR_PLAYERS
      : scenario === "selecting" ? RoundStatus.SELECTING_WINNER : RoundStatus.SHOWING_WINNER,
    ...(scenario === "winner" && winnerId ? { winnerId } : {}),
    votesToSkip: {}, sittingOut: [],
  };
}
