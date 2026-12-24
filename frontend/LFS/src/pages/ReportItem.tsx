import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
// @ts-ignore
import api from "../../api.js";
import { PhotoField } from "../components/report/PhotoField";
import { ReportFooter, ReportLayout } from "../components/report/ReportLayout";
import { DRAFT_MESSAGE, errorStatus, saveDraft, submitMessage, takeDraft, today } from "../components/report/reportForm";
import { loadDashboardFonts } from "./dashboardFonts";

loadDashboardFonts();

/**
 * ADAPT: sent as multipart/form-data with itemName, itemDescription,
 * itemLostDate (yyyy-MM-dd), itemReward (only if given) and image. The backend
 * takes the owner from the login token, never from the form.
 */
const REPORT_ENDPOINT = "/items/add_lost_item";

type ReportForm = {
  itemName: string;
  itemDescription: string;
  itemLostDate: string;
  itemReward: string;
  image: File | null;
};

const emptyForm: ReportForm = { itemName: "", itemDescription: "", itemLostDate: "", itemReward: "", image: null };

const DRAFT_KEY = "lfs-report-draft";

export default function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);
  const onPage = useRef(true);

  useEffect(() => {
    onPage.current = true;
    const draft = takeDraft(DRAFT_KEY);
    if (draft) {
      setForm({
        itemName: String(draft.itemName ?? ""),
        itemDescription: String(draft.itemDescription ?? ""),
        itemLostDate: String(draft.itemLostDate ?? ""),
        itemReward: String(draft.itemReward ?? ""),
        image: null,
      });
      setSubmitError(DRAFT_MESSAGE);
    }
    return () => {
      onPage.current = false;
    };
  }, []);

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSubmitError("");
    if (!form.itemName.trim() || !form.itemDescription.trim()) {
      setSubmitError("Add the item’s name and a short description to continue.");
      return;
    }
    if (!form.image) {
      setSubmitError("Add a photo of the missing item to continue.");
      return;
    }

    const body = new FormData();
    body.append("itemName", form.itemName.trim());
    body.append("itemDescription", form.itemDescription.trim());
    body.append("itemLostDate", form.itemLostDate);
    if (form.itemReward.trim()) body.append("itemReward", form.itemReward.trim());
    body.append("image", form.image);

    setBusy(true);
    try {
      await api.post(REPORT_ENDPOINT, body, { headers: { "Content-Type": "multipart/form-data" } });
      // Someone who has moved on to another page stays where they are.
      if (onPage.current) navigate("/community", { replace: true, state: { notice: "Your lost item is now on the board." } });
    } catch (error) {
      if (errorStatus(error) === 401) {
        const { image: _photo, ...text } = form;
        saveDraft(DRAFT_KEY, text);
      }
      if (!onPage.current) return;
      setSubmitError(submitMessage(error));
      setBusy(false);
    }
  }

  return (
    <ReportLayout>
      <div className="uv-form-intro">
        <div className="uv-eyebrow">LET’S BRING IT BACK</div>
        <h1>Report a missing item</h1>
        <p>Share a few details and a photo. Your community can keep an eye out.</p>
        <div className="uv-private-note">
          <ShieldCheck size={17} aria-hidden="true" /> Your contact details aren’t shown on the community board.
        </div>
      </div>

      <form className="uv-report-form" onSubmit={submitReport}>
        <div className="uv-form-grid">
          <label className="uv-field">
            <span>Item name <b>*</b></span>
            <input
              required
              maxLength={100}
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g. Black leather wallet"
            />
          </label>
          <label className="uv-field">
            <span>Date last seen <b>*</b></span>
            <input
              required
              type="date"
              max={today()}
              value={form.itemLostDate}
              onChange={(e) => setForm({ ...form, itemLostDate: e.target.value })}
            />
          </label>
          <label className="uv-field uv-field-full">
            <span>Description <b>*</b></span>
            <textarea
              required
              maxLength={1000}
              rows={3}
              value={form.itemDescription}
              onChange={(e) => setForm({ ...form, itemDescription: e.target.value })}
              placeholder="Color, brand, distinctive marks, and where you last remember having it…"
            />
            <small>{form.itemDescription.length}/1000</small>
          </label>
          <div className="uv-field uv-field-full">
            <label htmlFor="item-reward">Reward</label>
            <input
              id="item-reward"
              maxLength={100}
              value={form.itemReward}
              onChange={(e) => setForm({ ...form, itemReward: e.target.value })}
              placeholder="e.g. Rs. 2000 or a small gift"
              aria-describedby="item-reward-hint"
            />
            <p id="item-reward-hint" className="uv-field-hint">Optional. An amount or a gift for whoever finds it.</p>
          </div>

          <PhotoField
            file={form.image}
            label="Photo of the missing item"
            onChange={(image) => setForm((current) => ({ ...current, image }))}
            onError={setSubmitError}
          />
        </div>

        <ReportFooter error={submitError} busy={busy} submitLabel="Submit report" />
      </form>
    </ReportLayout>
  );
}
