// lib/routes.ts
export type AccountType = "agent" | "usager";

export const DASHBOARD_BY_ACCOUNT: Record<AccountType, string> = {
  usager: "/usager/demandes",
  agent: "/agent/demandes",
};

export const ESPACE_LABEL: Record<AccountType, string> = {
  usager: "Mon espace",
  agent: "Espace agent",
};
