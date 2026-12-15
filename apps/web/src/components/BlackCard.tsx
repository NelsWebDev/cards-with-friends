import { IconThumbDown, IconThumbDownFilled, IconX } from "@tabler/icons-react";
import { useAuth, useGame } from "../hooks";
import { RoundStatus } from "../types";

const BlackCard = () => {
    const { user } = useAuth();
    const { currentRound, players, skipBlackCard, voteToSkipBlackCard } = useGame();
    const isCzar = currentRound?.cardCzarId === user?.id;
    const skipVotes = Object.values(currentRound?.votesToSkip ?? {}).filter(Boolean).length;
    const totalVoters = Math.max(players.length - 1, 0);
    const iVotedToSkip = !!user && !!currentRound?.votesToSkip[user.id];
    const canVoteToSkip = currentRound?.status === RoundStatus.WAITING_FOR_PLAYERS
        && !!user && !currentRound.sittingOut.includes(user.id);

    return (
        <article className="black-card">
            <div className="black-card-top">
                <span>THE PROMPT</span>
                {(isCzar || canVoteToSkip) && <button
                    className="black-card-skip"
                    aria-label={isCzar ? "Skip prompt" : iVotedToSkip ? "Remove skip vote" : "Vote to skip prompt"}
                    onClick={() => isCzar ? skipBlackCard() : voteToSkipBlackCard(!iVotedToSkip)}
                >
                    {isCzar ? <IconX size={19} /> : iVotedToSkip ? <IconThumbDownFilled size={19} /> : <IconThumbDown size={19} />}
                </button>}
            </div>
            <p className="black-card-text">{currentRound?.blackCard.text}</p>
            <div className="black-card-bottom">
                <span>Pick {currentRound?.blackCard.pick}{currentRound?.status === RoundStatus.WAITING_FOR_PLAYERS && skipVotes > 0 && ` · ${skipVotes}/${totalVoters} skip votes`}</span>
            </div>
        </article>
    );
};

export default BlackCard;
