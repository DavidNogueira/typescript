// ═════════════════════════════════════════════════════════════
// FEATURE 7 — LABORATÓRIO: GENÉRICOS
//
// Este ficheiro NÃO é usado pela app. Passa o rato por cima de cada nome.
//
// A ideia toda numa frase:
//   um parâmetro normal deixa um VALOR em aberto;
//   um genérico deixa um TIPO em aberto.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. O PROBLEMA: "dá-me o primeiro elemento"
// ─────────────────────────────────────────────────────────────

// Só serve para strings. Para números, tínhamos de escrever outra igual.
export function firstString(items: string[]): string | undefined {
  return items[0]
}

// Serve para tudo, mas perde a informação: entra string[], sai unknown.
export function firstUnknown(items: unknown[]): unknown {
  return items[0]
}

// Serve para tudo E lembra-se do tipo: entra T[], sai T.
// lê-se: first é uma função. <T> é o generico. (items: T[]) é o parâmetro. : T | undefined é o retorno.
// o parametro que esta função recebe é um array de T, e o retorno é T ou undefined. 
// O T é um tipo genérico que será determinado pelo tipo do array passado como argumento.
export function first<T>(items: T[]): T | undefined {
  return items[0]
}

export const lost = firstUnknown(['sal', 'azeite']) // unknown
export const word = first(['sal', 'azeite']) // string | undefined
export const amount = first([100, 250]) // number | undefined


// ─────────────────────────────────────────────────────────────
// 2. QUEM PREENCHE O T?
//
// Quase sempre o TS, a partir dos argumentos (inferência).
// Também podes ser tu, com <...>.
// ─────────────────────────────────────────────────────────────
export const inferred = first(['sal']) // o TS deduz T = string.
// @ts-expect-error -> 'sal' é string, não string[]
export const inferred2 = first('sal') // dá erro porque o TS não consegue deduzir T: 'sal' é string, não string[].
export const inferred3 = first(['pimenta', 200, true]) // o TS deduz T = string | number | boolean, porque o array tem elementos de tipos diferentes.
export const explicit = first<string>(['sal']) // dizemos nós: T = string


// @ts-expect-error  → dissemos string, mas passámos um número
export const mismatch = first<string>([100])


// ─────────────────────────────────────────────────────────────
// 3. O useState POR DENTRO (muito simplificado)
//
// O `useState<Recipe[]>` que usas desde a feature 2 é isto: uma função
// que alguém escreveu com um T. O T liga o valor inicial, o valor
// guardado e a função que o altera.
// ─────────────────────────────────────────────────────────────
export function createState<T>(initial: T) {
  let current = initial
  return {
    get: (): T => current,
    set: (next: T): void => {
      current = next
    },
  }
}

export const servings = createState(4) // T = number
servings.set(6)
// bla vai receber o valor atual do estado, que é um número (6)
const bla = servings.get();

console.log(bla) 
// @ts-expect-error  → o T ficou number, já não aceita texto
servings.set('seis')

export const servings2 = createState('string') // T = string
servings2.set('texto')
// @ts-expect-error  → o T ficou string, já não aceita números
servings2.set(1) 

// ─────────────────────────────────────────────────────────────
// 4. extends: PÔR UMA CONDIÇÃO AO T
//
// Sem condição, o T pode ser QUALQUER coisa, por isso o TS não deixa
// assumir nada sobre ele.
// ─────────────────────────────────────────────────────────────
export function findWithoutRule<T>(items: T[], id: string): T | undefined {
  // @ts-expect-error  → quem disse que o T tem um `id`?
  return items.find((item) => item.id === id)
}

// "Aceito qualquer T, DESDE QUE tenha um id que seja string."
// "T" representa o tipo generico que será determinado pelo tipo do array passado como argumento.
//  O "extends { id: string }" significa que o tipo T deve ter uma propriedade "id" do tipo string. 
// Isso garante que qualquer objeto passado para a função tenha essa propriedade, 
// permitindo que a função acesse "item.id" sem erros de tipo.
export function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find((item) => item.id === id)
}

const pans = [{ id: 'a', name: 'Frigideira', price: 25 }]

// Repara: o resultado tem name e price, não só o id. O T guarda o tipo
// COMPLETO; o `extends` só diz o mínimo que ele tem de ter.
export const pan = findById(pans, 'a')
export const panPrice = pan?.price // number | undefined

// @ts-expect-error  → números não têm id
export const noId = findById([1, 2, 3], 'a')

// para funcionar teria que ir assim
export const hasId = findById([{id:"a", whatever: "value"}, {id:"b", whatever: "other"}], 'c') // aqui receberiamos undefined, mas não dá erro de tipo, porque o array passado tem objetos com id do tipo string.

// ─────────────────────────────────────────────────────────────
// 5. GENÉRICOS EM TIPOS
//
// Partial<T>, Pick<T, K>, Record<K, V>... são tipos genéricos que já
// vêm com o TS. Também podes escrever os teus.
// ─────────────────────────────────────────────────────────────
export type Labeled<T> = { label: string; value: T }

export const labeledTime: Labeled<number> = { label: 'Tempo', value: 30 }
// @ts-expect-error  → Labeled<number> exige um número em `value`
export const wrongTime: Labeled<number> = { label: 'Tempo', value: 'trinta' }
// para ficar correcto deveria ser:
export const correctTime: Labeled<string> = { label: 'Tempo', value: 'trinta' }

// ─────────────────────────────────────────────────────────────
// 6. QUANDO *NÃO* USAR
//
// Se o T só aparece UMA vez, não liga nada a nada: não serve para nada.
// ─────────────────────────────────────────────────────────────
export function countUseless<T>(items: T[]): number {
  return items.length
}

// Faz exatamente o mesmo, e lê-se melhor:
export function count(items: unknown[]): number {
  return items.length
}
