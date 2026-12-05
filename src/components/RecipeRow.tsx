import { KIND_LABELS } from '../filters/recipeFilters'
import type { Recipe } from '../types/recipe'
import type { RecipeCardProps } from './RecipeCard'

// FEATURE 6.1: uma linha da lista. Mostra só o resumo da receita.
//
// Precisa de tudo o que o cartão precisa (recipe, onEdit, onDelete) E de
// mais uma coisa: avisar que o utilizador quer ABRIR a receita.
// O `&` diz exatamente isso, sem repetirmos as três props.
export type RecipeRowProps = RecipeCardProps & {
  onOpen: (recipe: Recipe) => void
}

export function RecipeRow({ recipe, onOpen, onEdit, onDelete }: RecipeRowProps) {
  return (
    <li className="flex flex-col gap-2 px-4 py-3 hover:bg-stone-50 sm:flex-row sm:items-center sm:gap-4">
      <button type="button" onClick={() => onOpen(recipe)} className="min-w-0 flex-1 cursor-pointer text-left">
        <span className="block truncate font-medium text-stone-900">{recipe.title}</span>
        <span className="block truncate text-sm text-stone-500">{recipe.description}</span>
      </button>

      <div className="flex items-center gap-4 text-sm text-stone-500">
        {/* O Record da feature 6 outra vez: recipe.kind é sempre uma chave
            válida de KIND_LABELS, por isso não é preciso nenhum `if`. */}
        <span className="w-20">{KIND_LABELS[recipe.kind]}</span>
        <span className="w-20">⏱ {recipe.prepTimeMinutes} min</span>
        <span className="w-12">🍽 {recipe.servings}</span>
      </div>

      <div className="flex gap-4 text-sm font-medium">
        <button type="button" onClick={() => onEdit(recipe)} className="text-emerald-700 hover:underline">
          Editar
        </button>
        <button type="button" onClick={() => onDelete(recipe)} className="text-red-600 hover:underline">
          Apagar
        </button>
      </div>
    </li>
  )
}
