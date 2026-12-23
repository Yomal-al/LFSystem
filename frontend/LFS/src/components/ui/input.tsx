import { forwardRef, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import "../../assets/lf-ui.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Icon shown inside the field, on the left. */
  icon?: ReactNode;
  /** Adds a clear button while the (controlled) field has text. */
  onClear?: () => void;
  clearLabel?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, onClear, clearLabel = "Clear", className = "", ...props },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const field = <input {...props} ref={setRef} className={`lf-cm-input ${className}`.trim()} />;
  if (!icon && !onClear) return field;

  const canClear = Boolean(onClear && props.value && !props.disabled && !props.readOnly);

  return (
    <div className="lf-cm-inputwrap" data-icon={icon ? "" : undefined} data-clear={onClear ? "" : undefined}>
      {icon && <span className="lf-cm-inputwrap-icon" aria-hidden="true">{icon}</span>}
      {field}
      {canClear && (
        <button
          type="button"
          className="lf-cm-inputwrap-clear"
          aria-label={clearLabel}
          onClick={() => {
            onClear?.();
            inputRef.current?.focus();
          }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
});
