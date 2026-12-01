import type { MDXComponents } from "mdx/types";
import { Callout, Checklist, NoKeysHere } from "@/components/Callout";
import { CodeExercise } from "@/components/CodeExercise";
import { LabLink } from "@/components/LabLink";

const components: MDXComponents = { Callout, Checklist, NoKeysHere, CodeExercise, LabLink };

export function useMDXComponents(): MDXComponents {
  return components;
}
