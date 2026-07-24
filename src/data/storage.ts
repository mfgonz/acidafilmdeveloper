import type { Recipe } from './types';

const KEY = 'devtimer-custom-recipes-v1';

export function loadCustomRecipes(): Recipe[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Recipe[];
  } catch {
    return [];
  }
}

export function saveCustomRecipes(recipes: Recipe[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(recipes));
}

export function addCustomRecipe(recipe: Recipe): Recipe[] {
  const all = [...loadCustomRecipes(), recipe];
  saveCustomRecipes(all);
  return all;
}

export function deleteCustomRecipe(id: string): Recipe[] {
  const all = loadCustomRecipes().filter((r) => r.id !== id);
  saveCustomRecipes(all);
  return all;
}
