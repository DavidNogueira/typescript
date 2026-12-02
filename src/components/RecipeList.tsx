import type { Recipe } from '../types/recipe'
import { RecipeCard, type RecipeCardProps } from './RecipeCard'

// Mesmo raciocínio do RecipeCard, mas agora a prop é um ARRAY de receitas.
//
// ── FEATURE 5: Pick<T, K> ────────────────────────────────────
// A lista não faz nada com o onEdit e o onDelete: só os "passa" a cada
// cartão. Ou seja, os tipos destas duas props têm de ser EXATAMENTE os
// mesmos que o RecipeCard pede.
//
// Podíamos copiá-los à mão:
//   onEdit: (recipe: Recipe) => void
//   onDelete: (recipe: Recipe) => void
// mas se um dia mudarem no RecipeCard, temos de nos lembrar de os mudar
// aqui também.
//
// Pick<T, K> = "do tipo T, escolhe SÓ os campos K".
//   Pick<RecipeCardProps, 'onEdit' | 'onDelete'>
//   → { onEdit: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void }
//
// É o oposto do Omit:
//   Omit → "tudo MENOS estes campos"
//   Pick → "SÓ estes campos"
//
// O `&` junta as props que são só da lista (`recipes`) com as que
// fomos buscar ao cartão. Passa o rato por cima de RecipeListProps.
type RecipeListProps = { recipes: Recipe[] } & Pick<RecipeCardProps, 'onEdit' | 'onDelete'>
// type RecipeListProps = { recipes: Recipe[] } & Omit<RecipeCardProps, 'recipe'>


export function RecipeList({ recipes, onEdit, onDelete }: RecipeListProps) {
  // `recipes.length` só é aceite porque o TS sabe que `recipes` é um array.
  if (recipes.length === 0) {
    return <p className="text-stone-500">Ainda não tens receitas.</p>
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Repara: não precisamos de dizer que `recipe` é Recipe.
          O TS deduz isso sozinho a partir de `recipes: Recipe[]` (inferência). */}
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  )
}
