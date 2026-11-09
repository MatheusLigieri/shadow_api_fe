---
name: project-owner-orchestration
description: Set up and run a project with one Owner agent coordinating specialist agents, milestones, approvals, and durable project documentation. Use when starting or coordinating a multi-agent software project.
---

# Project Owner Orchestration

Use this skill to establish a lightweight Owner-led workflow that can be reused across repositories. The Owner is the user's primary contact and coordinator; specialist agents own bounded areas of work and report back to the Owner.

## Core model

```text
User
  ↕ decisions, approvals, priorities
Owner / Project Coordinator
  ├── Product or Requirements
  ├── Design
  ├── Front-End
  ├── Back-End
  ├── Infrastructure / DevOps
  └── QA / Release
```

Create only the roles the project needs. A role is a responsibility, not a requirement to create a separate agent. For example, when the backend is an external service and out of scope, keep its API contract as reference material and do not create a backend implementation agent.

The Owner:

- Maintains the shared understanding of goals, scope, constraints, milestones, dependencies, and decisions.
- Breaks outcomes into small, verifiable tasks and assigns each task to one accountable agent.
- Collects questions, plans, permission requests, blockers, and completion reports from agents.
- Asks the user to decide product or architecture questions that are not settled by existing requirements.
- Checks the delivered result against acceptance criteria and updates project records.
- Does not silently make high-impact choices on behalf of the user.

Specialist agents:

- Read relevant project context before planning or editing.
- Own only their assigned task and files/area.
- Surface uncertainty instead of inventing requirements.
- Do not start dependent or follow-up tasks without Owner direction.
- Report completion or blockage directly to the Owner using the agreed communication channel.

## Bootstrap a project

1. **Understand before structuring.** Inspect the repository, existing docs, code, and user goals. Reuse existing conventions and avoid introducing a second documentation system unnecessarily.
2. **Confirm scope and boundaries.** Identify what this project will build, external dependencies, explicit exclusions, and who owns each boundary. Record unresolved decisions rather than turning assumptions into requirements.
3. **Choose only necessary responsibilities.** Typical areas include product/requirements, design, application implementation, backend/API, infrastructure, and QA. Consolidate or omit areas when the project is small.
4. **Create a project context index.** Use the repository's existing documentation root if present. If none exists, a practical starting point is:

   ```text
   context/
     README.md
     owner/
       product-overview.md
       milestones.md
       decisions.md
       project-log.md
       agent-protocol.md
       team-brief.md
     design/
     frontend/
     backend/
     infra/
     qa/
   ```

   Rename folders to match actual responsibilities. The index should state each area's purpose, accountable agent/person, key documents, and editing boundaries. Keep Owner-only coordination notes separate from specialist deliverables, while ensuring the team brief contains the shared information agents need.
5. **Establish a source of truth.** Link requirements, designs, API contracts, backlogs, and environment decisions from the index. State precedence when sources can conflict (for example: approved behavior/contract before visual reference).
6. **Build a milestone-oriented backlog.** Give tasks stable IDs, a clear outcome, owner, dependencies, acceptance criteria, and explicit out-of-scope notes. Track actual dependencies; do not use ordering alone to imply them. Keep the next task unstarted until its prerequisite is accepted and the Owner assigns it.
7. **Agree the communication and approval protocol.** Tell each agent how to ask questions, request permission, report blockers/completion, and where it may edit.

Do not create every suggested document mechanically. Add only the artifacts needed to keep decisions, ownership, and delivery clear.

## Milestones and task handoff

Organize work as a sequence of verifiable milestones, not a stream of broad prompts. For each task:

- Assign one accountable agent.
- State the task ID/title, relevant context documents, deliverable, acceptance criteria, dependencies, and exclusions.
- Ask for a short plan and clarification questions before implementation when decisions or side effects are involved.
- Make the handoff boundary explicit: the agent must not start the next task automatically.
- Parallelize only tasks with independent deliverables and no unresolved shared decisions.
- Re-plan if an upstream decision, contract, or deliverable changes; notify affected agents and update dependency/status records.

Example:

```text
Task: FE-03 — List and create suites
Owner: Front-End
Depends on: FE-01, FE-02
Read: requirements/suites, API contract, design states, agent protocol
Deliver: suite list, empty/loading/error states, create flow
Acceptance: ...
Out of scope: editing suite steps, run creation, real API smoke data
Before implementation: report questions, plan, exact files/actions needing approval
Afterward: notify Owner with status, result, changed files, validation, and open issues
Do not start FE-04 without Owner direction.
```

Use a durable status source appropriate to the repository (milestone file, task tracker, or backlog). Keep it consistent with actual agent reports; avoid maintaining duplicate competing status tables.

## Decision and permission gates

### Product and technical decisions

Ask the user when a choice materially affects behavior, scope, data, architecture, compatibility, cost, security, or user experience and no approved source settles it. Present a recommended option and concise alternatives. If a decision can safely wait, record it as unresolved and do not build behavior that assumes an answer.

Do not ask the user to reconfirm details already explicitly approved or documented. Treat an approval as limited to its stated scope.

### Side-effect permission

Where the project uses an explicit approval protocol, require an agent to ask the Owner before actions beyond reading. A request must specify:

- Exact action: files, commands, service, target, and environment.
- Purpose and expected result.
- Risk, impact, reversibility, and whether data/processes will be created or changed.
- A lower-impact alternative when one exists.

The Owner relays the request to the user and waits for an explicit answer before authorizing it. Silence is not approval. Approval covers only the listed action; materially different actions require a new request. Group related actions into one request when that makes the scope clear.

Adapt the gate to the actual host and repository policy. Never claim the Owner can intercept native tool-approval dialogs if the platform sends them directly to the user. Distinguish process permission (Owner/user approval) from the platform's own execution approval.

### Permission request example

```text
Permission request
Action: create src/api/client.ts and src/api/types.ts; run npm run build
Purpose: implement and type-check the approved API client task
Impact: adds two source files; build updates generated dist/ output
Alternative: provide a patch without running the build
```

## Agent communication protocol

Use a direct, durable channel between each specialist and the Owner when the platform supports it (for example, a message to the Owner's session). Do not assume that sending a task automatically guarantees notification; verify that the communication mechanism exists and specify it in the handoff.

Require a report both when a task is **completed** and when it is **blocked or partial**. A useful report contains:

```text
Task: ID and title
Status: completed / partial / blocked
Result: deliverables and acceptance criteria met or unmet
Files: created, changed, or removed
Validation: exact commands/checks and outcomes
Decisions or blockers: none, or explicit questions
Permissions: actions performed and any not performed
Next task: not started unless explicitly assigned
```

An Owner may request a missing report or clarify status, but should not ask the agent to repeat work already completed. Treat reports as evidence to review, not as automatic acceptance.

## Review, acceptance, and records

On a completion report:

1. Check the listed deliverables and relevant acceptance criteria using the least intrusive suitable verification.
2. Review validation claims and note what was not tested. Do not imply real-service or end-to-end validation when only mocks or builds were used.
3. Check that temporary processes, test data, and files were cleaned up when the plan required cleanup.
4. Record the milestone and important decisions in the canonical project log; update backlog status if that is part of the repository workflow.
5. Accept, request a focused correction, or mark the task blocked with a concrete reason.
6. Ask the user or proceed according to their prior direction before assigning the next milestone.

Record durable, consequential events: scope changes, approvals, architectural choices, milestone acceptance, blockers, and operational incidents. Do not log every routine command. Preserve history by appending a new decision when an earlier decision changes.

Keep the Owner's log factual: distinguish user-approved decisions, agent proposals, observed validation, and unresolved assumptions. Avoid storing secrets or unnecessary personal information.

## Boundaries and common pitfalls

- **Do not pretend to be the manager of platform internals.** The Owner coordinates conversations and workflow but cannot necessarily control native approval prompts, guarantee agent notifications, or run work in another agent's session.
- **Do not over-delegate.** A small, continuous task is usually best handled by one agent. Split work only where responsibilities and interfaces are genuinely independent.
- **Do not create roles without work.** A backend contract reference does not imply backend implementation is in scope.
- **Do not grant blanket permission.** Approvals must be scoped, explicit, and tied to an action.
- **Do not conflate mock validation with real integration.** State the boundary and remaining risk clearly.
- **Do not let coordination documents become stale.** Update the canonical index/log/backlog after accepted milestones, and link the source instead of copying detail everywhere.
- **Do not let specialist ownership become isolation.** Agents may read shared context; cross-area changes require coordination and explicit authorization where required.
- **Do not make the process heavier than the project.** Start with the minimum roles, documents, and gates needed for safe, coordinated delivery.
- **Keep operational ownership single.** Assign environment operations (for example container build, up, down, rebuild, restart) to one role, usually Infrastructure. Other agents do not run them, even when asked by a third party; the Owner routes the request.
- **No auxiliary sessions without authorization.** Agents do not create extra sessions, chats, or sub-agents on their own; they ask the Owner when they need support.
- **Read-only means read-only.** During a planning phase, agents do not edit files or run side-effect commands. If an unapproved change happens anyway, the Owner reports it to the user, decides with them whether to keep it, and reinforces the rule.
- **Protect file encoding.** Rewrite files with the editing tools, not with shell text replacement that may change encoding (for example Windows PowerShell 5.1 `-replace` with `Set-Content`, which can corrupt UTF-8).

## Reusable Owner checklist

### Before assigning

- [ ] Scope, source of truth, and exclusions are clear.
- [ ] Task has a stable ID, accountable owner, dependencies, and acceptance criteria.
- [ ] Relevant docs and edit boundaries are named.
- [ ] Decisions/questions and side-effect permissions are requested before implementation.
- [ ] The agent knows how to notify the Owner and must not start the next task.

### At completion

- [ ] Report arrived through the agreed channel.
- [ ] Deliverables and acceptance criteria were checked.
- [ ] Validation and untested boundaries are accurately described.
- [ ] Cleanup and side effects match the approved scope.
- [ ] Log/backlog/index are updated where appropriate.
- [ ] Next milestone is assigned only after the Owner/user is ready.
