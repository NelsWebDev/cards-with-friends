import { Accordion, Text } from "@mantine/core";
import { useAuth, useGame } from "../hooks";
import WhiteCard from "./WhiteCard";
import { useState } from "react";
import { RoundStatus } from "../types";
import { NewHandButton, PlayCardButton } from "./RoundArea";

const MyHand = () => {
  const { myHand, currentRound, gameStarted, selectedWhiteCard, playedCards } = useGame();
  const { user } = useAuth();
  const isCardCzar = currentRound?.cardCzarId === user?.id;
  const [handState, setHandState] = useState({ isCardCzar, opened: !isCardCzar });
  const opened = handState.isCardCzar === isCardCzar ? handState.opened : !isCardCzar;
  const sittingOut = !!user && !!currentRound?.sittingOut.includes(user.id);
  const filteredHand = myHand.filter((card) => !playedCards.some((played) => played.id === card.id));
  const canPlay = !isCardCzar && !sittingOut && currentRound?.status === RoundStatus.WAITING_FOR_PLAYERS;

  if (!gameStarted) return null;

  return (
    <section className="surface hand-section">
      <Accordion value={opened ? "hand" : null} onChange={(value) => setHandState({ isCardCzar, opened: value === "hand" })}>
        <Accordion.Item value="hand">
          <Accordion.Control>
            <span className="eyebrow">YOUR CARDS</span>
            <span className="hand-title">Your hand <span className="count-badge">{filteredHand.length}</span></span>
          </Accordion.Control>
          <Accordion.Panel>
            <Text className="section-description">
              {isCardCzar ? "You're judging this round. Sit back and let the answers come in."
                : sittingOut ? "You're sitting out this round."
                  : canPlay ? `Tap a card to select it${currentRound?.blackCard.pick && currentRound.blackCard.pick > 1 ? ` · ${playedCards.length} of ${currentRound.blackCard.pick} played` : ""}, then play it.`
                    : "Your hand will be ready for the next round."}
            </Text>
            <div className="hand-actions"><PlayCardButton /><NewHandButton /></div>
            <div className="hand-grid">
              {filteredHand.map((card) => (
                <WhiteCard key={card.id} data={card} selected={selectedWhiteCard?.id === card.id}
                  disabled={!canPlay} />
              ))}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </section>
  );
};

export default MyHand;
