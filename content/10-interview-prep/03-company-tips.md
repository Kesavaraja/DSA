# Company-Specific Tips — What Different Interviewers Look For

> **One-line summary:** Coding interviews vary wildly by company. FAANG grinds hard on DP + graphs; product startups value cleanliness and communication; service companies test fundamentals. Tune your prep and interview behavior accordingly.

## FAANG / MAANG (Google, Meta, Amazon, Apple, Netflix)

- **Problem difficulty:** 1 medium + 1 hard is typical; occasional 2 mediums.
- **Time:** ~45 minutes per problem.
- **What they weight:**
  - Correct algorithm (~40%).
  - Optimal complexity (~30%).
  - Clean, readable code (~15%).
  - Communication + edge-case handling (~15%).
- **Frequent topics:** graphs (BFS/DFS, Union-Find, topo sort), DP (medium+ hard), trees (DFS with return values, LCA), heaps (top-K, median stream), backtracking.
- **Google-specific:** loves recursion + backtracking, occasionally string algorithms (KMP, tries).
- **Meta-specific:** loves BFS on trees/grids and DP on strings; likes to see multiple solutions with tradeoffs.
- **Amazon-specific:** medium-heavy; Leadership Principles interview is 50% of the loop — prep STAR stories seriously (see [Behavioral](./06-behavioral-star.md)).
- **Apple-specific:** more system-y; expect follow-up questions about the actual iOS/macOS APIs you'd use.
- **Netflix-specific:** small loop, senior-level bar even at IC3; extreme focus on judgment + culture-fit.

## Fintech / Quant (Jane Street, Two Sigma, Citadel, Hudson River Trading)

- **Problem difficulty:** 2-3 hard problems; often novel / puzzly rather than LeetCode-stock.
- **Frequent topics:** probability, combinatorics, DP with math flavor, bit manipulation, low-latency reasoning.
- **They want:** deep math intuition + speed + being able to reason under pressure. Live probability puzzles are common ("what's the probability that a random string of length n has no two consecutive same chars?").
- **JS is rare here** — usually C++, Python, or OCaml.

## Product startups (Series A-C, Stripe, Datadog, Notion, Airbnb, Vercel)

- **Problem difficulty:** 1-2 mediums.
- **What they weight:**
  - Clean, idiomatic code (~30%).
  - Correctness + edge cases (~25%).
  - Communication + collaboration (~25%).
  - Optimal-ish complexity (~20%). Optimal is nice but not always required.
- **Frequent topics:** arrays + hash tables + strings + a bit of trees. Rarely hard DP or advanced graphs.
- **They love:** practical problems ("design an in-memory cache that supports X"); testing your code; realistic file/URL/date manipulation.
- **Stripe-specific:** notoriously grueling. Real-world problems tied to their business (financial systems). Multiple 4-hour on-sites.
- **Airbnb-specific:** ties problems to real product features.

## Service-based companies (TCS, Infosys, Wipro, Accenture, Cognizant)

- **Problem difficulty:** typically Easy / lower Medium.
- **What they weight:**
  - Language fundamentals (~40%).
  - Basic DSA (arrays, strings, sorting, searching, linked list) (~30%).
  - OOP concepts and one recursion problem (~20%).
  - Aptitude + English proficiency (~10%).
- **What NOT to over-prepare:** hard DP, advanced graphs, string algorithms — rarely asked.

## Product-based Indian companies (Flipkart, Swiggy, Zomato, Razorpay, PhonePe)

- **Problem difficulty:** ~1 medium + 1 medium-hard.
- **Frequent topics:** hash tables (frequency counts), sliding window, DP (typical LeetCode medium), graphs (course-schedule-flavor), design (LRU cache, rate limiter, task scheduler).
- **Design round often included** even at junior levels.

## GAFAM competition (Uber, Lyft, DoorDash, Snap, LinkedIn, Palantir)

- Very similar to FAANG, sometimes slightly less DP-heavy.
- LinkedIn loves graph problems (unsurprisingly).
- Uber loves system design tied to routing / real-time.

## Interview behavior — what all interviewers value

1. **Repeat the problem in your own words.** Interviewer knows immediately if you understood.
2. **Ask clarifying questions.** Not asking any is a red flag. Ask about:
   - Input constraints (size of n, value ranges, sortedness).
   - Duplicates? Negatives? Empty?
   - What to return on invalid input?
3. **Discuss brute force first.** State its complexity. Then optimize. Never write brute-force code — describe it verbally, agree it works, then move to optimization.
4. **Think aloud, in structured chunks.** Long silences are the worst signal.
5. **Write clean code.** Descriptive names, small functions, no magic numbers.
6. **Test with 2-3 cases** including edge cases. Interviewer wants you to catch your own bugs.
7. **State complexity clearly** at the end without being prompted.
8. **Ask smart questions to the interviewer** at the end — about their team, tech stack, roadmap. Judged as signal.

## Red flags interviewers hate

- Silence for 5+ minutes.
- Jumping to code without explaining the approach.
- Copying a memorized solution without understanding.
- Getting flustered when a hint arrives — hints are HELP, not a fail signal.
- Rude or dismissive tone.
- Claiming you've done a problem when you haven't.

## Green flags interviewers love

- Concise, clear communication.
- Handling edge cases without being reminded.
- Recognizing patterns quickly ("this looks like a sliding window / this is a topological sort").
- Making appropriate tradeoffs (space vs time, code clarity vs micro-optimization).
- Genuine curiosity about the problem and follow-ups.
- Recovering gracefully when stuck — proposing to think out loud, asking a targeted question, trying a specific example.

## The 5 questions to ask at the end

1. "What does a typical day / week look like on this team?"
2. "What's the biggest technical challenge the team is working on?"
3. "How do you approach code review and design review here?"
4. "What's the balance between shipping fast and maintaining quality?"
5. "What's your favorite thing about working here?"

Take notes. Send a thoughtful follow-up email within 24 hours.
