import { describe, expect, it } from "vitest";
import { FallbackProvider } from "../integrations/ai/fallbackProvider";

const provider = new FallbackProvider();

describe("deterministic AI fallback", () => {
  it("classifies a medical emergency as critical", async () => {
    const result = await provider.analyze({
      type: "TEXT",
      title: "Accident with injured person",
      content: "There was a collision and one person is unconscious.",
    });
    expect(result.incidentType).toBe("MEDICAL_EMERGENCY");
    expect(result.severity).toBe("CRITICAL");
    expect(result.provenance).toBe("AI_INFERRED");
    expect(result.recommendations[0].requiresHumanApproval).toBe(true);
  });

  it("classifies floods and recommends civil protection", async () => {
    const result = await provider.analyze({
      type: "TEXT",
      title: "Flood warning",
      content: "The river is rising and streets are under water.",
    });
    expect(result.incidentType).toBe("FLOOD");
    expect(result.recommendations[0].targetOrganizationType).toBe("Civil Protection");
  });

  it("extracts coordinates from free text", async () => {
    const result = await provider.analyze({
      type: "TEXT",
      content: "Fire reported near 38.7223, -9.1393 in the city centre.",
    });
    expect(result.incidentType).toBe("FIRE");
    expect(result.location).toMatchObject({ lat: 38.7223, lng: -9.1393 });
    expect(result.entities[0].type).toBe("location");
  });

  it("flags missing location information", async () => {
    const result = await provider.analyze({ type: "TEXT", content: "A family needs food support." });
    expect(result.incidentType).toBe("SOCIAL_ASSISTANCE");
    expect(result.missingInformation).toContain("Localização precisa não confirmada");
  });
});
