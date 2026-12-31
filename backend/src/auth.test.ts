import { jest } from "@jest/globals";

const verifyToken = jest.fn<(t: string, o: { secretKey: string }) => Promise<{ sub: string }>>();
jest.unstable_mockModule("@clerk/backend", () => ({ verifyToken }));

const { clerkVerifier } = await import("./auth.js");

test("returns the user id for a valid token", async () => {
  verifyToken.mockResolvedValue({ sub: "user_9" });
  expect(await clerkVerifier("sk")("tok")).toBe("user_9");
  expect(verifyToken).toHaveBeenCalledWith("tok", { secretKey: "sk" });
});

test("returns null when verification fails", async () => {
  verifyToken.mockRejectedValue(new Error("expired"));
  expect(await clerkVerifier("sk")("tok")).toBeNull();
});
