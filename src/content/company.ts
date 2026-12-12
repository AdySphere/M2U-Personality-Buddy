/**
 * Company details shown discreetly in the footer and legal pages.
 * Only verified details should be added (Admin → Settings). Do not invent
 * addresses, licence numbers, registration details or regulatory approvals.
 */
export interface CompanySettings {
  legalName: string;
  supportEmail: string;
  registeredAddress: string;
  registrationNumber: string;
  licenceDetails: string;
}

export const DEFAULT_COMPANY: CompanySettings = {
  legalName: "Adisphere Co",
  supportEmail: "",
  registeredAddress: "",
  registrationNumber: "",
  licenceDetails: "",
};
