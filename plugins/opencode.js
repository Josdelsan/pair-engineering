import { Plugin } from "@opencode/plugin"
import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(".", import.meta.url))

export default Plugin.define({
  id: "pair-engineering",
  async setup(ctx) {
    const path = root + "instructions.md"
    const context = "Installed instructions: " + path + "\n" + readFileSync(path, "utf8")
    await ctx.session.hook("context", event => {
      event.system.push({ type: "text", text: context })
    })

    await ctx.skill.transform(editor => {
      for (const entry of readdirSync(root + "skills", { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const id = entry.name
        const path = root + "skills/" + id + "/SKILL.md"
        const match = readFileSync(path, "utf8").match(
          /^---\nname: .+\ndescription: (.+)\n---\n([\s\S]*)$/
        )
        if (!match) throw new Error("Unsupported skill frontmatter in " + path)
        editor.add({ id, name: id, description: match[1], content: match[2], path })
      }
    })

    await ctx.command.transform(editor => {
      for (const name of ["elicitation", "autonomous-execution", "implementation-plan", "new-session-prompt", "verify", "delivery"]) {
        editor.add({
          name,
          description: "Run the " + name + " skill.",
          execute: async ({ sessionID, prompt, delivery }) => {
            await ctx.session.prompt({
              ...prompt, sessionID, delivery,
              text: "Load the " + name + " skill and follow it for this request:\n\n" + prompt.text,
            })
          },
        })
      }
    })
  },
})
