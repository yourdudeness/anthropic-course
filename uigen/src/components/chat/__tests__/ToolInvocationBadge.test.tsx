import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge, getToolLabel } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

// getToolLabel unit tests

test("getToolLabel returns 'Creating {file}' for str_replace_editor create", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating App.jsx");
});

test("getToolLabel returns 'Editing {file}' for str_replace_editor str_replace", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Button.tsx" })).toBe("Editing Button.tsx");
});

test("getToolLabel returns 'Editing {file}' for str_replace_editor insert", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/components/Card.tsx" })).toBe("Editing Card.tsx");
});

test("getToolLabel returns 'Deleting {file}' for file_manager delete", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/utils/helpers.ts" })).toBe("Deleting helpers.ts");
});

test("getToolLabel returns 'Renaming {file} to {newFile}' for file_manager rename", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/Button.jsx", new_path: "/Button.tsx" })).toBe("Renaming Button.jsx to Button.tsx");
});

test("getToolLabel falls back to toolName for unknown tools", () => {
  expect(getToolLabel("some_unknown_tool", { command: "do_something" })).toBe("some_unknown_tool");
});

test("getToolLabel falls back to toolName for unrecognised str_replace_editor command", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("str_replace_editor");
});

// ToolInvocationBadge component tests

test("ToolInvocationBadge shows green dot and label when done", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="result"
      result="Success"
    />
  );

  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("ToolInvocationBadge shows spinner when pending", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/components/Card.tsx" }}
      state="call"
    />
  );

  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolInvocationBadge shows spinner when result is absent", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="file_manager"
      args={{ command: "delete", path: "/old-file.ts" }}
      state="result"
    />
  );

  expect(screen.getByText("Deleting old-file.ts")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("ToolInvocationBadge renders rename label correctly", () => {
  render(
    <ToolInvocationBadge
      toolName="file_manager"
      args={{ command: "rename", path: "/Button.jsx", new_path: "/Button.tsx" }}
      state="result"
      result={{ success: true }}
    />
  );

  expect(screen.getByText("Renaming Button.jsx to Button.tsx")).toBeDefined();
});

test("ToolInvocationBadge falls back to tool name for unknown tools", () => {
  render(
    <ToolInvocationBadge
      toolName="unknown_tool"
      args={{}}
      state="result"
      result="done"
    />
  );

  expect(screen.getByText("unknown_tool")).toBeDefined();
});
