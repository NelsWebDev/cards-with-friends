import { useState } from "react";
import { Button, Text, Title, Stack } from "@mantine/core";
import { useAuth, useGame, useModal } from "../hooks";
import SettingsPane from "./SettingsPane";
import BlackCard from "./BlackCard";
import { RoundStatus } from "../types";
import WhiteCard from "./WhiteCard";

const RoundArea = () => {
    const { gameStarted, currentRound, isCardCzar, selectedWhiteCard, players } = useGame();

    if (!gameStarted) {
        return (
            <section className="surface lobby">
                <span className="eyebrow">THE LOBBY</span>
                <Title order={1}>Your game, your rules.</Title>
                <Text className="section-description">Set the table, add your decks, and invite your friends. When everyone is ready, start the game.</Text>
                <SettingsPane />
            </section>
        );
    }

    const czar = players.find((player) => player.id === currentRound?.cardCzarId);
    return (
        <section className="round-section">
            <div className="section-heading">
                <div>
                    <span className="eyebrow">GAME IN PROGRESS</span>
                    <Title order={1}>The table</Title>
                </div>
                <div className="czar-badge">{isCardCzar ? "You're the Card Czar" : `Card Czar: ${czar?.username ?? "—"}`}</div>
            </div>
            <div className="table-layout">
                <BlackCard />
                <div className="table-plays">
                    <div className="subsection-heading">
                        <div>
                            <span className="eyebrow">THIS ROUND</span>
                            <Title order={2}>Cards on the table</Title>
                        </div>
                        <span className="count-badge">{Object.keys(currentRound?.plays ?? {}).length} played</span>
                    </div>
                    <Text className="section-description">
                        {currentRound?.status === RoundStatus.WAITING_FOR_PLAYERS
                            ? "Waiting for everyone to play their cards."
                            : currentRound?.status === RoundStatus.SELECTING_WINNER
                                ? isCardCzar ? "Pick your favorite answer, then choose the winner." : "The Card Czar is choosing a winner."
                                : "The winner is in!"}
                    </Text>
                    <div className="plays-grid">
                        {currentRound && Object.entries(currentRound.plays).map(([userId, cards]) => (
                            <div className="play-group" key={userId}>
                                {cards.length === 0 ? <div className="card-placeholder">Card played</div> : cards.map((card) => (
                                    <WhiteCard
                                        ownerId={currentRound.status === RoundStatus.SHOWING_WINNER ? userId : undefined}
                                        key={card.id}
                                        data={card}
                                        selected={(selectedWhiteCard?.id === card.id && isCardCzar) || currentRound.winnerId === userId}
                                        disabled={!isCardCzar || currentRound.status !== RoundStatus.SELECTING_WINNER}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                    <div className="table-actions"><SelectWinnerButton /><ShareToDiscordButton /></div>
                </div>
            </div>
        </section>
    );
};

const SelectWinnerButton = () => {
    const { user } = useAuth();
    const { currentRound, selectedWhiteCard, pickWinner } = useGame();

    if (user?.id !== currentRound?.cardCzarId) return null;
    if (currentRound?.status !== RoundStatus.SELECTING_WINNER) return null;

    return (
        <Button
            size="md"
            disabled={!selectedWhiteCard}
            onClick={() => {
                if (selectedWhiteCard) {
                    pickWinner(selectedWhiteCard.id);
                }
            }}
            c="white"
        >
            Select Winner
        </Button>
    );
};

const ShareToDiscordButton = () => {
    const { currentRound, shareRoundToDiscord } = useGame();
    const [sharedRoundId, setSharedRoundId] = useState<string>();
    const [loading, setLoading] = useState(false);

    if (currentRound?.status !== RoundStatus.SHOWING_WINNER) return null;
    // Rounds won automatically (everyone else sat out) have no cards to share.
    if (!Object.values(currentRound.plays).some((cards) => cards.length > 0)) return null;

    return (
        <Button
            size="md"
            loading={loading}
            disabled={sharedRoundId === currentRound.id}
            onClick={async () => {
                setLoading(true);
                if (await shareRoundToDiscord()) setSharedRoundId(currentRound.id);
                setLoading(false);
            }}
            c="white"
        >
            {sharedRoundId === currentRound.id ? "Shared to Discord" : "Share to Discord"}
        </Button>
    );
};

export const PlayCardButton = () => {
    const {
        selectedWhiteCard,
        playSelectedCard,
        undoPlay,
        isCardCzar,
        currentRound,
        playedCards,
    } = useGame();
    
    
    if (isCardCzar || currentRound?.status !== RoundStatus.WAITING_FOR_PLAYERS) return null;
    
    if(playedCards.length === currentRound.blackCard.pick) {
        return (
            <Button
                size="md"
            style={{ flex: 1 }}
                onClick={undoPlay}
                c="white"
            >
                Undo
            </Button>
        )
    }
    return (
        <Button
            size="md"
            style={{ flex: 1 }}
            disabled={!selectedWhiteCard}
            onClick={playSelectedCard}
            c="white"
        >
            Play Card
        </Button>
    );
};

export default RoundArea;

export const NewHandButton = () => {
    const { isCardCzar, currentRound, players, playedCards, requestNewHand } = useGame();
    const { user } = useAuth();
    const { showModal, closeModal } = useModal();

    if (!user || isCardCzar || currentRound?.status !== RoundStatus.WAITING_FOR_PLAYERS) return null;
    if (currentRound.sittingOut.includes(user.id)) {
        return <Text ta="center" size="sm"
            style={{ flex: 1 }}>You are sitting out this round</Text>;
    }

    const remaining = players.find((p) => p.id === user.id)?.newHandsRemaining ?? 0;
    if (remaining <= 0) return null;
    const hasPlayed = playedCards.length > 0 || user.id in currentRound.plays;
    const confirm = () => showModal({
        title: "Get a new hand?",
        element: (
            <Stack>
                <Text>
                    You will lose all of your current cards in exchange for an entirely new
                    hand and can still play this round. This cannot be undone. You have {remaining} new
                    hand{remaining === 1 ? "" : "s"} left this game.
                </Text>
                <Button color="red" onClick={() => { closeModal(); requestNewHand(); }}>
                    Get new hand
                </Button>
                <Button variant="default" onClick={closeModal}>Cancel</Button>
            </Stack>
        ),
    });

    return (
        <Button
            size="md"
            style={{ flex: 1 }}
            c="white"
            disabled={hasPlayed}
            onClick={confirm}
        >
            New Hand ({remaining} left)
        </Button>
    );
};
