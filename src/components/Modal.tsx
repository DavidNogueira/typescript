import { useEffect, useRef, type ReactNode } from 'react'

// ─────────────────────────────────────────────────────────────
// FEATURE 6.1: UM MODAL QUE NÃO SABE O QUE TEM DENTRO
//
// `children` é o que escreves ENTRE as tags: <Modal>isto aqui</Modal>.
// `ReactNode` = "qualquer coisa que o React saiba mostrar": JSX, texto,
// números, null... Por isso o mesmo Modal serve para o formulário e para
// a receita. (É a composição de que falámos quando perguntaste pelo Java.)
// ─────────────────────────────────────────────────────────────
type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, onClose, children }: ModalProps) {
  // `useRef` dá-nos acesso ao elemento HTML verdadeiro.
  // O <HTMLDialogElement> diz QUE elemento é, e por isso o TS sabe que
  // existem .showModal() e .close(). Experimenta trocar por HTMLDivElement.
  //
  // Começa a null porque o elemento ainda não existe na primeira
  // renderização. É por isso que `.current` pede um `?.` ou um `if`.
  const dialogRef = useRef<HTMLDialogElement>(null)

  // <dialog> é HTML normal. Com showModal(), o browser trata do fundo
  // escuro, da tecla Esc e de manter o foco dentro do modal.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose} // o browser avisa-nos quando fecha (Esc ou botão ✕)
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-stone-900/50"
    >
      <header className="mb-4 flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold text-stone-900">{title}</h2>
        <button
          type="button"
          aria-label="Fechar"
          onClick={() => dialogRef.current?.close()}
          className="rounded-lg px-2 py-1 text-stone-500 hover:bg-stone-100"
        >
          ✕
        </button>
      </header>
      {children}
    </dialog>
  )
}
