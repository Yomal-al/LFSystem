import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import "../../assets/lf-ui.css";

/*
  Built on the browser's own <dialog>, which keeps keyboard focus inside,
  blocks the page behind, and always sits on top. No extra packages needed.
*/

type DialogContextValue = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog(): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) throw new Error("Dialog parts must be used inside <Dialog>");
  return context;
}

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  const id = useId();
  return (
    <DialogContext.Provider value={{ open, onOpenChange, titleId: `${id}-title`, descriptionId: `${id}-description` }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogContent(props: HTMLAttributes<HTMLDialogElement>) {
  const { open } = useDialog();
  return open ? <OpenDialog {...props} /> : null;
}

function OpenDialog({ className = "", children, ...props }: HTMLAttributes<HTMLDialogElement>) {
  const { onOpenChange, titleId, descriptionId } = useDialog();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    // The browser focuses the first button, which would open a long popup scrolled past its start.
    const start = dialog.querySelector<HTMLElement>("[data-first-focus]");
    if (start) {
      start.focus();
      dialog.scrollTop = 0;
    }
    return () => {
      dialog.close(); // also returns focus to the button that opened it
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault(); // the parent decides (e.g. stay open while saving)
    onOpenChange(false);
  }

  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const outside =
      event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    if (outside) onOpenChange(false);
  }

  return (
    <dialog
      {...props}
      ref={dialogRef}
      className={`lf-cm-modal ${className}`.trim()}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onOpenChange(false);
      }}
    >
      {children}
      <button type="button" className="lf-cm-modal-close" aria-label="Close" onClick={() => onOpenChange(false)}>
        <X size={18} aria-hidden="true" />
      </button>
    </dialog>
  );
}

export function DialogHeader(props: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} />;
}

export function DialogTitle(props: HTMLAttributes<HTMLHeadingElement>) {
  const { titleId } = useDialog();
  return <h2 {...props} id={titleId} />;
}

export function DialogDescription(props: HTMLAttributes<HTMLParagraphElement>) {
  const { descriptionId } = useDialog();
  return <p {...props} id={descriptionId} />;
}
