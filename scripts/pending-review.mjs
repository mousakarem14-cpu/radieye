#!/usr/bin/env node
/**
 * Preflight for the weekly job: is a review still waiting?
 *
 * The weekly job must never overwrite a branch a person is reviewing. This runs
 * before anything else, and if any pull request is open on a weekly-feed branch
 * the job stops: no fetch, no commit, no push. The next Monday, after the owner
 * has merged or closed it, the job runs normally again.
 *
 * It fails closed: if the API cannot be reached or answers with something
 * unexpected, the job stops instead of guessing that no review is pending.
 *
 * Outputs (to GITHUB_OUTPUT): pending=true|false, pr=<number>
 */

import { appendFileSync } from "node:fs";

const API = (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, "");
const REPO = process.env.GITHUB_REPOSITORY || "";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const PREFIX = process.env.FEED_BRANCH_PREFIX || "automation/weekly-feed";

function setOutput(key, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

function stop(message) {
  console.error("\nSTOPPED: " + message);
  console.error("The weekly job did not run, so no branch and no pull request was touched.");
  process.exit(1);
}

if (!REPO) stop("GITHUB_REPOSITORY is not set, so there is no way to check for a pending review.");

const url = `${API}/repos/${REPO}/pulls?state=open&per_page=100`;
let response;
try {
  response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {})
    },
    signal: AbortSignal.timeout(20000)
  });
} catch (err) {
  stop(`could not reach the GitHub API (${err.message}).`);
}
if (!response.ok) stop(`the GitHub API returned ${response.status} ${response.statusText}.`);

let pulls;
try {
  pulls = await response.json();
} catch {
  stop("the GitHub API returned a body that is not JSON.");
}
if (!Array.isArray(pulls)) stop("the GitHub API did not return a list of pull requests.");

const pending = pulls.filter((pr) => pr && pr.head && typeof pr.head.ref === "string" && pr.head.ref.startsWith(PREFIX));

if (pending.length) {
  console.log("A weekly-feed review is still open. This run will not touch any branch.");
  for (const pr of pending) {
    console.log(`  #${pr.number}  ${pr.head.ref}  ${pr.title || ""}  (updated ${pr.updated_at || "?"})`);
  }
  console.log("Merge it, or close it, and next Monday's run collects the next week.");
  setOutput("pending", "true");
  setOutput("pr", String(pending[0].number));
  process.exit(0);
}

console.log(`No open pull request on a "${PREFIX}*" branch. Proceeding.`);
setOutput("pending", "false");
