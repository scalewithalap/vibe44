import { spawn } from "node:child_process";

// Use direct executables instead of shell command chaining so this script works
// consistently in Windows PowerShell, cmd.exe, and POSIX shells.
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const nodeCommand = process.execPath;

// The wizard must run as a sequence: install package-local dependencies, build
// the package, then execute the compiled CLI with the user's current stdio.
function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: false,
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

// Keep the wrapper deliberately small. All wizard behavior belongs in
// packages/setup-wizard/src so root scripts cannot drift from the package CLI.
const tasks = [
  [npmCommand, ["--prefix", "packages/setup-wizard", "install"]],
  [npmCommand, ["--prefix", "packages/setup-wizard", "run", "build"]],
  [nodeCommand, ["packages/setup-wizard/dist/index.js"]],
];

for (const [command, args] of tasks) {
  await run(command, args);
}
