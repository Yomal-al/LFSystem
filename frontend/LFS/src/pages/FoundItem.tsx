import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
// @ts-ignore
import api from "../../api.js";
import { fetchLostItem, friendlyError, isAbortError, type LostItem } from "../api/communityApi";
import { formatDate } from "../api/communityFormat";
import { PhotoField } from "../components/report/PhotoField";
import { ReportFooter, ReportLayout } from "../components/report/ReportLayout";
import { DRAFT_MESSAGE, errorStatus, saveDraft, submitMessage, takeDraft, today } from "../components/report/reportForm";
import { loadDashboardFonts } from "./dashboardFonts";

loadDashboardFonts();

/**
 * ADAPT: sent as multipart/form-data with id (the lost item), itemFoundDate
 * (yyyy-MM-dd), itemFoundTime (HH:mm, only if given), itemFoundPlace,
 * itemFoundNote, finderPhone and image. The backend takes the finder from the
 * login token, never from the form, and gives the phone number only to the owner
 * once they confirm the item is theirs.
 */
const FOUND_ENDPOINT = "/items/add_found_item";

type FoundForm = { date: string; time: string; place: string; phone: string; note: string };

function isPhoneNumber(phone: string): boolean {
  return /^[\d +()-]{7,20}$/.test(phone) && phone.replace(/\D/g, "").length >= 7;
}

function foundMessage(error: unknown): string {
  const status = errorStatus(error);
  if (status === 403) return "This is your own post, so you can’t mark it as found.";
  if (status === 404) return "This item is no longer on the board.";
  if (status === 409) return "This item can’t be marked as found anymore. Someone may have done it already.";
  return submitMessage(error);
}

/** The item comes from the popup. After a login or a reload it is looked up again. */
function useLostItem(id: string) {
  const passed = (useLocation().state as { item?: LostItem } | null)?.item;
  const [item, setItem] = useState<LostItem | null>(passed?.id === id ? passed : null);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (item?.id === id) return;
    const controller = new AbortController();
    setProblem(null);
    fetchLostItem(id, controller.signal)
      .then((found) => (found ? setItem(found) : setProblem("missing")))
      .catch((error) => {
        if (!isAbortError(error) && !controller.signal.aborted) setProblem(friendlyError(error));
      });
    return () => controller.abort();
  }, [id, item, attempt]);

  return { item: item?.id === id ? item : null, problem, retry: () => setAttempt((n) => n + 1) };
}

export default function FoundItem() {
  const { itemId = "" } = useParams();
  const { item, problem, retry } = useLostItem(itemId);

  return (
    <ReportLayout>
      {item ? (
        <FoundItemForm key={item.id} item={item} />
      ) : problem === null ? (
        <p className="uv-report-wait" role="status">Loading the item…</p>
      ) : problem === "missing" ? (
        <div className="uv-report-wait" role="alert">
          <h1>This item isn’t on the board anymore</h1>
          <p>It may already be marked as found, or the post was removed.</p>
          <Link className="uv-primary-button" to="/community">Back to the board</Link>
        </div>
      ) : (
        <div className="uv-report-wait" role="alert">
          <h1>We couldn’t load this item</h1>
          <p>{problem}</p>
          <button type="button" className="uv-primary-button" onClick={retry}>Try again</button>
        </div>
      )}
    </ReportLayout>
  );
}

function FoundItemForm({ item }: { item: LostItem }) {
  const navigate = useNavigate();
  const draftKey = `lfs-found-draft-${item.id}`;
  const [form, setForm] = useState<FoundForm>(() => ({ date: today(), time: "", place: "", phone: "", note: "" }));
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onPage = useRef(true);
  const phoneEdited = useRef(false);

  useEffect(() => {
    onPage.current = true;
    const draft = takeDraft(draftKey);
    if (draft) {
      setForm({
        date: String(draft.date ?? ""),
        time: String(draft.time ?? ""),
        place: String(draft.place ?? ""),
        phone: "",
        note: String(draft.note ?? ""),
      });
      setError(DRAFT_MESSAGE);
    }
    return () => {
      onPage.current = false;
    };
  }, [draftKey]);

  // Starts with the account's own number, unless there is already one in the field.
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/me", { signal: controller.signal, timeout: 10000 })
      .then(({ data }: { data?: { mobileNo?: string | null } }) => {
        const phone = String(data?.mobileNo ?? "").trim();
        if (!phone || phoneEdited.current || controller.signal.aborted) return;
        setForm((current) => ({ ...current, phone }));
      })
      .catch(() => {}); // the person can type it instead
    return () => controller.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!form.place.trim()) {
      setError("Say where you found it to continue.");
      return;
    }
    if (form.time && new Date(`${form.date}T${form.time}`) > new Date()) {
      setError("The time found can’t be in the future.");
      return;
    }
    if (!isPhoneNumber(form.phone.trim())) {
      setError("Enter a phone number the owner can call, for example +94 77 123 4567.");
      return;
    }
    if (!image) {
      setError("Add a photo of the item you found to continue.");
      return;
    }

    const body = new FormData();
    body.append("id", item.id);
    body.append("itemFoundDate", form.date);
    if (form.time) body.append("itemFoundTime", form.time);
    body.append("itemFoundPlace", form.place.trim());
    body.append("itemFoundNote", form.note.trim());
    body.append("finderPhone", form.phone.trim());
    body.append("image", image);

    setBusy(true);
    try {
      await api.post(FOUND_ENDPOINT, body, { headers: { "Content-Type": "multipart/form-data" } });
      if (onPage.current) {
        const notice = `Thank you. The owner of “${item.name}” has been told and will be asked to check your photo.`;
        navigate("/community", { replace: true, state: { notice } });
      }
    } catch (failure) {
      if (errorStatus(failure) === 401) {
        // The next person to log in on this device must not find the phone number here.
        const { phone: _phone, ...text } = form;
        saveDraft(draftKey, text);
      }
      if (!onPage.current) return;
      setError(foundMessage(failure));
      setBusy(false);
    }
  }

  return (
    <>
      <div className="uv-form-intro">
        <h1>Mark as found</h1>
        <p>Add a photo of what you found. The owner will get it to check that the item is theirs.</p>
        <div className="uv-found-item">
          {item.imageUrl && <img src={item.imageUrl} alt="" />}
          <div>
            <strong>{item.name}</strong>
            {item.dateLost && <span>Lost {formatDate(item.dateLost)}</span>}
            {item.reward && <span>Reward: {item.reward}</span>}
          </div>
        </div>
        <div className="uv-private-note">
          <ShieldCheck size={17} aria-hidden="true" /> Your phone number is shown only to the owner, and only after they confirm the item is theirs.
        </div>
      </div>

      <form className="uv-report-form" onSubmit={submit}>
        <div className="uv-form-grid">
          <label className="uv-field uv-field-full">
            <span>Where you found it <b>*</b></span>
            <input
              required
              maxLength={150}
              value={form.place}
              onChange={(e) => setForm({ ...form, place: e.target.value })}
              placeholder="e.g. Library, second floor"
            />
          </label>
          <label className="uv-field">
            <span>Date found <b>*</b></span>
            <input
              required
              type="date"
              max={today()}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>
          <label className="uv-field">
            <span>Time found</span>
            <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </label>
          <label className="uv-field uv-field-full">
            <span>Your phone number <b>*</b></span>
            <input
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              value={form.phone}
              onChange={(e) => {
                phoneEdited.current = true;
                setForm({ ...form, phone: e.target.value });
              }}
              placeholder="e.g. +94 77 123 4567"
            />
          </label>
          <label className="uv-field uv-field-full">
            <span>Note for the owner</span>
            <textarea
              maxLength={1000}
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Its condition, or where it is being kept…"
            />
            <small>{form.note.length}/1000</small>
          </label>
          <PhotoField file={image} label="Photo of the item you found" onChange={setImage} onError={setError} />
        </div>
        <ReportFooter error={error} busy={busy} submitLabel="Mark as found" />
      </form>
    </>
  );
}
