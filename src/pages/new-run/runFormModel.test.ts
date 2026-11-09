import { describe, expect, it } from "vitest";
import {
  EMPTY_VALUES,
  toDualInput,
  toSingleInput,
  validateRunForm,
} from "./runFormModel";

describe("validateRunForm", () => {
  it("exige base A e base B em DUAL", () => {
    expect(validateRunForm({ ...EMPTY_VALUES, baseA: "  " })).toEqual({
      baseA: "Informe a base A.",
      baseB: "Informe a base B.",
    });
  });

  it("ignora a base SINGLE em DUAL", () => {
    expect(
      validateRunForm({ ...EMPTY_VALUES, baseA: "a", baseB: "b" }),
    ).toEqual({});
  });

  it("exige só a base em SINGLE", () => {
    expect(validateRunForm({ ...EMPTY_VALUES, mode: "SINGLE" })).toEqual({
      base: "Informe a base.",
    });
    expect(
      validateRunForm({ ...EMPTY_VALUES, mode: "SINGLE", base: "x" }),
    ).toEqual({});
  });

  it("não valida formato de URL", () => {
    expect(
      validateRunForm({ ...EMPTY_VALUES, baseA: "abc", baseB: "def" }),
    ).toEqual({});
  });
});

describe("payloads", () => {
  it("monta o payload DUAL com trim", () => {
    expect(
      toDualInput("s1", { ...EMPTY_VALUES, baseA: " http://a ", baseB: "http://b " }),
    ).toEqual({ suite_id: "s1", base_a: "http://a", base_b: "http://b" });
  });

  it("monta o payload SINGLE com trim", () => {
    expect(
      toSingleInput("s1", { ...EMPTY_VALUES, mode: "SINGLE", base: " http://x " }),
    ).toEqual({ suite_id: "s1", base: "http://x" });
  });
});
