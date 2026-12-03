import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ModelPicker } from "./model-picker";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("on a phone, tapping the backdrop of the Effort sheet closes it and returns to the model menu", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.startsWith("(max-width"),
    addEventListener() {},
    removeEventListener() {},
  }));
  const user = userEvent.setup();
  render(
    <ModelPicker
      models={[{ id: "m", label: "Model M", efforts: [{ id: "low", label: "Low" }, { id: "high", label: "High" }] }]}
      model="m"
      onModelChange={() => {}}
      effort="low"
      onEffortChange={() => {}}
    />,
  );
  await user.click(screen.getByRole("button", { name: /Model M/ }));
  await user.click(screen.getByRole("menuitem", { name: /Effort/ }));
  const list = screen.getByRole("menu", { name: /Effort/, hidden: true });
  const backdrop = list.closest("[class*=rounded-t-chat-lg]")!.parentElement!;
  await user.click(backdrop);
  expect(screen.queryByRole("menu", { name: /Effort/, hidden: true })).toBeNull();
  expect(screen.getByRole("menuitem", { name: /Effort/ })).toBeTruthy();
});
