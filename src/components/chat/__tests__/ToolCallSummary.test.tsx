import React from "react";
import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ToolCallSummary from "../ToolCallSummary";

const makeTool = (name: string, path?: string) => ({
  toolName: name,
  args: path ? { path } : { file_text: "hello" },
  result: path ? { path } : undefined,
  state: "result",
});

test("ToolCallSummary shows aggregated counts and sample filenames", () => {
  const tools = [
    makeTool("str_replace_editor", "src/components/Button.tsx"),
    makeTool("str_replace_editor", "src/components/Card.tsx"),
    makeTool("file_manager", "src/utils/helpers.ts"),
  ];

  render(<ToolCallSummary tools={tools} />);

  // Summary should include counts for Modifying and Creating/other verbs
  expect(screen.getByText(/Modifying 2 files/)).toBeDefined();
  expect(screen.getByText(/File Manager 1 file/)).toBeDefined();

  // Sample filenames should appear
  expect(screen.getByText(/Button.tsx/)).toBeDefined();
  expect(screen.getByText(/Card.tsx/)).toBeDefined();
});
