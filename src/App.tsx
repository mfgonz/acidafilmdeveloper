import { Suspense, lazy, useEffect, useMemo, useState, type MouseEvent } from 'react';
import type { DevStep, ProcessType, Recipe } from './data/types';
import { RECIPES } from './data/recipes';
import { addCustomRecipe, deleteCustomRecipe, loadCustomRecipes } from './data/storage';
import { ProcessTabs } from './components/ProcessTabs';
import { RecipeCard } from './components/RecipeCard';
import { RecipeSearch } from './components/RecipeSearch';
import { PreStartPanel } from './components/PreStartPanel';
import { ActiveTimer } from './components/ActiveTimer';
import { CustomRecipeForm } from './components/CustomRecipeForm';
import { Footer } from './components/Footer';
import { Logo } from './components/Logo';
import { DevelopToday } from './components/DevelopToday';

const FilmHero = lazy(() => import('./components/FilmHero'));

type View = { name: 'pick' } | { name: 'custom' } | { name: 'pre-start'; recipe: Recipe } | { name: 'timer'; recipe: Recipe; steps: DevStep[] };

function searchableText(recipe: Recipe): string {
  return [recipe.name, recipe.brand, recipe.filmNotes, recipe.source].filter(Boolean).join(' ').toLowerCase();
}

function App() {
  const [process, setProcess] = useState<ProcessType>('C41');
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>(() => loadCustomRecipes());
  const [view, setView] = useState<View>({ name: 'pick' });
  const [search, setSearch] = useState('');

  const isSearching = search.trim().length > 0;

  // Each screen opens at its top, not at the previous screen's scroll position.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view.name]);

  const allRecipes = useMemo(() => [...RECIPES, ...customRecipes], [customRecipes]);

  const visibleRecipes = useMemo(() => {
    const all = allRecipes;
    if (isSearching) {
      const query = search.trim().toLowerCase();
      return all.filter((r) => searchableText(r).includes(query));
    }
    return all.filter((r) => r.process === process);
  }, [process, allRecipes, isSearching, search]);

  function handleProcessChange(next: ProcessType) {
    setProcess(next);
    setSearch('');
  }

  function goHome(e: MouseEvent) {
    e.preventDefault();
    if (view.name === 'timer' && !window.confirm('Leave the running timer and go back to recipes?')) return;
    setView({ name: 'pick' });
    setSearch('');
  }

  function handleDeleteCustom(recipe: Recipe) {
    setCustomRecipes(deleteCustomRecipe(recipe.id));
  }

  function handleSaveCustom(recipe: Recipe) {
    setCustomRecipes(addCustomRecipe(recipe));
    setView({ name: 'pick' });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="brandmark-wrap">
          <a className="brandmark" href="./" onClick={goHome} aria-label="Film Dev Kit by ácida, home">
            <Logo />
            <span className="brandmark__kit">Film Dev Kit</span>
          </a>
        </h1>
        <span className="app-header__meta ac-label">[ C-41 · B&amp;W ]</span>
      </header>
      <hr className="ac-rule" />

      {view.name === 'pick' && (
        <>
          <Suspense fallback={<div className="film-hero" aria-hidden="true" />}>
            <FilmHero />
          </Suspense>
          <DevelopToday recipes={allRecipes} onPick={(r) => setView({ name: 'pre-start', recipe: r })} />
          <div className="browse-head">
            <h2 className="browse-head__title">Or browse every recipe</h2>
          </div>
          <div className="picker-controls">
            <ProcessTabs value={process} onChange={handleProcessChange} />
            <RecipeSearch value={search} onChange={setSearch} />
          </div>
          {isSearching && (
            <p className="search-status ac-label">
              {visibleRecipes.length} match{visibleRecipes.length === 1 ? '' : 'es'} for "{search.trim()}" across C-41 &amp; B&amp;W
            </p>
          )}
          <div className="recipe-grid">
            {visibleRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onSelect={(r) => setView({ name: 'pre-start', recipe: r })}
                onDelete={handleDeleteCustom}
                showProcess={isSearching}
              />
            ))}
            {!isSearching && (
              <button type="button" className="custom-cta ac-label" onClick={() => setView({ name: 'custom' })}>
                + Add custom recipe
              </button>
            )}
          </div>
          {isSearching && visibleRecipes.length === 0 && (
            <p className="search-empty ac-label">No recipes match — try a different film, developer, or brand name.</p>
          )}
        </>
      )}

      {view.name === 'custom' && (
        <CustomRecipeForm process={process} onCancel={() => setView({ name: 'pick' })} onSave={handleSaveCustom} />
      )}

      {view.name === 'pre-start' && (
        <PreStartPanel
          recipe={view.recipe}
          onBack={() => setView({ name: 'pick' })}
          onStart={(steps, recipe) => setView({ name: 'timer', recipe, steps })}
        />
      )}

      {view.name === 'timer' && (
        <ActiveTimer steps={view.steps} recipeName={view.recipe.name} onExit={() => setView({ name: 'pick' })} />
      )}

      <Footer />
    </div>
  );
}

export default App;
