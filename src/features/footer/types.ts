export type FooterSiteSettings = Readonly<Record<string, unknown>> & {
  contactPhonePrimary?: string;
  contactEmail?: string;
  contactAddress?: string;
  workingHours?: string;
  mapUrl?: string;
  socialLinks?: Readonly<Record<string, unknown>>;
};
