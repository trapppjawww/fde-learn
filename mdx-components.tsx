import type { MDXComponents } from "mdx/types";
import { Callout, Checklist, NoKeysHere } from "@/components/Callout";
import { CodeExercise } from "@/components/CodeExercise";
import { LabLink } from "@/components/LabLink";
import { LoopExplainer } from "@/components/LoopExplainer";
import { Quiz } from "@/components/Quiz";
import { RecallCards } from "@/components/RecallCards";
import { TaskListItem } from "@/components/TaskListItem";
import { ScrollPre } from "@/components/ScrollPre";
import { ScrollTable } from "@/components/ScrollTable";

const components: MDXComponents = {
  Callout, Checklist, NoKeysHere, CodeExercise, LabLink, Quiz, RecallCards,
  LoopExplainer, li: TaskListItem, table: ScrollTable, pre: ScrollPre,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
