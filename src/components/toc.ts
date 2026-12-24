export type TocItemId =
  "profile" | "work" | "writing" | "activities" | "skills" | "races" | "contact";

export type TocItem = {
  id: TocItemId;
  label: string;
};

export const TOC_ITEMS: TocItem[] = [
  { id: "work", label: "Work" },
  { id: "writing", label: "Writing" },
  { id: "activities", label: "Activities" },
  { id: "skills", label: "Skills" },
  { id: "races", label: "Races" },
  { id: "contact", label: "Contact" },
];

export function tocHref(id: TocItemId) {
  return `#${id}`;
}
