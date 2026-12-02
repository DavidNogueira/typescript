// ═════════════════════════════════════════════════════════════
// FEATURE 5 — LABORATÓRIO: UTILITY TYPES
//
// Este ficheiro NÃO é usado pela app. Serve só para experimentar.
// Passa o rato por cima de cada tipo para veres o resultado "expandido".
//
// "Utility types" são tipos que vêm com o TypeScript e que TRANSFORMAM
// outros tipos. Recebem um tipo (entre < >, são generics!) e devolvem
// um tipo novo. Nunca alteram o tipo original.
//
// A grande vantagem: em vez de COPIAR um tipo e mudá-lo à mão, DERIVAS
// o novo a partir do original. Se o original mudar, o derivado
// acompanha sozinho. Uma só fonte de verdade.
//
// (Os `// @ts-expect-error` funcionam como no playground da feature 1.1:
// provam que a linha seguinte dá erro.)
// ═════════════════════════════════════════════════════════════

import type { NewRecipe, Recipe } from '../types/recipe'

type Utensil = {
  name: string
  price: number
  electric: boolean
}


// ─────────────────────────────────────────────────────────────
// 1. Partial<T>: TODOS os campos passam a opcionais
//    Usado no app: updateStep() e update() nos formulários
//    ("passa-me só o que mudou").
// ─────────────────────────────────────────────────────────────
export type UtensilChanges = Partial<Utensil>
//   → { name?: string; price?: number; electric?: boolean }

export const onlyPrice: UtensilChanges = { price: 10 } // ✅ só um campo
export const nothing: UtensilChanges = {} // ✅ até nenhum
// @ts-expect-error  → opcional sim, mas o tipo continua a contar
export const wrongType: UtensilChanges = { price: 'dez' }


// ─────────────────────────────────────────────────────────────
// 2. Pick<T, K>: escolhe SÓ alguns campos
//    Usado na app: RecipeListProps (vai buscar onEdit/onDelete ao cartão).
// ─────────────────────────────────────────────────────────────
export type UtensilLabel = Pick<Utensil, 'name' | 'price'>
//   → { name: string; price: number }

export const label: UtensilLabel = { name: 'Espátula', price: 5 }
// @ts-expect-error  → `electric` não foi escolhido
export const labelWithExtra: UtensilLabel = { name: 'Espátula', price: 5, electric: false }


// ─────────────────────────────────────────────────────────────
// 3. Omit<T, K>: tudo MENOS alguns campos
//    Usado na app: NewRecipe (uma receita sem id).
// ─────────────────────────────────────────────────────────────
export type UtensilWithoutPrice = Omit<Utensil, 'price'>
//   → { name: string; electric: boolean }

// Pick e Omit são dois lados da mesma moeda:
//   Pick<Utensil, 'name' | 'electric'>  ===  Omit<Utensil, 'price'>
// Escolhe o que for mais curto/claro de escrever.


// ─────────────────────────────────────────────────────────────
// 4. A ARMADILHA PROMETIDA: Omit EM UNIÕES
//
// Lembras-te da feature 3? Recipe = BimbyRecipe | TraditionalRecipe.
// O que acontece se fizermos simplesmente Omit<Recipe, 'id'>?
// ─────────────────────────────────────────────────────────────
type NaiveNewRecipe = Omit<Recipe, 'id'>
// Passa o rato por cima: já NÃO é uma união! O Omit "achatou" os dois
// lados num só objeto, com:
//   kind:  'bimby' | 'traditional'
//   steps: BimbyStep[] | string[]
// A ligação "se kind é X então steps é Y" PERDEU-SE. É o problema do
// boolean da feature 3 de volta.

// A prova: isto devia dar erro (Bimby com passos em texto)... e NÃO dá.
export const broken: NaiveNewRecipe = {
  kind: 'bimby',
  steps: ['Picar a cebola'], // ← 😱 passos tradicionais numa receita Bimby
  title: 'Sopa',
  description: '',
  prepTimeMinutes: 10,
  servings: 2,
  ingredients: [],
}

// Com o nosso NewRecipe (Omit aplicado a CADA lado da união), o TS apanha:
// @ts-expect-error  → kind 'bimby' exige passos do tipo BimbyStep
export const caught: NewRecipe = {
  kind: 'bimby',
  steps: ['Picar a cebola'],
  title: 'Sopa',
  description: '',
  prepTimeMinutes: 10,
  servings: 2,
  ingredients: [],
}

// PORQUE É QUE ISTO ACONTECE (versão curta)?
// O Omit começa por perguntar "que campos tem Recipe?". Numa união, a
// resposta são só os campos COMUNS aos dois lados, e cada um com o tipo
// "misturado" dos dois. A partir daí já só há um objeto.
// Pick tem o mesmo comportamento. Partial não: esse respeita a união.
//
// Regra prática: quando usares Omit ou Pick numa união discriminada,
// aplica-o a cada lado e junta outra vez com `|`, como no NewRecipe.
// (Há forma de criar um Omit "que respeita uniões" com generics
// avançados; voltamos a isso depois da feature 7, se quiseres.)


// ─────────────────────────────────────────────────────────────
// 5. BÓNUS: mais dois utility types que vais encontrar
// ─────────────────────────────────────────────────────────────

// Required<T>: o contrário do Partial. Tudo passa a obrigatório.
type MaybeUtensil = { name?: string; price?: number }
export type FullUtensil = Required<MaybeUtensil>
//   → { name: string; price: number }

// Readonly<T>: os campos não podem ser alterados depois de criados.
export const frozen: Readonly<Utensil> = { name: 'Bimby', price: 1600, electric: true }
// @ts-expect-error  → não podes alterar um campo readonly
frozen.price = 10
