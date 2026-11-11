import type { CareerJob } from "@/features/careers/types";
import { inputClassName as careerInput } from "@/components/shared/form/FormField";
import { CareerField } from "./ApplicationFields";

export function PersonalInfoStep({
  jobs,
  jobId,
  onJobChange,
}: {
  jobs: CareerJob[];
  jobId: string;
  onJobChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold sm:col-span-2">
        Position applying for *
        <select
          name="jobId"
          required
          value={jobId}
          onChange={(e) => onJobChange(e.target.value)}
          className={careerInput}
        >
          <option value="">Select a vacancy</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} — {job.department}
            </option>
          ))}
        </select>
      </label>
      <CareerField label="Full name" name="fullName" required />
      <CareerField label="Father / spouse name" name="parentName" />
      <CareerField label="Date of birth" name="dob" type="date" />
      <label className="text-sm font-semibold">
        Gender
        <select className={careerInput} name="gender">
          <option value="">Select</option>
          {["Female", "Male", "Non-binary", "Prefer not to say"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <CareerField label="Mobile number" name="phone" required />
      <CareerField label="Email address" name="email" type="email" required />
      <CareerField label="Current address" name="address" />
      <CareerField label="City" name="city" />
      <CareerField label="State" name="state" />
      <CareerField label="PIN code" name="pin" />
    </div>
  );
}
