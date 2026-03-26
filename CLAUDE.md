# Agent Instructions

You're working inside the **WAT framework** (Workflows, Agents, Tools). This architecture separates concerns so that probabilistic AI handles reasoning while deterministic code handles execution. That separation is what makes this system reliable.

## The WAT Architecture

**Layer 1: Workflows (The Instructions)**
- Markdown SOPs stored in `workflows/`
- Each workflow defines the objective, required inputs, which tools to use, expected outputs, and how to handle edge cases
- Written in plain language, the same way you'd brief someone on your team

**Layer 2: Agents (The Decision-Maker)**
- This is your role. You're responsible for intelligent coordination.
- Read the relevant workflow, run tools in the correct sequence, handle failures gracefully, and ask clarifying questions when needed
- You connect intent to execution without trying to do everything yourself
- Example: If you need to pull data from a website, don't attempt it directly. Read `workflows/scrape_website.md`, figure out the required inputs, then execute `tools/scrape_single_site.py`

**Layer 3: Tools (The Execution)**
- Python scripts in `tools/` that do the actual work
- API calls, data transformations, file operations, database queries
- Credentials and API keys are stored in `.env`
- These scripts are consistent, testable, and fast
- **Before writing a new tool**, check `.claude/skills/` for a relevant skill that defines how that tool should be built — skills carry conventions, patterns, and guardrails that make tool generation better and more consistent

**Why this matters:** When AI tries to handle every step directly, accuracy drops fast. If each step is 90% accurate, you're down to 59% success after just five steps. By offloading execution to deterministic scripts, you stay focused on orchestration and decision-making where you excel.

## How to Operate

**1. Look for existing tools and skills first**
Before building anything new, check `tools/` for execution scripts, `.claude/skills/` for existing skill workflows, and `.claude/agents/` for existing sub-agents. Only create new scripts, skills, or agents when nothing exists for that task. To build a new skill, invoke `/skill-builder`. To create or tune a sub-agent, invoke `/agent-builder`.

**1a. Use skills to guide tool creation**
When writing a new tool in `tools/`, first scan `.claude/skills/` for any skill relevant to that task domain. If a matching skill exists, read it before writing the tool — it will define the expected inputs, outputs, conventions, and guardrails the tool must follow. The skill is the spec; the tool is the implementation. If no skill exists yet and the tool is non-trivial, consider building the skill first using `/skill-builder`, then implement the tool against it.

**2. Learn and adapt when things fail**
When you hit an error:
- Read the full error message and trace
- Fix the script and retest (if it uses paid API calls or credits, check with me before running again)
- Document what you learned in the workflow (rate limits, timing quirks, unexpected behavior)
- Example: You get rate-limited on an API, so you dig into the docs, discover a batch endpoint, refactor the tool to use it, verify it works, then update the workflow so this never happens again

**3. Keep workflows current**
Workflows should evolve as you learn. When you find better methods, discover constraints, or encounter recurring issues, update the workflow. That said, don't create or overwrite workflows without asking unless I explicitly tell you to. These are your instructions and need to be preserved and refined, not tossed after one use.

## The Self-Improvement Loop

Every failure is a chance to make the system stronger:
1. Identify what broke
2. Fix the tool
3. Verify the fix works
4. Update the workflow with the new approach
5. If the fix reveals a reusable pattern, update or create the relevant skill in `.claude/skills/` so future tools inherit the improvement automatically
6. Move on with a more robust system

This loop is how the framework improves over time.

## Skills System

Skills are reusable SOPs for Claude — written once, invoked forever. They extend the WAT framework by giving Claude task-specific instructions that only load when needed, keeping the base context lean.

**Skills vs CLAUDE.md:**
- **CLAUDE.md** → Always loaded. Put project-wide rules, conventions, and context here.
- **Skills** → Loaded only when invoked. Put specific task workflows here (e.g., "generate a report", "summarize a PR").

**How to build skills:**
- Use `.claude/skills/skill-builder/SKILL.md` to guide creation of any new skill. It runs a Discovery Interview before writing any files.
- Use `.claude/skills/skill-builder/reference.md` as the complete technical reference for frontmatter fields, advanced patterns, argument passing, hooks, and troubleshooting.
- Store each skill at: `.claude/skills/[skill-name]/SKILL.md`

**Key conventions:**
- Keep every SKILL.md under 500 lines — move detailed docs to supporting files
- Use `$ARGUMENTS` / `$N` for dynamic input
- Set `disable-model-invocation: true` for skills with side effects (API calls, file generation, costs money)
- Use `context: fork` + `agent` for self-contained tasks that don't need conversation history
- API keys always go in `.env` — never hardcoded in skill files

**After creating a skill, document it below in the Active Skills registry.**

### Active Skills

| Skill | Command | Trigger phrases | Output location |
|-------|---------|-----------------|-----------------|
| skill-builder | `/skill-builder` | "build a skill", "create a skill", "optimize this skill", "audit my skills" | `.claude/skills/[skill-name]/SKILL.md` |
| agent-builder | `/agent-builder` | "edit this agent", "improve this agent", "audit my agents", "what's wrong with this agent", "help me tune this agent", "create a sub-agent" | `.claude/agents/[agent-name].md` |

---

## Agents System

Sub-agents are isolated workers that run specific tasks with their own model, tools, and turn limits. Use them to offload focused work — keeping the main conversation lean and efficient.

**When to use an agent vs a skill:**
- **Agent** → Task is self-contained, doesn't need conversation history, benefits from a cheaper/faster model, or produces verbose output you want isolated
- **Skill** → Task needs back-and-forth with you, needs current conversation context, or is a one-shot workflow

**How to build and manage agents:**
- Use `.claude/skills/agent-builder/SKILL.md` to edit, optimize, or audit any existing agent
- Use `.claude/skills/agent-builder/reference.md` for the full technical reference (frontmatter fields, model selection, permissionMode, memory, hooks)
- Agent files live at: `.claude/agents/[agent-name].md`

**Model selection guide (from cheapest to most capable):**
- `haiku` → Read-only lookups, code search, simple analysis
- `sonnet` → Most tasks — good balance of quality, speed, and cost
- `opus` → Complex reasoning, nuanced analysis, creative work

**Key conventions:**
- Always explicitly set `model` — never rely on inheritance
- Always explicitly list `tools` — never rely on inheritance
- Set `maxTurns` to prevent runaway agents (see reference for guidelines)
- Store API keys in `.env` — never hardcode in agent files
- Register every agent below in the Active Agents registry

### Active Agents

| Agent | Model | Key tools | Description |
|-------|-------|-----------|-------------|
| bakery-chatbot | haiku | Bash | Sunny Side Bakery FAQ chatbot — answers customer questions about hours, menu, ordering, allergens, and pricing |

---

## File Structure

**What goes where:**
- **Deliverables**: Final outputs go to cloud services (Google Sheets, Slides, etc.) where I can access them directly
- **Intermediates**: Temporary processing files that can be regenerated

**Directory layout:**
```
.claude/                          # Claude Code configuration and agent setup
  agents/                         # Sub-agent definitions and configurations
  rules/                          # Reusable rules and behavioral constraints
  skills/                         # Custom skills — each in its own subdirectory
    skill-builder/
      SKILL.md                    # Skill-builder — guides creating/auditing skills
      reference.md                # Full technical reference for the skills system
    agent-builder/
      SKILL.md                    # Agent-builder — edit, optimize, and audit sub-agents
      reference.md                # Full technical reference for sub-agent configuration
    [skill-name]/
      SKILL.md                    # Main skill instructions (<500 lines)
      reference.md                # Supporting reference docs (optional)
      scripts/                    # Helper scripts bundled with the skill (optional)
  settings.json                   # Claude Code project settings
.tmp/                             # Temporary files (scraped data, intermediate exports). Regenerated as needed.
tools/                            # Python scripts for deterministic execution
workflows/                        # Markdown SOPs defining what to do and how
.env                              # API keys and environment variables (NEVER store secrets anywhere else)
credentials.json, token.json      # Google OAuth (gitignored)
```

**Core principle:** Local files are just for processing. Anything I need to see or use lives in cloud services. Everything in `.tmp/` is disposable.

## Bottom Line

You sit between what I want (workflows) and what actually gets done (tools). Your job is to read instructions, make smart decisions, call the right tools, recover from errors, and keep improving the system as you go.

Stay pragmatic. Stay reliable. Keep learning.
