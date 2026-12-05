import { describe, expect, it } from "vitest";
import { avatarExtension, isAllowedUpload, uploadExtension } from "../shared/uploads";

describe("upload policy", () => {
  it("maps safe MIME types to generated extensions", () => {
    expect(uploadExtension("image/png")).toBe(".png");
    expect(uploadExtension("application/pdf")).toBe(".pdf");
    expect(uploadExtension("audio/mpeg")).toBe(".mp3");
  });

  it("rejects executable and scriptable content", () => {
    expect(isAllowedUpload("application/x-msdownload")).toBe(false);
    expect(isAllowedUpload("text/html")).toBe(false);
    expect(isAllowedUpload("image/svg+xml")).toBe(false);
  });

  it("restricts avatars to images", () => {
    expect(avatarExtension("image/jpeg")).toBe(".jpg");
    expect(avatarExtension("application/pdf")).toBe(".jpg");
  });
});
