import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ToolCallMessage, { getVerbForTool, extractTargetPath } from "@/components/chat/ToolCallMessage";

describe("getVerbForTool", () => {
  it("maps create to Creating", () => {
    expect(getVerbForTool({ toolName: "str_replace_editor" })).toBe("Modifying");
    expect(getVerbForTool({ toolName: "str_replace" })).toBe("Modifying");
    expect(getVerbForTool({ toolName: "create_file" })).toBe("Creating");
    expect(getVerbForTool({ toolName: "file_manager", args: { command: "rename" } })).toBe("Renaming");
    expect(getVerbForTool({ toolName: "file_manager", args: { command: "delete" } })).toBe("Deleting");
  });
});

describe("extractTargetPath", () => {
  it("prefers result.path", () => {
    const tool = { result: { path: "/components/Card.jsx" } };
    expect(extractTargetPath(tool)).toBe("/components/Card.jsx");
  });

  it("falls back to args.path and new_path and recognizes file_text", () => {
    expect(extractTargetPath({ args: { path: "/App.jsx" } })).toBe("/App.jsx");
    expect(extractTargetPath({ args: { new_path: "/old.jsx" } })).toBe("/old.jsx");
    expect(extractTargetPath({ args: { file_text: "function x() {}" } })).toBe("new file");
  });
});

describe("ToolCallMessage render", () => {
  it("renders Creating with filename", () => {
    render(<ToolCallMessage tool={{ toolName: "create_file", result: { path: "/components/Button.jsx" } }} />);
    expect(screen.getByText(/Creating/)).toBeTruthy();
    // Assert the full path is shown (unique)
    expect(screen.getByText('/components/Button.jsx')).toBeTruthy();
  });

  it("renders Modifying and shows new file fallback", () => {
    render(<ToolCallMessage tool={{ toolName: "str_replace_editor", args: { file_text: "const x = 1" } }} />);
    expect(screen.getByText(/Modifying/)).toBeTruthy();
    expect(screen.getByText(/new file/)).toBeTruthy();
  });
});
