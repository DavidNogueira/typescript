// ═════════════════════════════════════════════════════════════
// FEATURE 6 — LABORATÓRIO: typeof, keyof, as const, Record
//
// Este ficheiro NÃO é usado pela app. Passa o rato por cima de cada tipo.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. OS DOIS typeof (a promessa da feature 3)
// ─────────────────────────────────────────────────────────────
const pan = { name: 'Frigideira', price: 25 }

// JavaScript: corre no browser e devolve uma string.
export const runtimeAnswer = typeof pan // o valor 'object'

// TypeScript: está num TIPO e desaparece na compilação.
export type Pan = typeof pan // { name: string; price: number }


// ─────────────────────────────────────────────────────────────
// 2. keyof: as chaves de um tipo, como union de literais
// ─────────────────────────────────────────────────────────────
export type PanKey = keyof Pan // 'name' | 'price'

export const goodKey: PanKey = 'price'
// @ts-expect-error  → 'weight' não é um campo de Pan
export const badKey: PanKey = 'weight'


// ─────────────────────────────────────────────────────────────
// 3. as const: guardar os valores exatos
// ─────────────────────────────────────────────────────────────
const looseSizes = ['S', 'M', 'L'] // string[]
const exactSizes = ['S', 'M', 'L'] as const // readonly ['S', 'M', 'L']

export type LooseSize = (typeof looseSizes)[number] // number aqui quer dizer "índice do array" → string
export type ExactSize = (typeof exactSizes)[number] // 'S' | 'M' | 'L'

export const anything: LooseSize = 'XXL' // ✅ aceita qualquer texto
// @ts-expect-error  → 'XXL' não está na lista
export const onlyListed: ExactSize = 'XXL' // ❌ só aceita 'S' | 'M' | 'L'

// `as const` também torna o array só de leitura:
// @ts-expect-error  → não há .push num array readonly
export const tryToPush = () => exactSizes.push('XL')

// geralmente usamos `as const` em objetos, não em arrays. O array é só um exemplo para mostrar a diferença 
// entre LooseSize e ExactSize. 
// ─────────────────────────────────────────────────────────────
// 4. Record: um objeto com TODAS as chaves pedidas
// ─────────────────────────────────────────────────────────────
export const sizeNames: Record<ExactSize, string> = { S: 'Small', M: 'Medium', L: 'Large' }

// @ts-expect-error  → falta o 'L'
export const incomplete: Record<ExactSize, string> = { S: 'Small', M: 'Medium' }
