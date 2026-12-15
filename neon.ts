import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  auth: true,
  functions: {
    uploaduseravatar: {
      name: "Upload profile photos as square avatars",
      source: "./functions/uploaduseravatar/index.ts",
      externalPackages: ["sharp"],
    },
  },
  buckets: {
    avatars: { access: "private" },
  },
  triggers: {
    "crop-avatars": { type: "storage_object_created", function: "uploaduseravatar", bucket: "avatars", prefix: "avatars/", functionPath: "/object" },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
