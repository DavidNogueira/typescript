// ═════════════════════════════════════════════════════════════
// FEATURE 10 — LABORATÓRIO: template literal types, satisfies, mapped types
//
// Este ficheiro NÃO é usado pela app. Passa o rato por cima de cada nome.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. TEMPLATE LITERAL TYPES
// ─────────────────────────────────────────────────────────────
type Fraction = `${number}/${number}`

export const half: Fraction = '1/2'
// @ts-expect-error  → falta a barra
export const notAFraction: Fraction = '0,5'

// Com unions lá dentro, o TS gera TODAS as combinações:
type Size = 'pequena' | 'grande'
type Container = 'lata' | 'garrafa'
export type Package = `${Container} ${Size}`
// → 'lata pequena' | 'lata grande' | 'garrafa pequena' | 'garrafa grande'

export const tin: Package = 'lata pequena'
// @ts-expect-error  → 'média' não é um Size
export const mediumTin: Package = 'lata média'


// ─────────────────────────────────────────────────────────────
// 2. satisfies vs anotação vs nada
// ─────────────────────────────────────────────────────────────
type Pan = { diameter: number }

const annotated: Record<string, Pan> = { small: { diameter: 20 } }
const checked = { small: { diameter: 20 } } satisfies Record<string, Pan>

// Com anotação, o TS esqueceu-se de que só existe `small`:
export const ghost = annotated.huge // sem erro! (e no browser é undefined)

// Com satisfies, ainda se lembra:
// @ts-expect-error  → 'huge' não existe
export const caught = checked.huge

// E continua a verificar a forma:
// @ts-expect-error  → 'diametre' não existe em Pan
export const typo = { small: { diametre: 20 } } satisfies Record<string, Pan>


// ─────────────────────────────────────────────────────────────
// 3. MAPPED TYPES: "para cada chave K, faz isto"
//
// Usaste-os desde a feature 5 sem saber. Partial, Record e Readonly são
// todos mapped types. Escritos por nós:
// ─────────────────────────────────────────────────────────────
type Recipe = { title: string; servings: number }

// `[K in keyof T]` = "para cada chave de T". `T[K]` = o tipo dessa chave.
// O `?` torna cada uma opcional. É exatamente assim que o Partial é feito.
export type MyPartial<T> = { [K in keyof T]?: T[K] }

export type MyReadonly<T> = { readonly [K in keyof T]: T[K] }

// O Record também: "para cada K da union, um campo do tipo V".
export type MyRecord<K extends string, V> = { [P in K]: V }

export const draft: MyPartial<Recipe> = { title: 'Sopa' } // servings pode faltar
export const fixed: MyReadonly<Recipe> = { title: 'Sopa', servings: 4 }
// @ts-expect-error  → readonly: não se pode alterar
fixed.servings = 6


// ─────────────────────────────────────────────────────────────
// 4. TUDO JUNTO: mapped type + template literal
//
// `as` dentro de um mapped type MUDA O NOME de cada chave.
// `Capitalize` é outro tipo que vem com o TS: 'title' → 'Title'.
//
// A partir de { title; servings }, gera um setter para cada campo,
// cada um com o tipo certo. Se Recipe ganhar um campo, ganha um setter.
// ─────────────────────────────────────────────────────────────
export type Setters<T> = {
  [K in keyof T & string as `set${Capitalize<K>}`]: (value: T[K]) => void
}

export type RecipeSetters = Setters<Recipe>
// → { setTitle: (value: string) => void; setServings: (value: number) => void }

export const setters: RecipeSetters = {
  setTitle: (title) => console.log(title), // title: string
  setServings: (servings) => console.log(servings * 2), // servings: number
}
