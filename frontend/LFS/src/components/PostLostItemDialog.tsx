import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, TriangleAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { ApiError, createLostItem, extractFieldErrors, friendlyError } from "../api/communityApi";
import { parseDate, todayInputValue } from "../api/communityFormat";
import { authLink } from "./SignInPrompt";

const NAME_MIN = 3;
const NAME_MAX = 80;
const DESC_MIN = 10;
const DESC_MAX = 500;

type Values = { itemName: string; itemDescription: string; dateLost: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { itemName: "", itemDescription: "", dateLost: "" };

function validate(values: Values): Errors {
  const errors: Errors = {};
  const name = values.itemName.trim();
  const description = values.itemDescription.trim();

  if (!name) errors.itemName = "Give the item a short name.";
  else if (name.length < NAME_MIN) errors.itemName = `Use at least ${NAME_MIN} characters.`;
  else if (name.length > NAME_MAX) errors.itemName = `Keep it under ${NAME_MAX} characters.`;

  if (!description) errors.itemDescription = "Describe the item so people can recognise it.";
  else if (description.length < DESC_MIN) errors.itemDescription = `Add a little more detail (at least ${DESC_MIN} characters).`;
  else if (description.length > DESC_MAX) errors.itemDescription = `Keep it under ${DESC_MAX} characters.`;

  if (!values.dateLost) errors.dateLost = "Pick the day you lost it.";
  else {
    const date = parseDate(values.dateLost);
    if (!date) errors.dateLost = "That date doesn’t look right.";
    else if (values.dateLost > todayInputValue()) errors.dateLost = "The date can’t be in the future.";
  }
  return errors;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPosted: () => void;
};

export function PostLostItemDialog({ open, onOpenChange, onPosted }: Props) {
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<{ message: string; needsSignIn: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) {
      setValues(EMPTY);
      setTouched({});
      setServerErrors({});
      setFormError(null);
      setSubmitting(false);
      setSubmitted(false);
    }
  }, [open]);

  const clientErrors = useMemo(() => validate(values), [values]);
  const visible = (field: keyof Values): string | undefined =>
    touched[field] || submitted ? (clientErrors[field] ?? serverErrors[field]) : serverErrors[field];

  function update<K extends keyof Values>(field: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setServerErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(clientErrors).length > 0) {
      const first = (["itemName", "itemDescription", "dateLost"] as const).find((f) => clientErrors[f]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await createLostItem(values);
      onPosted();
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setFormError({
          message:
            error.status === 401
              ? "Your session has expired. Please sign in again to publish."
              : "This account isn’t allowed to publish lost items.",
          needsSignIn: error.status === 401,
        });
      } else {
        const fields = extractFieldErrors(error);
        const mapped: Errors = {};
        (["itemName", "itemDescription", "dateLost"] as const).forEach((key) => {
          if (fields[key]) mapped[key] = fields[key];
        });
        setServerErrors(mapped);
        setFormError({ message: Object.keys(mapped).length ? "Please fix the highlighted fields." : friendlyError(error), needsSignIn: false });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const nameError = visible("itemName");
  const descError = visible("itemDescription");
  const dateError = visible("dateLost");
  const login = authLink("/login");

  return (
    <Dialog open={open} onOpenChange={(next) => (!submitting ? onOpenChange(next) : undefined)}>
      <DialogContent className="lf-cm lf-cm-dialog lf-cm-dialog--form">
        <DialogHeader className="lf-cm-dialog-head">
          <DialogTitle className="lf-cm-dialog-title">Post a lost item</DialogTitle>
          <DialogDescription className="lf-cm-dialog-copy">
            Share what you’ve lost. Only the details below will be visible to the community — never your name or email.
          </DialogDescription>
        </DialogHeader>

        <form className="lf-cm-form" onSubmit={handleSubmit} noValidate>
          <div className="lf-cm-field">
            <Label htmlFor={`${uid}-itemName`} className="lf-cm-label">
              Item name
            </Label>
            <Input
              id={`${uid}-itemName`}
              className="lf-cm-input"
              value={values.itemName}
              maxLength={NAME_MAX + 20}
              placeholder="e.g. Keys with a blue tag"
              autoComplete="off"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? `${uid}-itemName-err` : undefined}
              onChange={(e) => update("itemName", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, itemName: true }))}
            />
            {nameError && (
              <p className="lf-cm-error" id={`${uid}-itemName-err`} role="alert">
                {nameError}
              </p>
            )}
          </div>

          <div className="lf-cm-field">
            <Label htmlFor={`${uid}-itemDescription`} className="lf-cm-label">
              Description
            </Label>
            <Textarea
              id={`${uid}-itemDescription`}
              className="lf-cm-input lf-cm-textarea"
              value={values.itemDescription}
              rows={4}
              placeholder="Colour, brand, anything that makes it easy to recognise."
              aria-invalid={Boolean(descError)}
              aria-describedby={`${uid}-itemDescription-hint${descError ? ` ${uid}-itemDescription-err` : ""}`}
              onChange={(e) => update("itemDescription", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, itemDescription: true }))}
            />
            <div className="lf-cm-field-foot">
              {descError ? (
                <p className="lf-cm-error" id={`${uid}-itemDescription-err`} role="alert">
                  {descError}
                </p>
              ) : (
                <span />
              )}
              <span
                id={`${uid}-itemDescription-hint`}
                className={values.itemDescription.trim().length > DESC_MAX ? "lf-cm-counter lf-cm-counter--over" : "lf-cm-counter"}
              >
                {values.itemDescription.trim().length}/{DESC_MAX}
              </span>
            </div>
          </div>

          <div className="lf-cm-field">
            <Label htmlFor={`${uid}-dateLost`} className="lf-cm-label">
              Date lost
            </Label>
            <Input
              id={`${uid}-dateLost`}
              type="date"
              className="lf-cm-input"
              value={values.dateLost}
              max={todayInputValue()}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? `${uid}-dateLost-err` : undefined}
              onChange={(e) => update("dateLost", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, dateLost: true }))}
            />
            {dateError && (
              <p className="lf-cm-error" id={`${uid}-dateLost-err`} role="alert">
                {dateError}
              </p>
            )}
          </div>

          {formError && (
            <div className="lf-cm-formerror" role="alert">
              <TriangleAlert aria-hidden="true" size={16} />
              <span>
                {formError.message}{" "}
                {formError.needsSignIn && (
                  <Link to={login.to} state={login.state}>
                    Log in
                  </Link>
                )}
              </span>
            </div>
          )}

          <div className="lf-cm-dialog-actions">
            <Button type="submit" className="lf-cm-btn lf-cm-btn--primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 aria-hidden="true" size={16} className="lf-cm-spin" /> Posting…
                </>
              ) : (
                "Publish post"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="lf-cm-btn lf-cm-btn--secondary"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
