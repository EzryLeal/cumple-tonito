'use client'

import { useEffect, useRef } from 'react'
import { TriangleAlert } from 'lucide-react'
import { ChunkyButton } from './chunky-button'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      className="sticker m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-card p-0 text-card-foreground backdrop:bg-foreground/60"
    >
      <div className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
        <span className="sticker-sm flex size-16 items-center justify-center rounded-2xl bg-primary">
          <TriangleAlert className="size-9" strokeWidth={2.5} />
        </span>
        <h2 id="confirm-title" className="text-3xl font-bold leading-tight text-balance">
          {title}
        </h2>
        <p id="confirm-description" className="text-lg leading-relaxed text-pretty">
          {description}
        </p>
        <div className="mt-2 flex w-full flex-col gap-3">
          <ChunkyButton variant="blue" onClick={onCancel} autoFocus>
            {cancelLabel}
          </ChunkyButton>
          <ChunkyButton variant="white" onClick={onConfirm}>
            {confirmLabel}
          </ChunkyButton>
        </div>
      </div>
    </dialog>
  )
}
