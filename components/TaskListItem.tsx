import { Children, cloneElement, isValidElement, type ReactNode } from "react";

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children);
  return "";
}

export function TaskListItem({ children, ...props }: { children?: ReactNode } & Record<string, unknown>) {
  const label = textOf(children).replace(/\s+/g, " ").trim();
  const mapped = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const childProps = child.props as { type?: string; "aria-label"?: string };
    if (child.type === "input" && childProps.type === "checkbox" && !childProps["aria-label"]) {
      return cloneElement(child, { "aria-label": label || "Task" } as never);
    }
    return child;
  });
  return <li {...props}>{mapped}</li>;
}
