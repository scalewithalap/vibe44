import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const nodeCommand = process.execPath;
const npmExecPath = process.env.npm_execpath;

const BOOLEAN_NPM_FLAGS = new Map([
  ["npm_config_dry_run", "--dry-run"],
  ["npm_config_skip_install", "--skip-install"],
  ["npm_config_skip_db", "--skip-db"],
  ["npm_config_skip_validation", "--skip-validation"],
  ["npm_config_yes", "--yes"],
  ["npm_config_show_secrets", "--show-secrets"],
  ["npm_config_overwrite", "--overwrite"],
  ["npm_config_resume", "--resume"],
  ["npm_config_reset", "--reset"],
  ["npm_config_debug", "--debug"],
]);

const VALUE_NPM_FLAGS = new Map([
  ["npm_config_preset", "--preset"],
  ["npm_config_from_env", "--from-env"],
]);

const BRIDGED_NPM_CONFIG_KEYS = [
  ...BOOLEAN_NPM_FLAGS.keys(),
  ...VALUE_NPM_FLAGS.keys(),
];

function isEnabledConfigValue(value) {
  return value === "true" || value === "1" || value === "";
}

function isValueConfigValue(value) {
  return value !== undefined && value !== "" && value !== "true" && value !== "false";
}

function hasArg(args, flag) {
  return args.includes(flag) || args.some((arg) => arg.startsWith(`${flag}=`));
}

export function collectForwardedArgs(argv = process.argv.slice(2), env = process.env) {
  const args = [...argv];

  for (const [envKey, flag] of BOOLEAN_NPM_FLAGS) {
    if (isEnabledConfigValue(env[envKey]) && !hasArg(args, flag)) {
      args.push(flag);
    }
  }

  for (const [envKey, flag] of VALUE_NPM_FLAGS) {
    const value = env[envKey];
    if (isValueConfigValue(value) && !hasArg(args, flag)) {
      args.push(flag, value);
    }
  }

  return args;
}

export function getChildEnv(env = process.env) {
  const childEnv = { ...env };
  for (const key of BRIDGED_NPM_CONFIG_KEYS) {
    delete childEnv[key];
  }
  return childEnv;
}

// The wizard must run as a sequence: install package-local dependencies, build
// the package, then execute the compiled CLI with the user's current stdio.
function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env,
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

async function main() {
  if (!npmExecPath) {
    throw new Error(
      "Missing npm_execpath. Run the setup wizard through `npm run setup-wizard`.",
    );
  }

  const forwardedArgs = collectForwardedArgs();
  const childEnv = getChildEnv();

  // Keep the wrapper deliberately small. All wizard behavior belongs in
  // packages/setup-wizard/src so root scripts cannot drift from the package CLI.
  const tasks = [
    [nodeCommand, [npmExecPath, "--prefix", "packages/setup-wizard", "install"]],
    [nodeCommand, [npmExecPath, "--prefix", "packages/setup-wizard", "run", "build"]],
    [nodeCommand, ["packages/setup-wizard/dist/index.js", ...forwardedArgs]],
  ];

  for (const [command, args] of tasks) {
    await run(command, args, childEnv);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
