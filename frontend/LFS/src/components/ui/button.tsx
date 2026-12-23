import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import "../../assets/lf-ui.css";

// The second line keeps the old shadcn names working.
type ButtonVariant =
  | "primary" | "secondary" | "ghost" | "danger" | "link"
  | "default" | "outline" | "destructive";

type ButtonSize = "sm" | "md" | "lg" | "icon" | "default";

const variantClass: Record<ButtonVariant, string> = {
  primary: "lf-cm-btn--primary",
  secondary: "lf-cm-btn--secondary",
  ghost: "lf-cm-btn--ghost",
  danger: "lf-cm-btn--danger",
  link: "lf-cm-btn--link",
  default: "lf-cm-btn--primary",
  outline: "lf-cm-btn--secondary",
  destructive: "lf-cm-btn--danger",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "lf-cm-btn--sm",
  md: "",
  lg: "lf-cm-btn--lg",
  icon: "lf-cm-btn--icon",
  default: "",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and ignores clicks. The button keeps its width and focus. */
  loading?: boolean;
  /** Styles the single child (such as a router Link) as the button. */
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, asChild = false, className = "", onClick, children, ...props },
  ref,
) {
  // A variant class written on the page wins over the variant prop.
  const hasVariantClass = /lf-cm-btn--(primary|secondary|ghost|danger|link)\b/.test(className);
  const classes = ["lf-cm-btn", !hasVariantClass && variantClass[variant], sizeClass[size], className]
    .filter(Boolean)
    .join(" ");

  if (asChild) {
    const child = Children.only(children);
    if (!isValidElement(child)) return null;
    const element = child as ReactElement<Record<string, unknown>>;
    const childClick = element.props.onClick as ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
    return cloneElement(element, {
      ...props,
      ...element.props,
      ...(ref ? { ref } : {}),
      className: [classes, element.props.className].filter(Boolean).join(" "),
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        childClick?.(event);
        onClick?.(event);
      },
    });
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault(); // also stops a second form submit
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      {...props}
      className={classes}
      onClick={handleClick}
      aria-busy={loading || props["aria-busy"]}
      aria-disabled={loading || props["aria-disabled"]}
    >
      {loading ? (
        <>
          <span className="lf-cm-btn-label">{children as ReactNode}</span>
          <span className="lf-cm-btn-spinner" aria-hidden="true" />
        </>
      ) : children}
    </button>
  );
});
