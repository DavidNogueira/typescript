import type { Recipe } from '../types/recipe'
import { isRecipe } from '../validation/recipeGuards'

// ═════════════════════════════════════════════════════════════
// FEATURE 4: VALIDAR AS RECEITAS QUE VÊM DO localStorage
//
// ── FEATURE 8 ────────────────────────────────────────────────
// Este ficheiro tinha o loadRecipes e o saveRecipes. Dividiu-se em dois:
//   • o que serve para QUALQUER tipo (ler, JSON, guardar) foi para
//     hooks/useLocalStorage.ts;
//   • o que só tem a ver com RECEITAS ficou aqui.
// ═════════════════════════════════════════════════════════════

// Recebe `unknown` (não sabemos o que estava guardado) e devolve receitas
// válidas, ou undefined se aquilo nem sequer for uma lista.
// Encaixa no tipo Parse<T> do hook, com T = Recipe[].
export function parseRecipes(data: unknown): Recipe[] | undefined {
  // Array.isArray faz narrowing: depois disto, `data` é um array.
  if (!Array.isArray(data)) {
    console.warn('Dados guardados não são uma lista. A usar as receitas de exemplo.')
    return undefined
  }

  // ⚠️ ARMADILHA: passa o rato por cima de `data` na linha abaixo.
  // O Array.isArray transformou o nosso `unknown` em `any[]`!
  // (É assim que ele está definido nos tipos do próprio TypeScript.)
  // Um `any` "escondido" desliga as verificações sem darmos conta.
  // Por isso voltamos a pô-lo em `unknown[]`: "é um array, mas não sei
  // o que tem lá dentro". Aqui não é preciso `as`: qualquer array
  // é aceite como unknown[].
  const items: unknown[] = data

  // Um pormenor bonito: como isRecipe é um type guard (`value is Recipe`),
  // o `.filter` percebe-o e devolve Recipe[] em vez de unknown[].
  // Passa o rato por cima de `validRecipes`.
  // Experimenta trocar o tipo de retorno do isRecipe para `boolean`
  // e vê o erro que aparece no `return validRecipes`.
  const validRecipes = items.filter(isRecipe)

  const discarded = items.length - validRecipes.length
  if (discarded > 0) {
    console.warn(`${discarded} receita(s) inválida(s) foram ignoradas.`)
  }

  return validRecipes
}
