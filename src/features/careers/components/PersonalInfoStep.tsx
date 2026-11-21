import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import type { CareerJob } from "@/features/careers/types";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";
import { CareerField } from "./ApplicationFields";
import { FieldError } from "@/components/shared/form/FieldError";

export function PersonalInfoStep({
  jobs,
  jobId,
  onJobChange,
  errors,
}: {
  jobs: CareerJob[];
  jobId: string;
  onJobChange: (value: string) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FieldLabel className="text-sm font-semibold sm:col-span-2">
        Position applying for *
        <Select
          name="jobId"
          required
          value={jobId}
          onChange={(e) => onJobChange(e.target.value)}
          className={careerInput}
          aria-required="true"
          aria-invalid={Boolean(errors.jobId)}
        >
          <option value="">Select a vacancy</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} — {job.department}
            </option>
          ))}
        </Select>
        <FieldError id="jobId-error" message={errors.jobId} />
      </FieldLabel>
      <CareerField
        label="Full name"
        name="fullName"
        required
        error={errors.fullName}
      />
      <CareerField
        label="Father / spouse name"
        name="parentName"
        error={errors.parentName}
      />
      <CareerField
        label="Date of birth"
        name="dob"
        type="date"
        error={errors.dob}
      />
      <FieldLabel className="text-sm font-semibold">
        Gender
        <Select
          className={careerInput}
          name="gender"
          aria-invalid={Boolean(errors.gender)}
        >
          <option value="">Select</option>
          {["Female", "Male", "Non-binary", "Prefer not to say"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </Select>
      </FieldLabel>
      <CareerField
        label="Mobile number"
        name="phone"
        required
        error={errors.phone}
      />
      <CareerField
        label="Email address"
        name="email"
        type="email"
        required
        error={errors.email}
      />
      <CareerField
        label="Current address"
        name="address"
        error={errors.address}
      />
      <CareerField label="City" name="city" error={errors.city} />
      <CareerField label="State" name="state" error={errors.state} />
      <CareerField label="PIN code" name="pin" error={errors.pin} />
    </div>
  );
}
