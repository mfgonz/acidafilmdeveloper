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
      <p className="fill-wash__progress">
        Round {currentRound + 1} of {rounds.length}
      </p>
      <p className="fill-wash__instruction">
        Fill the tank with water at process temperature, invert <strong>{round.inversions}×</strong>, then empty.
      </p>
      <button type="button" className="btn btn--primary btn--big" onClick={onRoundDone}>
        Round Done
      </button>
    </div>
  );
}
