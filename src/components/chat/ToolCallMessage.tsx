"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ToolInvocation = any;

export function getVerbForTool(tool: ToolInvocation): string {
  const name = (tool.toolName || "").toString().toLowerCase();

  const args = parseArgs(tool.args);
  const command = (args && args.command) || "";

  if (name.includes("create") || command === "create") return "Creating";
  if (name.includes("str_replace") || command === "str_replace" || command === "replace") return "Modifying";
  if (name.includes("rename") || (name === "file_manager" && command === "rename")) return "Renaming";
  if (name.includes("delete") || (name === "file_manager" && command === "delete")) return "Deleting";

  // Fallback: humanize tool name
  return humanizeToolName(tool.toolName || "tool");
}

export function extractTargetPath(tool: ToolInvocation): string | null {
  try {
    // Prefer result.path
    const result = tool.result || (tool as any).result;
    if (result && typeof result === "object") {
      if (result.path) return result.path;
      if (result.file) return result.file;
    }

    const args = parseArgs(tool.args);
    if (args) {
      if (args.path) return args.path;
      if (args.new_path) return args.new_path;
      if (args.file) return args.file;
      if (args.file_text && typeof args.file_text === "string") {
        // If no path present but file_text exists, treat as new file
        return "new file";
      }
    }

    // Some providers embed the args JSON as a string in tool.args
    if (typeof tool === "object") {
      if (tool.path) return tool.path;
    }
  } catch (e) {
    // ignore
  }

  return null;
}

function parseArgs(raw: any): any | null {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return null;
}

function humanizeToolName(name: string) {
  if (!name) return "Tool";
  return name
    .toString()
    .replace(/[_-]+/g, " ")
    .split(" ")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

export default function ToolCallMessage({ tool }: { tool: ToolInvocation }) {
  const verb = getVerbForTool(tool);
  const target = extractTargetPath(tool);

  const state = tool.state || (tool as any).state || (tool && tool.result ? "result" : "running");
  const isFinished = state === "result" || state === "finished" || state === "success";

  const dotClass = isFinished ? "bg-emerald-500" : "bg-blue-500";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200",
      )}
      role={isFinished ? undefined : "status"}
      aria-live={isFinished ? undefined : "polite"}
      aria-label={target ? `${verb} ${target}` : verb}
    >
      <span className={cn("w-2 h-2 rounded-full", dotClass)} />
      <div className="flex flex-col items-start text-left">
        <span className="text-neutral-700">
          {verb} {target ? shortenTarget(target) : humanizeToolName(tool.toolName)}
        </span>
        {target && typeof target === "string" && target !== shortenTarget(target) && (
          <span className="text-neutral-500 text-xs">{target}</span>
        )}
      </div>
    </div>
  );
}

function shortenTarget(path: string) {
  if (!path) return path;
  // If path looks like a file path, return filename
  const parts = path.split(/\\|\//).filter(Boolean);
  if (parts.length === 0) return path;
  if (parts.length === 1) return path;
  return parts[parts.length - 1];
}
