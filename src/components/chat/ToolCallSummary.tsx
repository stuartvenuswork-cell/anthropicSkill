import React from "react";
import { getVerbForTool, extractTargetPath } from "./ToolCallMessage";

function shortenTarget(path: string | null) {
  if (!path) return "";
  const parts = path.split(/\\|\//).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : path;
}

function pluralize(word: string, count: number) {
  return count === 1 ? word : `${word}s`;
}

export default function ToolCallSummary({ tools }: { tools: any[] }) {
  // Count verbs
  const counts: Record<string, number> = {};
  const samples: Record<string, string[]> = {};
  for (const t of tools) {
    const verb = getVerbForTool(t);
    counts[verb] = (counts[verb] || 0) + 1;
    const target = extractTargetPath(t) as string | null;
    if (target) {
      samples[verb] = samples[verb] || [];
      samples[verb].push(shortenTarget(target));
    }
  }

  const parts = Object.keys(counts).map((verb) => {
    const count = counts[verb];
    return `${verb} ${count} ${pluralize("file", count)}`;
  });

  const summary = parts.join(" · ");

  // Secondary text: show up to 3 sample filenames across verbs
  const sampleList: string[] = [];
  Object.values(samples).forEach((arr) => {
    sampleList.push(...arr.slice(0, 3));
  });

  return (
    <div className="inline-flex items-center gap-3 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      <span className="w-2 h-2 rounded-full bg-blue-500" />
      <div className="flex flex-col items-start text-left">
        <span className="text-neutral-700">{summary}</span>
        {sampleList.length > 0 && (
          <span className="text-neutral-500 text-xs">{sampleList.slice(0, 3).join(", ")}</span>
        )}
      </div>
    </div>
  );
}
