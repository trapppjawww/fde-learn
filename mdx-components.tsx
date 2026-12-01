import type { MDXComponents } from "mdx/types";
import { Callout, Checklist, NoKeysHere } from "@/components/Callout";
import { CodeExercise } from "@/components/CodeExercise";
import { LabLink } from "@/components/LabLink";
import { Quiz } from "@/components/Quiz";
import { RecallCards } from "@/components/RecallCards";

const components: MDXComponents = { Callout, Checklist, NoKeysHere, CodeExercise, LabLink, Quiz, RecallCards };

export function useMDXComponents(): MDXComponents {
  return components;
}
