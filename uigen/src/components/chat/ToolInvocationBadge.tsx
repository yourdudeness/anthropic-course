"use client";

import { Loader2 } from "lucide-react";

export function getToolLabel(toolName: string, args: Record<string, unknown>): string {
  const filename = typeof args.path === "string" ? args.path.split("/").pop() : "";

  if (toolName === "str_replace_editor") {
    if (args.command === "create") return `Creating ${filename}`;
    if (args.command === "str_replace" || args.command === "insert") return `Editing ${filename}`;
  }

  if (toolName === "file_manager") {
    if (args.command === "delete") return `Deleting ${filename}`;
    if (args.command === "rename") {
      const newFilename = typeof args.new_path === "string" ? args.new_path.split("/").pop() : args.new_path;
      return `Renaming ${filename} to ${newFilename}`;
    }
  }

  return toolName;
}

interface ToolInvocationBadgeProps {
  toolName: string;
  args: Record<string, unknown>;
  state: string;
  result?: unknown;
}

export function ToolInvocationBadge({ toolName, args, state, result }: ToolInvocationBadgeProps) {
  const label = getToolLabel(toolName, args);
  const isDone = state === "result" && result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-neutral-700">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-700">{label}</span>
        </>
      )}
    </div>
  );
}
