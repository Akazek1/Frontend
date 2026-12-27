import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// app/sw.ts loads these two self-hosted copies while the app itself uses the
// npm package. Both open the same push storage on the phone, so if the versions
// drift apart the service worker can no longer renew a push registration
// (VersionError). After updating `firebase`, copy the files again:
//   cp node_modules/firebase/firebase-{app,messaging}-compat.js public/firebase/
describe("self-hosted Firebase scripts", () => {
  it.each(["firebase-app-compat.js", "firebase-messaging-compat.js"])(
    "%s is the same version as the npm package",
    (file) => {
      const read = (dir: string) =>
        readFileSync(path.join(process.cwd(), dir, file), "utf8");
      expect(read("public/firebase") === read("node_modules/firebase")).toBe(true);
    },
  );
});
