import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
        // Nipo landing-page variants — reproduce the hand-rolled styles exactly
        coral:
          "border-0 h-auto bg-coral-sunset text-sand-light hover:bg-coral-dark font-display font-bold rounded-full shadow-sm active:scale-95 active:not-aria-[haspopup]:translate-y-0",
        brass:
          "border-0 h-auto bg-brass-gold text-basalt hover:bg-brass-light font-display font-bold rounded-xl active:not-aria-[haspopup]:translate-y-0",
        basalt:
          "border-0 h-auto bg-basalt dark:bg-basalt-light text-sand-light font-display font-bold rounded-xl hover:opacity-90 active:not-aria-[haspopup]:translate-y-0",
        "sand-outline":
          "h-auto border border-sand/30 text-sand-light hover:border-sand font-display font-semibold rounded-full active:not-aria-[haspopup]:translate-y-0",
        stepper:
          "border border-basalt/20 dark:border-sand/20 bg-sand-light dark:bg-basalt-surface text-basalt dark:text-sand font-bold rounded-full hover:border-coral-sunset p-0 active:not-aria-[haspopup]:translate-y-0",
        provider:
          "h-auto border border-basalt/15 dark:border-sand/20 bg-white/50 dark:bg-basalt/50 text-basalt/80 dark:text-sand/80 font-semibold rounded-xl active:not-aria-[haspopup]:translate-y-0",
        "provider-active":
          "h-auto border-2 border-teal-ocean bg-teal-ocean/10 dark:bg-teal-ocean/25 text-basalt dark:text-sand-light font-semibold rounded-xl active:not-aria-[haspopup]:translate-y-0",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        // Nipo sizes — auto height with explicit padding (no fixed h-8)
        "pill-sm": "h-auto gap-1.5 px-5 py-2.5 text-sm",
        "pill-md": "h-auto gap-1.5 px-7 py-3.5 text-sm",
        "pill-lg": "h-auto gap-1.5 px-8 py-4 text-base",
        "modal-pay": "h-auto gap-1.5 px-0 py-3.5 text-base",
        "modal-action": "h-auto gap-1.5 px-0 py-3 text-sm",
        provider: "h-auto gap-2 px-3 py-2.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
