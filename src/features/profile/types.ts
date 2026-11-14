export type Profile = {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  photoURL: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  role: string;
  roles: string[];
  superadmin: boolean;
  status: string;
  designation: string;
  employeeId: string;
  department: string;
  joiningDate: string;
  teacher: { name: string; subjects: string[]; classes: string[] } | null;
  createdAt: string;
  lastSignInAt: string;
  passwordChangedAt: string;
  emailVerified: boolean;
  disabled: boolean;
  mfaEnabled: boolean;
  googleLinked: boolean;
  accessLevel: string;
  permissions: { id: string; label: string }[];
};

export type ProfileTab = "overview" | "personal" | "security" | "roles" | "activity";

export const PROFILE_TAB_IDS: ProfileTab[] = [
  "overview",
  "personal",
  "security",
  "roles",
  "activity",
];
