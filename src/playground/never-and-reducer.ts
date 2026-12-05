// ═════════════════════════════════════════════════════════════
// FEATURE 9 — LABORATÓRIO: never e reducers
//
// Este ficheiro NÃO é usado pela app. Passa o rato por cima de cada nome.
// ═════════════════════════════════════════════════════════════
import { assertNever } from '../utils/assertNever'


// ─────────────────────────────────────────────────────────────
// 1. UMA UNION A ENCOLHER ATÉ never
// ─────────────────────────────────────────────────────────────
type Heat = 'low' | 'medium' | 'high'

export function heatLabel(heat: Heat): string {
  if (heat === 'low') return 'Lume brando' // aqui: 'low'
  if (heat === 'medium') return 'Lume médio' // aqui: 'medium'
  if (heat === 'high') return 'Lume forte' // aqui: 'high'
  return assertNever(heat) // aqui: never. Já não sobra nada.
}

// Se nos esquecermos de uma, o que sobra não é never, e dá erro:
// Uma union (`|`) é um "ou": o heat é 'low' OU 'medium' OU 'high'.
export function forgetfulLabel(heat: Heat): string {
  if (heat === 'low') return 'Lume brando'
  if (heat === 'medium') return 'Lume médio'
  // @ts-expect-error  → sobra 'high', que não cabe em never
  return assertNever(heat)
}
// Se nos esquecermos de duas, o que sobra não é never, e dá erro:
export function forgetfulLabel2(heat: Heat): string {
  if (heat === 'low') return 'Lume brando'
  // @ts-expect-error  → sobra 'medium' | 'high', que não cabe em never
  return assertNever(heat)
}


// ─────────────────────────────────────────────────────────────
// 2. never, unknown: OS DOIS EXTREMOS
//
//   unknown → aceita tudo
//   never   → não aceita nada
//
// Já tinhas visto o never na feature 2: `useState([])` dava never[], um
// array onde não cabe nada.
// ─────────────────────────────────────────────────────────────
export const acceptsAll: unknown = 'qualquer coisa'
// @ts-expect-error  → nenhum valor cabe em never
export const acceptsNothing: never = 'qualquer coisa'


// ─────────────────────────────────────────────────────────────
// 3. O useReducer POR DENTRO (muito simplificado)
//
// Parecido com o createState da feature 7, mas com DOIS genéricos:
//   S → o tipo do estado (State)
//   A → o tipo das ações (Action)
// Os dois são deduzidos do reducer que lhe entregamos.
// Lê-se assim: "dá-me um reducer e um estado inicial, e devolve-me um estado 
// que posso ler e uma função que posso chamar com uma ação para o alterar".
// ─────────────────────────────────────────────────────────────
export function createReducerState<S, A>(reducer: (state: S, action: A) => S, initial: S) {
  let current = initial
  return {
    get: (): S => current,
    // aqui é chamado o reducer (no nosso exemplo, o timerReducer),
    dispatch: (action: A): void => {
      current = reducer(current, action)
    },
  }
}

type TimerAction = { type: 'added'; seconds: number } | { type: 'reset' }

function timerReducer(seconds: number, action: TimerAction): number {
  switch (action.type) {
    case 'added':
      return seconds + action.seconds
    case 'reset':
      return 0
    default:
      return assertNever(action)
  }
}
// Este pattern chama-se "reducer" porque a função reduz o estado antigo e a ação a um estado novo. 
// É o mesmo que o reduce do array, mas com um nome diferente para não confundir com o reduce do array.
// -fazemos o setup do timer com um estado inicial de 0 segundos. Então o timer vai começar SEMPRE com 0 segundos.
// - O 1º argomento do createReducerState é o timerReducer, que é a 
// função que vai ser chamada para calcular o novo estado do timer.

// Isto é pratico porque podemos criar um estado que é alterado por ações, e não por valores.
export const timer = createReducerState(timerReducer, 0) // S = number, A = TimerAction
timer.dispatch({ type: 'added', seconds: 90 })
timer.dispatch({ type: 'added', seconds: 30 })
timer.get() // → 120
timer.dispatch({ type: 'reset' })
timer.get() // → 0
timer.dispatch({type:'added', seconds: 30})
// @ts-expect-error  → 'added' precisa de seconds
timer.dispatch({ type: 'added' })
// @ts-expect-error  → 'paused' não é uma ação do temporizador
timer.dispatch({ type: 'paused' })
