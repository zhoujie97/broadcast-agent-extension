import { execFileSync } from "node:child_process";
for (const file of ["workflow-utils.js", "creation-workflow.js", "ai-jobs.js", "publish-store.js", "publish-background.js", "publish-bridge.js", "media-history-store.js", "media-library.js", "prompts.js", "video-watermark.js"]) {
  execFileSync(process.execPath, ["--check", `extension/${file}`], { stdio: "inherit" });
}
