import type { Recipe } from '../types/recipe'
import { RecipeRow, type RecipeRowProps } from './RecipeRow'

// Mesmo raciocínio do RecipeCard, mas agora a prop é um ARRAY de receitas.
//
// ── FEATURE 5: Pick<T, K> ────────────────────────────────────
// A lista não faz nada com o onOpen, o onEdit e o onDelete: só os "passa"
// a cada linha. Ou seja, os tipos destas três props têm de ser EXATAMENTE
// os mesmos que o RecipeRow pede. (Feature 6.1: antes era o RecipeCard.)
//
// Podíamos copiá-los à mão:
//   onOpen: (recipe: Recipe) => void
//   onEdit: (recipe: Recipe) => void
//   onDelete: (recipe: Recipe) => void
// mas se um dia mudarem no RecipeRow, temos de nos lembrar de os mudar
// aqui também.
//
// Pick<T, K> = "do tipo T, escolhe SÓ os campos K".
//   Pick<RecipeRowProps, 'onOpen' | 'onEdit' | 'onDelete'>
//   → { onOpen: (recipe: Recipe) => void; onEdit: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void }
//
// É o oposto do Omit:
//   Omit → "tudo MENOS estes campos"
//   Pick → "SÓ estes campos"
//
// O `&` junta as props que são só da lista (`recipes`) com as que
// fomos buscar à linha. Passa o rato por cima de RecipeListProps.
type RecipeListProps = { recipes: Recipe[] } & Pick<RecipeRowProps, 'onOpen' | 'onEdit' | 'onDelete'>
// type RecipeListProps = { recipes: Recipe[] } & Omit<RecipeRowProps, 'recipe'>


export function RecipeList({ recipes, onOpen, onEdit, onDelete }: RecipeListProps) {
  // `recipes.length` só é aceite porque o TS sabe que `recipes` é um array.
  if (recipes.length === 0) {
    return <p className="text-stone-500">Ainda não tens receitas.</p>
  }

  return (
    <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {/* Repara: não precisamos de dizer que `recipe` é Recipe.
          O TS deduz isso sozinho a partir de `recipes: Recipe[]` (inferência). */}
      {recipes.map((recipe) => (
        <RecipeRow key={recipe.id} recipe={recipe} onOpen={onOpen} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  )
}
