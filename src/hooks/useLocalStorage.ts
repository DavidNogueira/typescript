import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

// ═════════════════════════════════════════════════════════════
// FEATURE 8: O NOSSO PRIMEIRO CUSTOM HOOK, E É GENÉRICO
//
// O PROBLEMA:
// Na feature 4 escrevemos tudo isto só para receitas. Agora queremos
// guardar também os filtros. A parte do localStorage é IGUAL (ler, tratar
// o null, o JSON inválido, guardar). Só muda o tipo do que lá está.
//
// Igual, menos o tipo? É um T. O mesmo raciocínio do SelectField.
//
// O QUE É UM HOOK "NOSSO"?
// Uma função normal, cujo nome começa por `use`, que chama outros hooks
// (aqui, useState e useEffect). Não há mais magia nenhuma.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. UM TIPO PARA A FUNÇÃO QUE VALIDA
//
// O hook não sabe o que é uma receita, nem um filtro. E os tipos não
// existem quando a app corre, por isso ele não pode "verificar se é um T".
// A solução é PEDIR essa verificação a quem usa o hook:
//
//   "dá-me uma função que recebe dados desconhecidos e devolve um T,
//    ou undefined se os dados não prestarem"
// ─────────────────────────────────────────────────────────────

// Recebo um objeto com uma key data do tipo unknown, e devolvo um T ou undefined. 
// O hook não sabe o que é um T, por isso pede a função parse.
type Parse<T> = (data: unknown) => T | undefined


// ─────────────────────────────────────────────────────────────
// 2. LER (o código da feature 4, agora para qualquer T)
// ─────────────────────────────────────────────────────────────
// (Feature 9: exportada, porque o useRecipes também precisa dela.)
export function readStorage<T>(key: string, initialValue: T, parse: Parse<T>): T {
  // NARROWING DE null
  // getItem devolve `string | null` (passa o rato por cima):
  // null quando ainda não há nada guardado (ex: primeira visita).
  // o localStorage é um objeto global do browser, por isso não precisa de import.
  const raw = localStorage.getItem(key)
  if (raw === null) return initialValue
  // Aqui o TS já sabe que `raw` é string.

  // any vs unknown: A PARTE MAIS IMPORTANTE DA FEATURE 4
  //
  // JSON.parse devolve `any`, que significa "desliga o TypeScript":
  //   const data = JSON.parse(raw)   // data: any
  //   data.foo.bar.baz()             // ✅ o TS aceita... e rebenta no browser
  //
  // Por isso anotamos `: unknown`: "não sei o que é, por isso NÃO te
  // deixo fazer nada até provares o que é".
  //   any     → "confia em tudo"      (o TS deixa de te proteger)
  //   unknown → "não confies em nada" (o TS obriga-te a verificar)
  //
  // Com `any`, o `return data` passava sem validação nenhuma. Com
  // `unknown`, o único caminho até um T é a função `parse`.
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch (error) {
    // O ERRO DE UM catch TAMBÉM É unknown
    // Em JavaScript pode-se fazer `throw` de QUALQUER coisa, não só de
    // objetos Error. `instanceof` é outra forma de narrowing.
    const message = error instanceof Error ? error.message : String(error)
    console.warn(`"${key}" não é JSON válido:`, message)
    return initialValue
  }

  // `??` = "se for undefined, usa o valor inicial".
  // ou: "se a função parse devolver undefined, usa initialValue".
  // T | undefined  ??  T   →   T. A promessa do tipo de retorno cumpre-se.
  return parse(data) ?? initialValue
}


// ─────────────────────────────────────────────────────────────
// 3. O HOOK
//
// Segue o T: entra em `initialValue`, entra em `parse`, e sai no
// resultado. É a mesma ligação que o useState faz.
//
// PORQUE ESCREVER O TIPO DE RETORNO?
// Queremos devolver um par, como o useState: [valor, função].
// Sem a anotação, o TS olha para `return [value, setValue]` e vê um ARRAY
// em que cada posição pode ser qualquer dos dois:
//   (T | Dispatch<SetStateAction<T>>)[]
// Com ela, é um TUPLO: na posição 0 está o valor, na 1 está a função.
// (Ver src/playground/custom-hooks.ts, secção 1.)
// ─────────────────────────────────────────────────────────────
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  parse: Parse<T>,
): [T, Dispatch<SetStateAction<T>>] {
  // A inicialização preguiçosa da feature 4: passamos uma FUNÇÃO, e o
  // React só a chama na primeira renderização. Antes era
  // `useState(loadRecipes)`; agora precisamos da seta porque o readStorage
  // tem argumentos. `useState(readStorage(...))` lia o localStorage em
  // TODAS as renderizações.
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue, parse))

  // Sempre que o valor muda, guardamo-lo.
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
