import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { Turnstile } from "@marsidev/react-turnstile";
import Link from "next/link";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";
import { FieldError } from "@/components/shared/form/FieldError";

export function DocumentUploadStep({
  setToken,
  requirements = [],
  errors = {},
}: {
  setToken: (value: string) => void;
  requirements?: string[];
  errors?: Record<string, string>;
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
      <FieldLabel className="block text-sm font-semibold">
        Updated Resume / CV (PDF; max 5 MB) *
        <input
          className={careerInput}
          name="resume"
          type="file"
          accept="application/pdf"
          required
          aria-required="true"
          aria-invalid={Boolean(errors.resume)}
          aria-describedby={errors.resume ? "resume-error" : undefined}
        />
        <FieldError id="resume-error" message={errors.resume} />
      </FieldLabel>
      <FieldLabel className="block text-sm font-semibold">
        Passport-size photograph (optional)
        <input
          className={careerInput}
          name="photo"
          type="file"
          accept="image/jpeg,image/png"
          aria-invalid={Boolean(errors.photo)}
          aria-describedby={errors.photo ? "photo-error" : undefined}
        />
        <FieldError id="photo-error" message={errors.photo} />
      </FieldLabel>
      <FieldLabel className="block text-sm font-semibold">
        Supporting documents (PDF, JPG or PNG; max 5 MB each)
        <input
          className={careerInput}
          name="documents"
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          multiple
          aria-invalid={Boolean(errors.documents)}
          aria-describedby={errors.documents ? "documents-error" : undefined}
        />
        <FieldError id="documents-error" message={errors.documents} />
      </FieldLabel>
      <FieldLabel className="flex gap-3 text-sm">
        <Checkbox
          name="declaration"
          required
          aria-required="true"
          aria-invalid={Boolean(errors.declaration)}
          aria-describedby={
            errors.declaration ? "declaration-error" : undefined
          }
        />
        <span>I confirm the information submitted is accurate.</span>
      </FieldLabel>
      <FieldError id="declaration-error" message={errors.declaration} />
      <FieldLabel className="flex gap-3 text-sm">
        <Checkbox
          name="privacyConsent"
          required
          aria-required="true"
          aria-invalid={Boolean(errors.privacyConsent)}
          aria-describedby={
            errors.privacyConsent ? "privacyConsent-error" : undefined
          }
        />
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
      </FieldLabel>
      <FieldError id="privacyConsent-error" message={errors.privacyConsent} />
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
