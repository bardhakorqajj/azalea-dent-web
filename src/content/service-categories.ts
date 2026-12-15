/**
 * The groups the treatment grid can be filtered by. A treatment the clinic
 * adds in the dashboard with a slug not listed here still shows under "all".
 */
export const SERVICE_CATEGORIES = ["prevention", "restorative", "surgery", "aesthetic"] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const serviceCategory: Record<string, ServiceCategory> = {
  "stomatologji-e-pergjithshme": "prevention",
  pedodonci: "prevention",
  parodontologji: "prevention",
  endodonci: "restorative",
  protetike: "restorative",
  "kirurgji-orale": "surgery",
  "estetike-dentare": "aesthetic",
  ortodonci: "aesthetic",
};
