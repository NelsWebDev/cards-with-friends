import { useState } from "react";
import { Button, Group, Modal, NativeSelect, Text } from "@mantine/core";
import App from "../App";
import { AuthServiceContext, GameServiceContext, ModalServiceContext } from "../providers/Contexts";
import { RoundStatus } from "../types";
import type { AuthService, GameRound, GameService, ModalService, Rules, ShowModalProps, WhiteCard } from "../types";
import { makePlayers, makeRound, previewBlackCard, previewDecks, previewHand, previewRules } from "./fixtures";
import type { Role, Scenario } from "./fixtures";

export default function LayoutPreview() {
  const [scenario, setScenario] = useState<Scenario>("waiting");
  const [role, setRole] = useState<Role>("player");
  const [playerCount, setPlayerCount] = useState(4);
  const [revision, setRevision] = useState(0);
  const effectiveRole = playerCount === 1 ? "czar" : role;
  const fixturePlayers = makePlayers(playerCount);
  const fixtureRound = makeRound(scenario, effectiveRole, fixturePlayers);
  const fixtureKey = JSON.stringify([scenario, effectiveRole, revision, fixturePlayers, previewHand, previewBlackCard, previewDecks, previewRules, fixtureRound]);

  return (
    <>
      <details style={{ padding: "10px 24px", background: "#28324a", color: "white" }} open>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>Layout preview (local only)</summary>
        <Group align="end" mt="sm">
          <NativeSelect label="Scenario" value={scenario}
            onChange={(event) => setScenario(event.currentTarget.value as Scenario)}
            data={[
              { value: "lobby", label: "Lobby" },
              { value: "waiting", label: "Waiting for players" },
              { value: "selecting", label: "Selecting a winner" },
              { value: "winner", label: "Winner" },
            ]} />
          <NativeSelect label="Players" value={playerCount.toString()}
            onChange={(event) => setPlayerCount(Number(event.currentTarget.value))}
            data={Array.from({ length: 20 }, (_, index) => String(index + 1))} />
          <NativeSelect label="View as" value={effectiveRole} disabled={playerCount === 1}
            onChange={(event) => setRole(event.currentTarget.value as Role)}
            data={[{ value: "player", label: "Player" }, { value: "czar", label: "Card Czar" }]} />
          <Button variant="light" onClick={() => setRevision((value) => value + 1)}>Reset preview</Button>
        </Group>
        <Text size="xs" mt="xs">Edit apps/web/src/preview/fixtures.ts to change the sample data. One-player previews use the Card Czar view. Collapse this panel to inspect the layout.</Text>
      </details>
      <PreviewGame key={fixtureKey} scenario={scenario} role={effectiveRole} playerCount={playerCount} />
    </>
  );
}

function PreviewGame({ scenario, role, playerCount }: { scenario: Scenario; role: Role; playerCount: number }) {
  const [round, setRound] = useState<GameRound | undefined>(() => makeRound(scenario, role, makePlayers(playerCount)));
  const [players, setPlayers] = useState(() => makePlayers(playerCount).map((player) => ({
    ...player, isCardCzar: player.id === round?.cardCzarId,
  })));
  const [hand, setHand] = useState<WhiteCard[]>(() => [...previewHand]);
  const [selected, setSelected] = useState<WhiteCard>();
  const [played, setPlayed] = useState<WhiteCard[]>([]);
  const [rules, setRules] = useState<Rules>(() => ({ ...previewRules }));
  const [decks, setDecks] = useState(() => [...previewDecks]);
  const [modal, setModal] = useState<ShowModalProps>();
  const user = players.find((player) => player.id === "you");

  const unavailable = () => setModal({ title: "Layout preview", message: "This action requires the game server and is not available in layout preview." });
  const changePlayer = (changes: Partial<NonNullable<typeof user>>) =>
    setPlayers((current) => current.map((player) => player.id === "you" ? { ...player, ...changes } : player));
  const kickPlayer = (id: string) => setPlayers((current) => current.filter((player) => player.id !== id));
  const auth: AuthService = {
    user, isAuthenticated: true, isAuthenticating: false, errorMessage: "", disconnected: false,
    usernameTaken: false, login: unavailable, logout: unavailable, reconnect: unavailable,
    chooseUsername: (username) => changePlayer({ username }), kickPlayer,
    updateUsername: async (username) => { changePlayer({ username }); return undefined; },
    updateDiscordName: async (discordName) => { changePlayer({ discordName }); return undefined; },
  };
  const modalService: ModalService = {
    isModalOpen: !!modal, showModal: setModal, closeModal: () => setModal(undefined),
  };
  const game: GameService = {
    players, rules, cardDecks: decks, allDecks: previewDecks, myHand: hand,
    currentRound: round, currentBlackCard: round?.blackCard, gameStarted: !!round,
    isCardCzar: round?.cardCzarId === "you", selectedWhiteCard: selected, playedCards: played,
    setSelectedWhiteCard: setSelected,
    setRules: (changes) => setRules((current) => ({ ...current, ...changes })),
    setRule: (key, value) => setRules((current) => ({ ...current, [key]: value })),
    addDeck: (id) => setDecks((current) => [...current, ...previewDecks.filter((deck) => deck.id === id && !current.some((item) => item.id === id))]),
    removeDeck: (id) => setDecks((current) => current.filter((deck) => deck.id !== id)),
    importDeck: async () => { unavailable(); return undefined; },
    startGame: () => {
      const nextRound = makeRound("waiting", role, players);
      setRound(nextRound);
      setPlayers((current) => current.map((player) => ({ ...player, isCardCzar: player.id === nextRound?.cardCzarId })));
    },
    endGame: () => { setRound(undefined); setPlayed([]); setSelected(undefined); },
    kickPlayer,
    playSelectedCard: () => {
      if (!selected || !round || round.status !== RoundStatus.WAITING_FOR_PLAYERS) return;
      const cards = [...played, selected];
      setPlayed(cards);
      setSelected(undefined);
      setRound({ ...round, plays: { ...round.plays, you: cards } });
    },
    undoPlay: () => {
      setPlayed([]);
      setSelected(undefined);
      setRound((current) => {
        if (!current) return current;
        const plays = { ...current.plays };
        delete plays.you;
        return { ...current, plays };
      });
    },
    requestNewHand: () => {
      setHand([...previewHand].reverse());
      setSelected(undefined);
      changePlayer({ newHandsRemaining: Math.max(0, (user?.newHandsRemaining ?? 0) - 1) });
    },
    pickWinner: (cardId) => {
      setRound((current) => {
        if (!current) return current;
        const winnerId = Object.entries(current.plays).find(([, cards]) => cards.some((card) => card.id === cardId))?.[0];
        return winnerId ? { ...current, winnerId, status: RoundStatus.SHOWING_WINNER } : current;
      });
      setSelected(undefined);
    },
    skipBlackCard: unavailable,
    shareRoundToDiscord: async () => { unavailable(); return false; },
    voteToSkipBlackCard: (vote) => setRound((current) => current && ({ ...current, votesToSkip: { ...current.votesToSkip, you: vote } })),
  };

  return (
    <AuthServiceContext.Provider value={auth}>
      <ModalServiceContext.Provider value={modalService}>
        <GameServiceContext.Provider value={game}>
          <App notifications={false} />
          <Modal opened={!!modal} onClose={() => setModal(undefined)} title={modal?.title ?? "Message"}
            withCloseButton={modal?.canClose !== false} closeOnClickOutside={modal?.canClose !== false} centered>
            {modal && "message" in modal && <Text>{modal.message}</Text>}
            {modal && "element" in modal && modal.element}
          </Modal>
        </GameServiceContext.Provider>
      </ModalServiceContext.Provider>
    </AuthServiceContext.Provider>
  );
}
