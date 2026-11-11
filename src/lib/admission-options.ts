export const ADMISSION_CLASSES = [
  "Nursery",
  "LKG",
  "UKG",
  ...Array.from({ length: 12 }, (_, index) => `Class ${index + 1}`),
] as const;

export const ADMISSION_BOARDS = ["CBSE", "ICSE", "State Board", "Other"] as const;
export const ADMISSION_GENDERS = ["Male", "Female", "Other"] as const;
export const GUARDIAN_RELATIONS = ["Grandparent", "Uncle/Aunt", "Legal Guardian", "Other"] as const;
