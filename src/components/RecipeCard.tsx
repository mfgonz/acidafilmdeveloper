import type { Recipe } from '../data/types';
import { formatTimeLong } from '../lib/time';
import { BrandBadge } from './BrandBadge';

interface Props {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
  onDelete?: (recipe: Recipe) => void;
  showProcess?: boolean;
}

export function RecipeCard({ recipe, onSelect, onDelete, showProcess }: Props) {
  const totalSeconds = recipe.steps.reduce((sum, s) => sum + s.seconds, 0);

  return (
    <button type="button" className="recipe-card" onClick={() => onSelect(recipe)}>
      <div className="recipe-card__top ac-label">
        <span className="recipe-card__brand">
          <BrandBadge brand={recipe.brand} />
          {recipe.brand}
          {showProcess && ` · ${recipe.process === 'C41' ? 'C-41' : 'B&W'}`}
        </span>
        <span>
          {recipe.tempF}°F · {recipe.tempC}°C
        </span>
      </div>
      <h3 className="recipe-card__name">{recipe.name}</h3>
      <div className="recipe-card__steps">
        {recipe.steps.map((s) => (
          <span key={s.id} className="ac-tag" style={{ background: `var(${s.colorVar})` }}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="recipe-card__footer ac-label">
        <span>
          {recipe.steps.length} steps · ~{formatTimeLong(totalSeconds)}
        </span>
        {recipe.custom && onDelete && (
          <span
            className="recipe-card__delete"
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(recipe);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                onDelete(recipe);
              }
            }}
          >
            Delete
          </span>
        )}
      </div>
    </button>
  );
}
