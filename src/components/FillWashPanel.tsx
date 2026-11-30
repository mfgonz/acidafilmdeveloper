interface Props {
  rounds: { fills: number; inversions: number }[];
  currentRound: number;
  onRoundDone: () => void;
}

export function FillWashPanel({ rounds, currentRound, onRoundDone }: Props) {
  const round = rounds[currentRound];
  if (!round) return null;

  return (
    <div className="fill-wash">
      <p className="fill-wash__progress ac-label">
        [ Round {currentRound + 1} / {rounds.length} ]
      </p>
      <p className="fill-wash__instruction">
        Fill the tank with water at process temperature, invert {round.inversions} times, then empty.
      </p>
      <button type="button" className="btn btn--primary btn--big" onClick={onRoundDone}>
        Round done
      </button>
    </div>
  );
}
