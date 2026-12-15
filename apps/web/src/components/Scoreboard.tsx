import { Accordion } from "@mantine/core";
import { useGame } from "../hooks";
import { GameRound, RoundStatus, User } from "../types";

const getPlayerState = (player: User, currentRound?: GameRound) => {
  if (currentRound?.status === RoundStatus.SHOWING_WINNER && currentRound.winnerId === player.id) return "Winner!";
  if (player.isCardCzar && currentRound?.status !== RoundStatus.SHOWING_WINNER) {
    return currentRound?.status === RoundStatus.SELECTING_WINNER ? "Choosing" : "Card Czar";
  }
  if (currentRound?.status === RoundStatus.WAITING_FOR_PLAYERS) {
    if (currentRound.sittingOut.includes(player.id)) return "Sitting out";
    return player.id in currentRound.plays ? "Played" : "Choosing";
  }
  return "";
};

const Scoreboard = () => {
  const { players, currentRound } = useGame();

  return (
    <aside className="surface scoreboard">
      <Accordion defaultValue="scoreboard">
        <Accordion.Item value="scoreboard">
          <Accordion.Control>
            <span className="eyebrow">WHO'S PLAYING</span>
            <span className="hand-title">Scoreboard <span className="count-badge">{players.length}</span></span>
          </Accordion.Control>
          <Accordion.Panel>
            {players.length === 0 && <p className="score-empty">Waiting for players to join.</p>}
            <div className="player-list">
              {players.map((player, index) => (
                <div className="player-row" key={player.id}>
                  <span className="player-avatar">{player.username.charAt(0).toUpperCase() || index + 1}</span>
                  <span className="player-details"><strong>{player.username}</strong><small>{getPlayerState(player, currentRound)}</small></span>
                  <span className="player-points"><strong>{player.points}</strong><small>PTS</small></span>
                </div>
              ))}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </aside>
  );
};

export default Scoreboard;
