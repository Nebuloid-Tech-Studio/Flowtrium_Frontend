export interface OrganizationSettings {
  logoUrl?: string | null;
  companyName: string;
  legalCompanyName: string;
  websiteUrl: string;
  gstNumber: string;
  vatNumber: string;
  businessAddress: string;
  timezone?: string;
  dateFormat?: string;
  timeFormat?: string;
  currency?: string;
}
