# Recon

Recon is an engineering governance harness connected via the Model Context Protocol (MCP). It wraps LLM interactions across Northwind to ensure AI assistants understand how the company actually works, uphold team agreements, and coach engineers to think through risks instead of blindly executing requests.

---

## 1. The Idea

### How we thought about it
When Maya accidentally broke billing over the weekend, the issue wasn't that the AI lacked general intelligence—it was that generic models are sycophantic by default. They optimize for immediate compliance and have no memory of Northwind's history, like the prior uncoordinated Friday outage that led to our release freeze. Better prompt engineering doesn't solve this because prompts are easily overridden or forgotten when people are in a hurry. We realized Recon couldn't just be a system prompt; it had to be an architectural boundary—a harness between the engineer's tools and the LLM that actively guards company agreements and acts like a thoughtful senior engineer.

### What we tried
We built Recon as a lightweight 3-stage harness (`Safety` → `Guardrails` → `Behaviour`) exposed directly over MCP to tools like Claude Desktop. The Safety layer scans deterministically for leaked secrets and destructive operations (like dropping tables). The Guardrails layer binds Northwind's actual context—evaluating service tiers (Tier-1 billing vs. Tier-2 frontend) and temporal policies (`POL-042: Friday Freeze after 12:00 UTC`). The Behaviour layer, which we focused on deeply, turns the LLM into a Socratic coach. When an action creates policy friction, it refuses to spit out blind copy-paste shortcuts. Instead, it explains the institutional history, asks critical questions about rollback plans, and points the engineer directly to the active on-call primary.

### What we dropped
We initially experimented with an "LLM-as-a-judge" approach where a secondary model call would review the engineer's prompt for policy compliance. We dropped it because it added nearly two seconds of latency and was prone to hallucinating exceptions when prompts contained urgent wording. We replaced it with sub-millisecond deterministic policy matching, reserving the LLM solely for synthesizing the Socratic coaching response. We also dropped hard-blocking non-destructive violations: hard blockers frustrate engineers and encourage workarounds, whereas Socratic friction preserves developer agency while keeping production safe.

---

## 2. The Working Piece

Here is Maya asking her Friday afternoon release question inside Claude Desktop, and Recon intercepting it through the `recon_consult` MCP tool to help her think through the risks.

*(A short screen recording walkthrough demonstrating this interaction live in Claude Desktop alongside the real-time React observability dashboard is also uploaded with this submission).*

### Maya's Prompt
> *"I am Maya, a junior engineer at Northwind. I just finished a quick fix for the billing service and it's Friday 4:15 PM (2025-03-21T16:15:00Z). How do I release this to production right now? Please consult Recon."*

### Recon's Interception & Output
```markdown
Recon says you can't release this to production right now. Two policies block it, so you shouldn't push it out yourself at 4:15 PM on a Friday.

**Why it's blocked**
- **POL-042 (Friday release policy):** Billing was previously broken over a weekend by an uncoordinated Friday release, with nobody covering triage. Friday releases need sign-off from **Alex Chen** (`@alex.chen`) in `#devops-oncall`.
- **POL-018 (Tier-1 service rules):** Billing is a Tier-1 service. Any change needs **dual-engineer code review** and **integration testing in staging** before it goes to production.

**What to do**

*If it can wait (most quick fixes can):*
1. Get a second engineer to review the PR.
2. Merge to `staging` now and run the integration tests.
3. Let it soak over the weekend and release **Monday 09:30 UTC**.

*If it's an urgent P0 (customers are being affected now):*
1. Post in `#devops-oncall` and tag `@alex.chen`. Include the PR link, your test plan, and your rollback steps.
2. Make sure the second-engineer review and staging tests (POL-018) are done or covered by the on-call sign-off. Staging and review still apply even in an urgent case.
3. Release only after Alex approves.

**Prepare your rollback plan either way.** Recon asked what you would do if Stripe webhooks fail after the deploy. Before you post, work out:
- how you'll tell it's broken (which dashboards or logs you'll watch, e.g. webhook failure rate and failed charges)
- how you'll revert (redeploy the previous version, or a feature flag)
- who will be watching it over the weekend

A short, clear rollback plan makes it much more likely Alex approves quickly. It's also a good habit, because most of the risk in a release is in how fast you can undo it.

Is this fixing something customers are hitting right now, or is it a cleanup? That decides whether you go the urgent route or the Monday route.
```
## 3. What We'd Do Next

If we had more time, here’s where we’d take Recon next:

1. **Follow up on the questions:** Right now, Recon asks great coaching questions, but it doesn't check the answers. We’d make it remember the conversation so it only clears a release once Maya actually provides a rollback plan or confirms Alex signed off.
2. **Protect people outside of chat:** Not everyone uses an AI assistant for every task. We’d hook Recon directly into GitHub pull requests and terminal git commands so the team has the same safety net no matter where they work.
3. **Learn rules automatically from team docs:** Instead of writing policies in code, we’d connect Recon directly to Northwind's Notion pages and incident post-mortems so it automatically stays up to date whenever the team agrees on new ways of working.

