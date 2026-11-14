export type NavigationPromotionData = {
  currentSession: string | null;
  admissionsOpen: boolean;
  campus: { title: string; imageUrl: string | null } | null;
  hasPublishedModelPapers: boolean;
  latestNotice: { title: string; date: string; href: string } | null;
  careersEnabled: boolean;
  hasOpenCareers: boolean;
};
