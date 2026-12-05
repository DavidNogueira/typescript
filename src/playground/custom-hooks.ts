// ═════════════════════════════════════════════════════════════
// FEATURE 8 — LABORATÓRIO: o que está por trás do useLocalStorage<T>
//
// Este ficheiro NÃO é usado pela app. Passa o rato por cima de cada nome.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. DEVOLVER UM PAR: ARRAY OU TUPLO?
// ─────────────────────────────────────────────────────────────

// Sem anotação, o TS infere um ARRAY: (string | number)[]
function looseServings() {
  return ['pessoas', 4]
}

// Com anotação, é um TUPLO: posição 0 = string, posição 1 = number
function exactServings(): [string, number] {
  return ['pessoas', 4]
}

const [, looseAmount] = looseServings() // string | number
const [, exactAmount] = exactServings() // number

// @ts-expect-error  → looseAmount pode ser texto, não dá para multiplicar
export const looseDouble = looseAmount * 2
export const exactDouble = exactAmount * 2 // ✅

// O `as const` da feature 6 também chega a um tuplo (só de leitura):
export function constServings() {
  return ['pessoas', 4] as const // readonly ['pessoas', 4]
}

// ─────────────────────────────────────────────────────────────
// 2. UM T QUE VEM DE UMA FUNÇÃO
//
// No SelectField, o T vinha de valores. Também pode vir do que uma
// FUNÇÃO devolve. É o que acontece com o `parse` do nosso hook.
// ─────────────────────────────────────────────────────────────
function convert<T>(data: unknown, parse: (data: unknown) => T): T {
  // o parse é uma função do browser, que devolve um T. O TS não sabe o que é um T, por isso pede a função parse.
  return parse(data)
}

export const asText = convert(42, (data) => String(data)) // T = string
export const asNumber = convert('42', (data) => Number(data)) // T = number


// ─────────────────────────────────────────────────────────────
// 3. PORQUE NÃO UM HOOK MAIS SIMPLES, SEM `parse`?
//
// Em muitos tutoriais vais encontrar esta versão. Compila, mas o `as T`
// é uma promessa que ninguém verifica.
// ─────────────────────────────────────────────────────────────
function trustingRead<T>(text: string): T {
  return JSON.parse(text) as T
}

export function showTheLie() {
  const servings = trustingRead<number>('"quatro"')
  // O TS jura que `servings` é number. No browser é 'quatro', e o
  // toFixed não existe em strings: a app rebenta, sem aviso nenhum antes.
  return servings.toFixed(1)
}
