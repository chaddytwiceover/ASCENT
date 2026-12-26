// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it } from "vitest";
import { Lab } from "./Lab";
it("blocks invalid setup and recovers", () => {
  render(<Lab />);
  const input = screen.getByLabelText("Vehicle mass");
  fireEvent.change(input, { target: { value: "0" } });
  expect(screen.getByRole("alert").textContent).toContain("mass");
  expect(screen.getByText("Start simulation").hasAttribute("disabled")).toBe(
    true,
  );
  fireEvent.change(input, { target: { value: "20000" } });
  expect(screen.getByText("Start simulation").hasAttribute("disabled")).toBe(
    false,
  );
});
