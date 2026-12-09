// Builds the package: the Rust crate to wasm32-unknown-unknown, the
// wasm-bindgen glue into wasm/, then the TypeScript into dist/.
// usage: node scripts/build.mjs [--debug]
//
// wasm-opt is not run: -O3 brought no measurable speed-up over LLVM's
// output and took minutes.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const debug = process.argv.includes("--debug");
const profile = debug ? "debug" : "release";

function run(command, args, env = {}) {
  console.log(`> ${command} ${args.join(" ")}`);
  execFileSync(command, args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
}

// Oniguruma (in oxlight) is C: clang compiles it against the minimal libc
// headers of libc/include, as wasm32-unknown-unknown has no libc.
run("cargo", ["build", "--locked", "--target", "wasm32-unknown-unknown", ...(debug ? [] : ["--release"])], {
  CFLAGS_wasm32_unknown_unknown: `-isystem ${root}libc/include`,
});
run("wasm-bindgen", [
  "--target",
  "web",
  ...(debug ? [] : ["--remove-name-section", "--remove-producers-section"]),
  "--out-dir",
  "wasm",
  `target/wasm32-unknown-unknown/${profile}/oxmark_js.wasm`,
]);
run("npm", ["run", "build:js"]);
