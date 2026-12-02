import type { MDXComponents } from "mdx/types";
import { Callout, Checklist, NoKeysHere } from "@/components/Callout";
import { CodeExercise } from "@/components/CodeExercise";
import { LabLink } from "@/components/LabLink";
import { Quiz } from "@/components/Quiz";
import { RecallCards } from "@/components/RecallCards";
import { TaskListItem } from "@/components/TaskListItem";
import { ScrollTable } from "@/components/ScrollTable";

const components: MDXComponents = { Callout, Checklist, NoKeysHere, CodeExercise, LabLink, Quiz, RecallCards, li: TaskListItem, table: ScrollTable };

export function useMDXComponents(): MDXComponents {
  return components;
}
