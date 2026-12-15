import { Image } from "@mantine/core";
import classes from "../styles/WhiteCard.module.css";
import { useGame } from "../hooks";
import { WhiteCard as TWhiteCard, User } from "@repo/shared/types";

const apiBase = (import.meta.env.VITE_GRAPHQL_URL || "/api/graphql").replace(/\/graphql\/?$/, "");

type WhiteCardProps = {
  data: TWhiteCard;
  animate?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  ownerId?: User["id"];
};

const WhiteCard = ({ data, onClick, disabled, selected = false, ownerId }: WhiteCardProps) => {
  const { selectedWhiteCard, setSelectedWhiteCard, players } = useGame();
  const owner = players.find((player) => player.id === ownerId);
  const url = data.text.startsWith("[img]") ? data.text.trim().replace("[img]", "").replace("[/img]", "") : undefined;

  return (
    <button
      type="button"
      className={`${classes.whiteCard} ${selected ? classes.selected : ""}`}
      disabled={disabled}
      aria-pressed={!disabled ? selected : undefined}
      onClick={() => {
        setSelectedWhiteCard(selectedWhiteCard?.id === data.id ? undefined : data);
        onClick?.();
      }}
    >
      {owner && <span className={classes.owner}>{owner.username}</span>}
      {url ? <Image src={`${apiBase}/card-image?url=${encodeURIComponent(url)}`} alt="Card image" className={classes.image} />
        : <span>{data.text || (data.isCustom ? "Write your own answer..." : "")}</span>}
    </button>
  );
};

export default WhiteCard;
