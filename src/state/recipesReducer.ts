import type { Recipe } from '../types/recipe'
import { assertNever } from '../utils/assertNever'

// ═════════════════════════════════════════════════════════════
// FEATURE 9: TUDO O QUE PODE ACONTECER À LISTA DE RECEITAS
//
// O PROBLEMA:
// As alterações à lista estavam espalhadas pelo App: um setRecipes para
// criar, outro para editar, outro para apagar. E o setRecipes aceita
// QUALQUER lista nova: um `setRecipes([])` por engano apagava tudo.
//
// A SOLUÇÃO: em vez de dizer COMO a lista muda, o App diz O QUE ACONTECEU
// ("foi apagada a receita X"). Uma só função, o reducer, decide o resto.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. AS AÇÕES: UMA UNIÃO DISCRIMINADA (a terceira da app!)
//
//   Recipe (feature 3)       → que receita é esta?      discriminante: kind
//   ModalState (feature 6.1) → em que situação estamos? discriminante: type
//   RecipesAction            → o que aconteceu?         discriminante: type
//
// Cada ação traz só os dados de que precisa. Para apagar basta o id.
// ─────────────────────────────────────────────────────────────
export type RecipesAction =
  | { type: 'added'; recipe: Recipe }
  | { type: 'updated'; recipe: Recipe }
  | { type: 'deleted'; id: string }


// ─────────────────────────────────────────────────────────────
// 2. O REDUCER
//
// "Dá-me a lista atual e o que aconteceu, e eu devolvo a lista nova."
// É uma função normal, sem React: recebe, calcula, devolve.
//
// O `switch` faz narrowing, tal como o `if`: dentro de cada `case`, o TS
// sabe que ação é. Passa o rato por cima de `action` em cada um.
//
// (O id das receitas novas é criado no App, e não aqui: um reducer tem de
// ser PURO, ou seja, dar sempre o mesmo resultado para os mesmos dados e
// não mexer em nada lá fora. O crypto.randomUUID() dá um valor diferente
// de cada vez. É uma regra do React, e o Redux tem a mesma.)

// ─────────────────────────────────────────────────────────────
export function recipesReducer(recipes: Recipe[], action: RecipesAction): Recipe[] {
  switch (action.type) {
    case 'added':
      return [action.recipe, ...recipes]

    case 'updated':
      return recipes.map((recipe) => (recipe.id === action.recipe.id ? action.recipe : recipe))

    case 'deleted':
      return recipes.filter((recipe) => recipe.id !== action.id)

    // Já tratámos as três ações, por isso aqui `action` é never.
    // Passa o rato por cima. Depois apaga um `case` e volta a passar.
    //
    // Em muitos tutoriais vais ver `default: return recipes`. Compila, mas
    // esconde os esquecimentos: a ação não faz nada, e ninguém te avisa.
    default:
      return assertNever(action)
  }
}
