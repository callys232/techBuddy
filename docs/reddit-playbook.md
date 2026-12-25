# Reddit playbook: getting clients without getting banned

## The one rule that matters

Reddit removes and bans accounts that post agency pitches ("We build apps! DM us!"). What works there is being visibly useful, then letting people find the agency.

You already have what Reddit rewards: **21 free tools that solve real problems**. The plan is to promote the tools, not the agency, and let the tools' "Get a quote" buttons convert people.

The loop: **useful comment or tool post → visitor uses the tool → result page CTA → quote or WhatsApp lead → you see "Came from: reddit/…" in the team email.**

---

## Before the first post: fix what Redditors will check

Redditors click through and look around. If anything looks fake, they will call it out in the comments, and that comment ends up at the top. Fix these first:

| Issue | Where | Fix |
|---|---|---|
| ~~Brand split: "TechAgency" vs techbuddy.ng~~ | Fixed — the site is TechBuddy everywhere | Done. |
| No real people on the site — the placeholder team was removed in the rebuild | `src/app/(marketing)/about/page.tsx` | Add the founder's name, photo and LinkedIn to the About page. A real face is the strongest trust signal on Reddit. |
| ~~Every stat shows "—"~~ | Fixed — the homepage stats bar was replaced with written commitments | Add real numbers back once you can back them up. |
| Portfolio is all concept work | `src/mock/portfolio.ts` | It's labelled honestly, which is good. Lead with 1 or 2 real projects as soon as you have them, even small ones. |
| No social links shown (the unverified `techagencyafrica` handles were removed) | `src/mock/navigation.ts` → `SOCIAL_LINKS` | Add your real TechBuddy accounts there; the footer shows them automatically. |

---

## Track every link

Attribution is now built in (`src/lib/attribution.ts`). Every Reddit link should use this format:

```
https://techbuddy.ng/tools/<tool>?utm_source=reddit&utm_medium=<post|comment>&utm_campaign=<subreddit>&utm_content=<short-post-name>
```

Example: `https://techbuddy.ng/tools/repo-health-scan?utm_source=reddit&utm_medium=post&utm_campaign=opensource&utm_content=launch`

Even when a Reddit app strips the UTM parameters, the referrer usually survives, and those visits are still tagged `utm_source=reddit`. Each quote and tool-lead email now includes a **"Came from:"** line, and the data is stored in the `attribution` column (migration 007).

Keep a simple sheet with one row per post: date, subreddit, link, upvotes, visits (PostHog), leads.

---

## Which tool goes where

Before posting, read each subreddit's sidebar rules. Many allow self-promotion only in a weekly or monthly thread. Posting outside that thread is the fastest way to get banned.

| Tool | Best-fit communities | Angle |
|---|---|---|
| **Repo Health Scan** | r/opensource, r/github, r/webdev (only on its weekly showoff day) | "Paste a repo, see if it's abandoned before you depend on it." Developers like small tools that do one thing. |
| **Invoice Generator** and **QR Code Generator** | r/freelance, r/smallbusiness | "Free, no watermark." Only if both are true. Check before posting. |
| **Build vs Buy Calculator** | r/SaaS, r/startups, r/Entrepreneur | Frame it around a decision founders get wrong. |
| **Cost Estimator** and **Timeline Estimator** | Comment replies to "how much does it cost to build an app?" threads in r/startups, r/Entrepreneur, r/appdev | These threads come up daily. This is your highest-intent channel. |
| **Downtime Cost Calculator** | r/devops, r/sysadmin | A skeptical audience. Show the formula and invite people to pick it apart. |
| **Fintech Fees Calculator** and **Hire Rate Calculator** | r/Nigeria, r/lagos, Nigerian tech communities | Paystack vs Flutterwave fees and local dev rates are useful local data. |
| **PMF Score** and **MVP Scope Generator** | r/startups, r/SideProject, r/indiehackers | Use them as a conversation starter: "Scored my own idea. Here's what it told me." |
| **Direct services** | r/forhire (`[For Hire]` posts, follow its template exactly) | The one place where pitching yourself directly is allowed. |

---

## Comment strategy (where most clients come from)

Tool launch posts give you spikes. Comments in buyer threads give you clients.

1. Each day, search Reddit for: `how much to build an app`, `looking for developer`, `need a technical cofounder`, `agency recommendation`, `MVP cost`, `Paystack integration`.
2. Answer the question properly in the comment itself, with real numbers, tradeoffs, and what you'd cut. Your answer should still be useful if the reader never clicks anything.
3. Add a link only where it genuinely helps, and always disclose it: *"I built a free estimator for exactly this (disclosure: I run a small dev studio): [link]"*.
4. Never DM people who didn't ask. Reddit bans for this.

Aim for roughly 9 helpful comments with no link for every 1 with a link. Accounts with that pattern stay healthy.

---

## Post templates

Write in your own voice, first person, from your personal account. Disclose that you built it. Posts that end in a pitch fail. Posts that end with a question get discussion.

### Repo Health Scan (r/opensource, r/github)

> **Title:** I made a free tool that tells you if a GitHub repo is safe to depend on (staleness, license, issue backlog)
>
> I kept adding packages to client projects and finding out months later that they were abandoned or had no license. So I built a quick check: paste a public repo URL and get a 0–100 health score based on last push date, license, open issue ratio, and whether it's archived.
>
> It's free with no sign-up, and the scoring is deliberately simple. Here's exactly how it's weighted: [explain the 40/20/25/15 split].
>
> What signals would you add? I'm thinking about release cadence and bus factor next.
>
> [link]

### Cost question (comment reply)

> Rough numbers from what we actually quote: a simple MVP (auth, one core flow, payments) usually runs [range] and 6–10 weeks. What drives it up is [specifics from their post]. What I'd cut for v1: [specifics].
>
> If it helps, I made a free estimator you can play with: [link]. (Disclosure: I run a small dev studio, so take my numbers with that in mind.)

### Fintech fees (r/Nigeria)

> **Title:** I compared what Paystack vs Flutterwave actually charge at different transaction sizes. Free calculator
>
> [One concrete finding, e.g. which one is cheaper under ₦X and why.] Built a calculator so you can plug in your own volume: [link]. Corrections welcome, since fee schedules change.

---

## Cadence for the first 30 days

- **Week 1:** Fix the credibility issues above. Write 10–15 useful comments with no links, to build history on your personal account.
- **Week 2:** Post the 1 or 2 strongest tools (Repo Health Scan, Build vs Buy) in their best-fit communities. Stay in the comments for the first 2–3 hours. Early replies decide whether a post takes off.
- **Weeks 3–4:** Do daily comment sweeps on cost and developer threads. Post one tool a week in a new community.
- **End of month:** Check the sheet. Double down on the communities that produced quote or WhatsApp leads, not the ones that produced upvotes.

## Before launch day, check that the site can take a spike

These fixes have landed. Confirm they're deployed:

- [ ] Migration 007 applied in Supabase (atomic points, attribution columns)
- [ ] Rate limits active on chat, forms, and lead endpoints (they need the `rate_limits` table from migration 004)
- [ ] Links show an image preview: paste one into a Reddit draft or https://www.opengraph.xyz
- [ ] `EMAIL_FROM` and `TEAM_EMAIL` point at a domain verified in Resend. Send a test quote and confirm both emails arrive.
- [ ] An Anthropic spend limit is set in the Console as a backstop for the AI tools
