import { useEffect, useMemo, useRef } from "react";
import { flushSync } from "react-dom";
import { ImagePlus, Upload, X } from "lucide-react";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type Props = {
  file: File | null;
  /** Read out by screen readers, e.g. "Photo of the missing item". */
  label: string;
  onChange: (file: File | null) => void;
  /** An empty message clears the last one. */
  onError: (message: string) => void;
};

export function PhotoField({ file, label, onChange, onError }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const uploadButton = useRef<HTMLButtonElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function choose(next?: File) {
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      onError("Choose a JPG, PNG, or WEBP photo.");
      return;
    }
    if (next.size > MAX_IMAGE_BYTES) {
      onError("The image must be smaller than 10 MB.");
      return;
    }
    onError("");
    onChange(next);
  }

  function remove() {
    flushSync(() => onChange(null));
    uploadButton.current?.focus();
  }

  return (
    <div className="uv-field uv-field-full">
      <span>Photo <b>*</b></span>
      <input
        ref={input}
        className="uv-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        onChange={(event) => {
          choose(event.target.files?.[0]);
          event.target.value = ""; // so the same file can be chosen again
        }}
      />
      {file ? (
        <div className="uv-image-preview">
          <img src={preview} alt={`Preview: ${label.toLowerCase()}`} />
          <div>
            <strong>{file.name}</strong>
            <small>{(file.size / 1024 / 1024).toFixed(1)} MB · Image preview</small>
            <button type="button" onClick={remove}>
              Remove photo <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <button
          ref={uploadButton}
          type="button"
          className="uv-upload-zone"
          onClick={() => input.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            choose(event.dataTransfer.files[0]);
          }}
        >
          <span className="uv-upload-icon"><ImagePlus size={21} aria-hidden="true" /></span>
          <span>
            <strong>Choose a photo or drag it here</strong>
            <small>JPG, PNG, or WEBP · Up to 10 MB</small>
          </span>
          <span className="uv-browse-button"><Upload size={16} aria-hidden="true" /> Browse</span>
        </button>
      )}
    </div>
  );
}
