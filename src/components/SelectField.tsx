// ═════════════════════════════════════════════════════════════
// FEATURE 7: O NOSSO PRIMEIRO COMPONENTE GENÉRICO
//
// O PROBLEMA:
// Tínhamos três <select> quase iguais (tipo, ordenação e velocidade).
// Só mudava o TIPO do valor: KindFilter, SortKey ou BimbySpeed.
//
// Que tipo daríamos a `value` num componente único?
//   • string     → o onChange devolvia uma string qualquer, e perdíamos
//                  a certeza de que é um KindFilter;
//   • KindFilter → só servia para um dos três.
//
// A SOLUÇÃO: deixar o tipo em aberto, com um nome: T.
// Quem USA o componente é que preenche o T.
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. AS PROPS
//
// `<T ...>` a seguir ao nome: "este tipo recebe outro tipo, chamado T".
// O importante é o T aparecer VÁRIAS vezes: é isso que LIGA as props.
// Se as opções são velocidades, o valor é uma velocidade, e o onChange
// entrega uma velocidade.
//
// `extends string | number` é uma CONDIÇÃO: "o T pode ser qualquer tipo,
// desde que seja feito de strings ou números". Precisamos dela porque o T
// é usado como `key` e convertido em texto para a <option>. Um objeto
// viraria '[object Object]'.
// (Não é a herança do Java! Aqui lê-se "tem de caber em".)
//
// `readonly T[]`: prometemos não alterar a lista. É preciso porque o
// BIMBY_SPEEDS tem `as const`, e por isso é só de leitura.
// ─────────────────────────────────────────────────────────────
type SelectFieldProps<T extends string | number> = {
  label: string
  value: T
  options: readonly T[]
  getLabel: (option: T) => string
  onChange: (value: T) => void
  small?: boolean
}

// ─────────────────────────────────────────────────────────────
// 2. O COMPONENTE
//
// O T aparece duas vezes nesta linha, com papéis diferentes:
//   SelectField<T extends ...>  → CRIA o T (como declarar um parâmetro)
//   SelectFieldProps<T>         → USA o T  (como passar um argumento)
// ─────────────────────────────────────────────────────────────
export function SelectField<T extends string | number>({
  label,
  value,
  options,
  getLabel,
  onChange,
  small = false,
}: SelectFieldProps<T>) {
  // O <select> dá sempre uma string ('5'), mas nós queremos um T (5).
  // Em vez de mentir com `as T`, procuramos o valor verdadeiro na lista.
  // É a ideia do parseSpeed da feature 3, agora para qualquer tipo.
  // O .find() devolve `T | undefined`, daí o `if`.
  function handleChange(text: string) {
    const selected = options.find((option) => String(option) === text)// o "String(option)" é um cast.
    if (selected !== undefined) onChange(selected)
  }

  return (
    <label className="block">
      <span className={small ? 'mb-1 block text-xs text-stone-500' : 'mb-1 block text-sm font-medium text-stone-700'}>
        {label}
      </span>
      <select
        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-500 focus:outline-none"
        value={String(value)}
        onChange={(event) => handleChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={String(option)}>{getLabel(option)}</option>
        ))}
      </select>
    </label>
  )
}
