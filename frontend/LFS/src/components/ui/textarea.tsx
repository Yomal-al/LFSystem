import { forwardRef, type TextareaHTMLAttributes } from "react";
import "../../assets/lf-ui.css";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className = "", ...props }, ref) {
    return <textarea {...props} ref={ref} className={`lf-cm-input lf-cm-textarea ${className}`.trim()} />;
  },
);
