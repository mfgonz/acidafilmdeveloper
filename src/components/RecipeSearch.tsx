interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function RecipeSearch({ value, onChange }: Props) {
  return (
    <div className="recipe-search">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search recipes… (Tri-X, Rodinal, D-76…)"
        aria-label="Search recipes and presets"
      />
      {value && (
        <button type="button" className="recipe-search__clear" onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  );
}
