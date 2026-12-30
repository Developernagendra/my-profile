import { useRef, useState } from "react";
import { Upload, X, FileText, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";

export const ImageUploader = ({
  value,
  onChange,
  folder = "projects",
  accept = "image/*",
  endpoint = "/uploads/image",
  label = "Upload Image",
  isResume = false,
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    if (!isResume) formData.append("folder", folder);

    setUploading(true);
    try {
      const { data } = await api.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(data.data);
      toast.success(isResume ? "Resume uploaded!" : "Image uploaded!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed. Check Cloudinary configuration."));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleClear = () => {
    onChange({ url: "", publicId: "", ...(isResume ? { fileName: "" } : {}) });
  };

  return (
    <div>
      <label className="label-text">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value?.url && !isResume && (
          <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/10">
            <img src={value.url} alt="Uploaded preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-500"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {value?.url && isResume && (
          <div className="flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-200">
            <FileText className="h-4 w-4 shrink-0" />
            <span className="truncate max-w-[200px]">{value.fileName || "Uploaded Resume"}</span>
            <button type="button" onClick={handleClear} className="hover:text-red-300">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-secondary !py-2.5 !px-4 text-xs"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              {value?.url ? "Replace File" : label}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
