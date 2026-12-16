// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SegmentedControl } from "./segmented-control";

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
] as const;

describe("SegmentedControl", () => {
  afterEach(() => cleanup());

  it("exposes a radio group with one checked option and one tab stop", () => {
    render(
      <SegmentedControl
        label="Range"
        options={[...options]}
        value="week"
        onChange={() => undefined}
      />,
    );
    const radios = screen.getAllByRole("radio");
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeInTheDocument();
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(radios[1].tabIndex).toBe(0);
  });

  it("selects on click", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl label="Range" options={[...options]} value="day" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Month" }));
    expect(onChange).toHaveBeenCalledWith("month");
  });

  it("moves and selects with the arrow keys, wrapping at the ends", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl label="Range" options={[...options]} value="day" onChange={onChange} />,
    );
    const first = screen.getByRole("radio", { name: "Day" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("week");
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("month");
  });

  it("jumps to the ends with Home and End", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl label="Range" options={[...options]} value="week" onChange={onChange} />,
    );
    const middle = screen.getByRole("radio", { name: "Week" });
    fireEvent.keyDown(middle, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith("month");
    fireEvent.keyDown(middle, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("day");
  });

  it("keeps a tab stop even when the value matches no option", () => {
    render(
      <SegmentedControl
        label="Range"
        options={[...options]}
        value={"year" as never}
        onChange={() => undefined}
      />,
    );
    const radios = screen.getAllByRole("radio");
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(radios[0].tabIndex).toBe(0);
  });
});
