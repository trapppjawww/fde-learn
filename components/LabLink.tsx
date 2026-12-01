import { labUrl } from "@/lib/site";

export function LabLink({ id, tag, children }: { id: string; tag?: string; children?: React.ReactNode }) {
  return (
    <a href={labUrl(id, tag)} target="_blank" rel="noreferrer">
      {children ?? `fde-labs/labs/${id}${tag ? ` @ ${tag}` : ""}`}
    </a>
  );
}
