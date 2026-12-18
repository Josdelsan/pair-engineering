import { execFileSync } from "node:child_process"
import { appendFileSync, writeFileSync } from "node:fs"
import { analyzeCommits } from "@semantic-release/commit-analyzer"
import { generateNotes } from "@semantic-release/release-notes-generator"
import semver from "semver"

const git = (...args) => execFileSync("git", args, { encoding: "utf8" })
const previous = git("tag", "--merged", "HEAD", "--sort=-version:refname")
  .split("\n").find(tag => /^v\d+\.\d+\.\d+$/.test(tag) && semver.valid(tag))
const range = previous ? previous + "..HEAD" : "HEAD"
const fields = git("log", "-z", "--format=%H%x00%B", range).split("\0")
const commits = []
for (let i = 0; i + 1 < fields.length; i += 2) {
  commits.push({ hash: fields[i], message: fields[i + 1] })
}

const { GITHUB_REPOSITORY, GITHUB_OUTPUT, RUNNER_TEMP } = process.env
const context = {
  cwd: process.cwd(), commits, logger: console,
  options: { repositoryUrl: "https://github.com/" + GITHUB_REPOSITORY },
  lastRelease: { gitTag: previous },
}
const config = { preset: "conventionalcommits" }
const type = await analyzeCommits(config, context)
if (type) {
  // Before 1.0, incompatible changes advance the minor version.
  const bump = type === "major" && previous?.startsWith("v0.") ? "minor" : type
  const version = previous ? semver.inc(previous, bump) : "0.1.0"
  context.nextRelease = { version, gitTag: "v" + version }
  const notes = await generateNotes(config, context)
  writeFileSync(RUNNER_TEMP + "/notes.md", notes)
  appendFileSync(GITHUB_OUTPUT, "version=" + version + "\n")
}
