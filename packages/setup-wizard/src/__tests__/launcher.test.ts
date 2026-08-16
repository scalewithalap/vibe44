import { describe, expect, it } from "vitest";
import { collectForwardedArgs, getChildEnv } from "../../launcher.mjs";

// Locks root npm-script flag bridging for users who omit npm's `--` separator.
describe("launcher npm flag bridge", () => {
  it("maps npm-consumed boolean flags back to CLI arguments", () => {
    expect(
      collectForwardedArgs([], {
        npm_config_dry_run: "true",
        npm_config_skip_db: "true",
        npm_config_yes: "true",
      } as Record<string, string>),
    ).toEqual(["--dry-run", "--skip-db", "--yes"]);
  });

  it("maps npm-consumed value flags back to CLI arguments", () => {
    expect(
      collectForwardedArgs([], {
        npm_config_from_env: ".env.production",
      } as Record<string, string>),
    ).toEqual(["--from-env", ".env.production"]);
  });

  it("does not duplicate explicitly forwarded CLI arguments", () => {
    expect(
      collectForwardedArgs(["--dry-run", "--from-env", ".env"], {
        npm_config_dry_run: "true",
        npm_config_from_env: ".env",
      } as Record<string, string>),
    ).toEqual(["--dry-run", "--from-env", ".env"]);
  });

  it("removes bridged npm config keys from child npm tasks", () => {
    expect(
      getChildEnv({
        npm_config_dry_run: "true",
        npm_config_skip_db: "true",
        PATH: "bin",
      } as Record<string, string>),
    ).toEqual({ PATH: "bin" });
  });
});
