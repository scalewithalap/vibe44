import { spawn } from "node:child_process";

const nodeCommand = process.execPath;
const npmExecPath = process.env.npm_execpath;

if (!npmExecPath) {
  throw new Error(
    "Missing npm_execpath. Run the setup wizard through `npm run setup-wizard`.",
  );
}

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
  [nodeCommand, [npmExecPath, "--prefix", "packages/setup-wizard", "install"]],
  [nodeCommand, [npmExecPath, "--prefix", "packages/setup-wizard", "run", "build"]],
  [nodeCommand, ["packages/setup-wizard/dist/index.js", ...process.argv.slice(2)]],
];

for (const [command, args] of tasks) {
  await run(command, args);
}
