import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Run TypeScript through Node instead of relying on platform shell shims. This
// keeps `npm run type-check` stable on Windows PowerShell and in CI shells.
function resolveBin(path) {
  if (!existsSync(path)) {
    throw new Error(`Missing local TypeScript binary: ${path}`);
  }
  return path;
}

// Child processes inherit stdio so failures preserve the native TypeScript
// output and exit code while avoiding shell-specific command chaining.
function run(command, args, cwd = process.cwd()) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: false,
      cwd,
    });

    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

// The setup wizard is a separate TypeScript package with its own dependency
// graph. Keep it in the root type-check gate so package drift blocks launch.
const tasks = [
  [
    "type-check:app",
    process.execPath,
    [resolveBin(join(process.cwd(), "node_modules", "typescript", "bin", "tsc")), "--noEmit"],
    process.cwd(),
  ],
  [
    "type-check:setup-wizard",
    process.execPath,
    [
      resolveBin(
        join(
          process.cwd(),
          "packages",
          "setup-wizard",
          "node_modules",
          "typescript",
          "bin",
          "tsc",
        ),
      ),
      "--noEmit",
    ],
    join(process.cwd(), "packages", "setup-wizard"),
  ],
];

for (const [label, command, args, cwd] of tasks) {
  console.log(`\n> ${label}`);
  await run(command, args, cwd);
}
