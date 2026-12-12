import "server-only";
import { cache } from "react";
import { DEFAULT_COMPANY, type CompanySettings } from "@/content/company";
import { getDb } from "@/lib/db";

export const getCompanySettings = cache(async (): Promise<CompanySettings> => {
  try {
    const db = await getDb();
    const row = await db.first("platform_settings", { eq: { key: "company" } });
    return { ...DEFAULT_COMPANY, ...((row?.value as Partial<CompanySettings> | undefined) ?? {}), legalName: DEFAULT_COMPANY.legalName };
  } catch {
    return DEFAULT_COMPANY;
  }
});
