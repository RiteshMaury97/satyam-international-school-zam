import { Turnstile } from "@marsidev/react-turnstile";
import Link from "next/link";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";

export function DocumentUploadStep({
  setToken,
  requirements = [],
}: {
  setToken: (value: string) => void;
  requirements?: string[];
}) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#142456]">
        Documents and declaration
      </h2>
      {requirements.length > 0 && (
        <p className="rounded-lg bg-orange-50 p-3 text-sm">
          <strong>Requested documents:</strong> {requirements.join(", ")}
        </p>
      )}
      <label className="block text-sm font-semibold">
        Updated Resume / CV (PDF; max 5 MB) *
        <input
          className={careerInput}
          name="resume"
          type="file"
          accept="application/pdf"
          required
        />
      </label>
      <label className="block text-sm font-semibold">
        Passport-size photograph (optional)
        <input
          className={careerInput}
          name="photo"
          type="file"
          accept="image/jpeg,image/png"
        />
      </label>
      <label className="block text-sm font-semibold">
        Supporting documents (PDF, JPG or PNG; max 5 MB each)
        <input
          className={careerInput}
          name="documents"
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          multiple
        />
      </label>
      <label className="flex gap-3 text-sm">
        <input name="declaration" type="checkbox" required />
        <span>I confirm the information submitted is accurate.</span>
      </label>
      <label className="flex gap-3 text-sm">
        <input name="privacyConsent" type="checkbox" required />
        <span>
          I consent to recruitment processing and have read the{" "}
          <Link
            href="/privacy-policy"
            target="_blank"
            className="font-semibold text-orange-700 underline"
          >
            privacy policy
          </Link>
          .
        </span>
      </label>
      <p className="text-xs text-slate-500">
        Submission does not guarantee employment.
      </p>
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        <Turnstile
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={setToken}
          onExpire={() => setToken("")}
        />
      )}
    </div>
  );
}
