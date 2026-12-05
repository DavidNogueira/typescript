// ═════════════════════════════════════════════════════════════
// FEATURE 10: AJUSTAR AS QUANTIDADES AO NÚMERO DE PESSOAS
//
// Os ingredientes são texto livre ("500 g de carne", "1/2 knorr",
// "Pimenta q.b."). Não mudámos isso: em vez de obrigar a escrever as
// receitas de outra maneira, lemos o número que está no início do texto,
// multiplicamo-lo, e voltamos a montar o texto.
//
// Limite conhecido: "1 cebola" a dobrar fica "2 cebola". Acertar o plural
// em português daria uma feature só para isso.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. TEMPLATE LITERAL TYPES: um tipo com a FORMA de um texto
//
// Já conheces as template strings do JavaScript: `${a}/${b}`.
// Nos tipos funciona igual, mas com TIPOS lá dentro:
//
//   type Fraction = `${number}/${number}`
//     '1/2'   ✅   '3/4'  ✅
//     '1,5'   ❌   'meio' ❌
//
// É mais preciso do que `string`, e o type guard abaixo liga-o aos dados:
// depois de isFraction(token), o TS sabe que o token tem uma barra.
// ─────────────────────────────────────────────────────────────
type Fraction = `${number}/${number}`

function isFraction(text: string): text is Fraction {
  return /^\d+\/\d+$/.test(text) // "1/2" → true, "1,5" → false
}

// "1/2" → 0.5    "1,5" → 1.5    "500" → 500
function parseQuantity(token: string): number {
  if (isFraction(token)) {
    // Passa o rato por cima de `token`: aqui já é Fraction.
    const [top, bottom] = token.split('/')
    return Number(top) / Number(bottom)
  }
  return Number(token.replace(',', '.'))
}


// ─────────────────────────────────────────────────────────────
// 2. satisfies: VERIFICAR SEM PERDER INFORMAÇÃO
//
// Quando há gramas a mais, mostramos quilos (1500 g → 1,5 kg).
// Queremos duas coisas desta tabela:
//   a) que cada unidade esteja bem escrita (tem `bigger` e `factor`);
//   b) que o TS saiba QUAIS são as unidades ('g' | 'ml'), para as usar
//      como tipo, como fizemos com o SORT_LABELS na feature 6.
//
// As três maneiras de escrever a tabela:
//
//   const UNITS = { ... }
//     → b) sim, a) NÃO: um `factr` mal escrito não dá erro na tabela.
//       Só dá mais longe, onde se usa o `factor` (ou nunca, se ninguém o usar).
//
//   const UNITS: Record<string, UnitInfo> = { ... }
//     → a) sim, b) NÃO: as chaves passam a ser "qualquer string", e
//       UNITS.gramas deixava de dar erro.
//
//   const UNITS = { ... } satisfies Record<string, UnitInfo>
//     → a) sim, b) sim. O `satisfies` VERIFICA o objeto contra o tipo, mas
//       não o SUBSTITUI: o TS continua a ver o objeto exato que escreveste.
//
// (Não confundas com o `as`: o `as` manda o TS confiar em nós, o
// `satisfies` pede-lhe para verificar.)
// ─────────────────────────────────────────────────────────────
type UnitInfo = {
  bigger: string // a unidade maior
  factor: number // quantas das pequenas fazem uma grande
}

const UNITS = {
  g: { bigger: 'kg', factor: 1000 },
  ml: { bigger: 'l', factor: 1000 },
} satisfies Record<string, UnitInfo>

type SmallUnit = keyof typeof UNITS // 'g' | 'ml'

function isSmallUnit(word: string): word is SmallUnit {
  return Object.hasOwn(UNITS, word)
}

// g, ml, kg ou l? Nestas unidades mostramos decimais (1,5 kg), e não
// frações (1 1/2 kg), que ficam para colheres, latas, dentes de alho...
function isMetric(word: string): boolean {
  return isSmallUnit(word) || Object.values(UNITS).some((unit) => unit.bigger === word)
}


// ─────────────────────────────────────────────────────────────
// 3. MOSTRAR UM NÚMERO COMO NUMA RECEITA
//
// Com frações:  0.5 → "1/2"    1.5 → "1 1/2"
// Sem frações:  1.5 → "1,5"    187.5 → "187,5"
// ─────────────────────────────────────────────────────────────
const KITCHEN_FRACTIONS = [2, 3, 4] // metades, terços e quartos

function formatAmount(amount: number, useFractions: boolean): string {
  const whole = Math.floor(amount) // 1,5 → 1   0,5 → 0
  const rest = amount - whole // 1,5 → 0,5   0,5 → 0,5

  if (useFractions && rest > 0.01 && whole < 10) {
    for (const bottom of KITCHEN_FRACTIONS) {
      const top = Math.round(rest * bottom)
      if (top > 0 && top < bottom && Math.abs(rest - top / bottom) < 0.01) {
        return whole === 0 ? `${top}/${bottom}` : `${whole} ${top}/${bottom}`
      }
    }
  }
  // o `toLocaleString` já põe vírgula em vez de ponto, e arredonda a 1 decimal
  return amount.toLocaleString('pt-PT', { maximumFractionDigits: 1 }) 
}


// ─────────────────────────────────────────────────────────────
// 4. JUNTAR TUDO
//
// "500 g de carne" × 3
//   → número: "500"  unidade: "g"  resto: " de carne"
//   → 1500 g → 1,5 kg (em decimais, porque é uma unidade métrica)
//   → "1,5 kg de carne"
// ─────────────────────────────────────────────────────────────
const STARTS_WITH_QUANTITY = /^(\d+\/\d+|\d+(?:[.,]\d+)?)\s+(\S+)(.*)$/

export function scaleIngredient(ingredient: string, factor: number): string {
  if (factor === 1) return ingredient

  const match = STARTS_WITH_QUANTITY.exec(ingredient)
  // Sem número no início ("Pimenta q.b."): fica como está.
  if (match === null) return ingredient

  const [, token, firstWord, rest] = match
  const amount = parseQuantity(token) * factor

  if (isSmallUnit(firstWord)) {
    // Aqui firstWord já é 'g' | 'ml', por isso UNITS[firstWord] é seguro.
    const unit = UNITS[firstWord]
    if (amount >= unit.factor) {
      return `${formatAmount(amount / unit.factor, false)} ${unit.bigger}${rest}`
    }
  }
  return `${formatAmount(amount, !isMetric(firstWord))} ${firstWord}${rest}`
}
