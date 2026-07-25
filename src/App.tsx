import { useMemo, useState } from 'react';
import type { DevStep, ProcessType, Recipe } from './data/types';
import { RECIPES } from './data/recipes';
import { addCustomRecipe, deleteCustomRecipe, loadCustomRecipes } from './data/storage';
import { ProcessTabs } from './components/ProcessTabs';
import { RecipeCard } from './components/RecipeCard';
import { PreStartPanel } from './components/PreStartPanel';
import { ActiveTimer } from './components/ActiveTimer';
import { CustomRecipeForm } from './components/CustomRecipeForm';
import { Footer } from './components/Footer';

type View = { name: 'pick' } | { name: 'custom' } | { name: 'pre-start'; recipe: Recipe } | { name: 'timer'; recipe: Recipe; steps: DevStep[] };

function App() {
  const [process, setProcess] = useState<ProcessType>('C41');
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>(() => loadCustomRecipes());
  const [view, setView] = useState<View>({ name: 'pick' });

  const recipesForProcess = useMemo(
    () => [...RECIPES, ...customRecipes].filter((r) => r.process === process),
    [process, customRecipes],
  );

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
        <div>
          <h1 className="app-header__title">Darkroom Timer</h1>
          <p className="app-header__subtitle">One-click film development timing, C-41 &amp; B&amp;W</p>
        </div>
      </header>

      {view.name === 'pick' && (
        <>
          <ProcessTabs value={process} onChange={setProcess} />
          <div className="recipe-grid">
            {recipesForProcess.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onSelect={(r) => setView({ name: 'pre-start', recipe: r })}
                onDelete={handleDeleteCustom}
              />
            ))}
            <button type="button" className="custom-cta" onClick={() => setView({ name: 'custom' })}>
              + Add custom recipe
            </button>
          </div>
        </>
      )}

      {view.name === 'custom' && (
        <CustomRecipeForm process={process} onCancel={() => setView({ name: 'pick' })} onSave={handleSaveCustom} />
      )}

      {view.name === 'pre-start' && (
        <PreStartPanel
          recipe={view.recipe}
          onBack={() => setView({ name: 'pick' })}
          onStart={(steps) => setView({ name: 'timer', recipe: view.recipe, steps })}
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
