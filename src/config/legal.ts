export type LegalPublisherMode = "particulier" | "entreprise";

export const legalPublisher = {
  mode: "particulier" as LegalPublisherMode,
  email: "tradylist@gmail.com",
  /** Renseigner en mode « entreprise » ; les champs vides ne s’affichent pas. */
  company: {
    name: "",
    status: "",
    address: "",
    siret: "",
  },
};

export const legalHost = {
  name: "Hostinger International Ltd",
  address: "61 Lordou Vironos Street, 6023 Larnaca, Chypre",
  url: "https://www.hostinger.com",
};