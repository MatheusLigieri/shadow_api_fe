import { describe, expect, it } from "vitest";
import type { Step } from "../../api";
import {
  emptyFormValues,
  sortSteps,
  stepToInput,
  toStepInput,
  validateForm,
  valuesFromStep,
  type StepFormValues,
} from "./stepFormModel";

function step(id: string, position: number, extra: Partial<Step> = {}): Step {
  return {
    id,
    suite_id: "suite-1",
    position,
    method: "GET",
    path: `/${id}`,
    headers_json: "{}",
    body_text: "",
    extractors_json: null,
    ...extra,
  };
}

const valid: StepFormValues = {
  position: "2",
  method: "POST",
  path: " /items ",
  headersJson: '{"X-A":"1"}',
  bodyText: '{"a":1}',
};

describe("sortSteps", () => {
  it("ordena por position de forma estável sem alterar a entrada", () => {
    const input = [step("c", 2), step("a", 0), step("b", 2), step("d", -1)];
    expect(sortSteps(input).map((item) => item.id)).toEqual([
      "d",
      "a",
      "c",
      "b",
    ]);
    expect(input.map((item) => item.id)).toEqual(["c", "a", "b", "d"]);
  });
});

describe("emptyFormValues", () => {
  it("começa em 0 sem steps", () => {
    expect(emptyFormValues([])).toEqual({
      position: "0",
      method: "GET",
      path: "",
      headersJson: "{}",
      bodyText: "",
    });
  });

  it("sugere a maior position + 1", () => {
    expect(emptyFormValues([step("a", 4), step("b", 1)]).position).toBe("5");
  });
});

describe("valuesFromStep", () => {
  it("tolera campos nulos vindos da API", () => {
    const raw = {
      ...step("a", 3),
      path: null,
      headers_json: null,
      body_text: null,
    } as unknown as Step;
    expect(valuesFromStep(raw)).toEqual({
      position: "3",
      method: "GET",
      path: "",
      headersJson: "",
      bodyText: "",
    });
  });
});

describe("validateForm", () => {
  it("aceita valores válidos, inclusive position negativa", () => {
    expect(validateForm(valid)).toEqual({});
    expect(validateForm({ ...valid, position: "-1" })).toEqual({});
  });

  it("rejeita position não inteira, path vazio e headers inválidos", () => {
    expect(
      validateForm({ ...valid, position: "1.5", path: "  ", headersJson: "{" }),
    ).toEqual({
      position: "Informe um número inteiro.",
      path: "Informe o caminho do endpoint.",
      headersJson: "Informe um JSON válido, ex.: {}.",
    });
    expect(validateForm({ ...valid, position: "" }).position).toBeDefined();
    expect(validateForm({ ...valid, headersJson: "" }).headersJson).toBeDefined();
  });
});

describe("toStepInput", () => {
  it("converte position, aplica trim no path e mantém headers como string", () => {
    expect(toStepInput(valid, null)).toEqual({
      position: 2,
      method: "POST",
      path: "/items",
      headers_json: '{"X-A":"1"}',
      body_text: '{"a":1}',
      extractors_json: null,
    });
  });

  it("reenvia extractors existentes intactos", () => {
    expect(toStepInput(valid, '{"id":"$.id"}').extractors_json).toBe(
      '{"id":"$.id"}',
    );
  });
});

describe("stepToInput", () => {
  it("gera PUT completo com nova position e extractors preservados", () => {
    const source = step("a", 1, {
      method: "PUT",
      headers_json: '{"A":"b"}',
      body_text: "x",
      extractors_json: '{"k":"v"}',
    });
    expect(stepToInput(source, 7)).toEqual({
      position: 7,
      method: "PUT",
      path: "/a",
      headers_json: '{"A":"b"}',
      body_text: "x",
      extractors_json: '{"k":"v"}',
    });
  });
});
