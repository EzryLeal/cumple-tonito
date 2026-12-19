import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-primary text-primary-foreground',
  blue: 'bg-secondary text-secondary-foreground',
  coral: 'bg-accent text-accent-foreground',
  white: 'bg-card text-card-foreground',
} as const

const sizes = {
  md: 'min-h-12 px-5 py-2.5 text-lg',
  lg: 'min-h-14 px-7 py-3.5 text-xl sm:text-2xl',
} as const

type ChunkyButtonProps = React.ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export function ChunkyButton({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ChunkyButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-[3px] border-foreground font-display font-semibold shadow-[0_5px_0_0_var(--foreground)] transition-all',
        'hover:-translate-y-0.5 hover:shadow-[0_7px_0_0_var(--foreground)]',
        'active:translate-y-1 active:shadow-[0_1px_0_0_var(--foreground)]',
        'focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ring',
        'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
