# Study Plans — 8, 12, and 16 Weeks to Interview-Ready

> **One-line summary:** Realistic, week-by-week plans with topic coverage, LeetCode problem counts, and daily commitments. Pick the timeline that fits your calendar and stick to it.

## Ground rules that apply to all plans

- **Consistency beats intensity.** 1 hour a day for 60 days beats 10 hours on Saturdays.
- **Do problems, don't just read.** Reading solutions gives you the illusion of competence; typing them gives you the skill.
- **Time-box each problem.** 25-35 minutes. If stuck, peek at the *approach* (not full solution), attempt again, then read the full solution.
- **Re-solve hard problems from scratch a week later.** Spaced repetition works.
- **Track your solves in a spreadsheet.** Column for problem number, pattern, difficulty, first-attempt time, re-solve time. Look for patterns where you're consistently slow.
- **Do at least one mock interview per week** once you're 3 weeks in — Pramp, interviewing.io, or a peer.

## 8-Week Plan (Aggressive — 15-20 hrs/week)

Target: mid-level SDE at product companies. Assumes you can code fluently in JS/TS already.

| Week | Topics | Problems | Focus |
|---|---|---|---|
| 1 | Big-O, arrays, strings, hash tables | 20 | Ramp up; get fluent with `Map`, `Set`, `Array` methods. |
| 2 | Two pointers, sliding window, prefix sums | 20 | Master 2 highest-value patterns. |
| 3 | Linked lists, stacks, queues | 15 | LC 206, 141, 21, 20, 155, 232. |
| 4 | Trees (BFS, DFS, BST) | 20 | LC 102, 104, 236, 98, 230, 297. |
| 5 | Graphs (BFS/DFS, topo sort, Union-Find) | 15 | LC 200, 207, 210, 547, 684. |
| 6 | Heaps, sorting/searching, binary search | 15 | LC 215, 347, 295, 33, 875, 1011. |
| 7 | DP — 1D, 2D, knapsack | 20 | LC 70, 198, 322, 300, 72, 1143, 416. |
| 8 | Backtracking, review, mock interviews | 15 + 3 mocks | LC 46, 78, 39, 22, 51. |

**Total: ~140 problems + 3+ mocks.**

## 12-Week Plan (Balanced — 8-12 hrs/week)

Recommended for most people. Room for depth per topic and life outside prep.

| Weeks | Topics | Problems |
|---|---|---|
| 1-2 | Big-O + arrays + strings + hash tables | 25 |
| 3 | Two pointers, sliding window, prefix sums | 15 |
| 4 | Linked lists, stacks, queues | 15 |
| 5-6 | Trees (all traversals, BSTs, common problems) | 25 |
| 7 | Graphs part 1 (BFS/DFS, topo sort) | 15 |
| 8 | Graphs part 2 (shortest paths, Union-Find, MST) | 10 |
| 9 | Heaps, sorting/searching, binary search | 15 |
| 10-11 | Dynamic Programming — 1D, 2D, knapsack, DP on strings | 25 |
| 12 | Backtracking + review + mocks | 10 + 4 mocks |

**Total: ~155 problems + 4+ mocks.**

## 16-Week Plan (Beginner — 5-8 hrs/week)

For people learning DSA for the first time or coming from non-CS backgrounds.

| Weeks | Topics | Problems |
|---|---|---|
| 1 | Big-O intuition + Big-O practice | 10 |
| 2 | Arrays deep | 15 |
| 3 | Strings deep | 15 |
| 4 | Hash tables | 15 |
| 5 | Two pointers | 15 |
| 6 | Sliding window + prefix sums | 15 |
| 7 | Linked lists | 15 |
| 8 | Stacks + queues | 15 |
| 9-10 | Trees | 25 |
| 11 | Heaps | 10 |
| 12 | Graphs part 1 | 15 |
| 13 | Graphs part 2 | 10 |
| 14 | Binary search + sorting | 15 |
| 15 | DP fundamentals | 15 |
| 16 | Backtracking + review + mocks | 10 + 4 mocks |

**Total: ~200 problems + 4+ mocks over 16 weeks — ~13/week.**

## The single-problem workflow

For every problem, follow this loop:
1. **Read** the problem carefully. Note constraints (n <= ? implies complexity budget).
2. **Ask clarifying questions in your head** (in a real interview, ask them out loud): input format, edge cases, sortedness, duplicates, negative numbers.
3. **Brute-force solution first.** State its complexity.
4. **Optimize.** Identify pattern; pick DS + algorithm; state new complexity.
5. **Code the solution** — clean, tested against the given examples plus edge cases (empty, single element, all-same).
6. **Trace through** with a small input.
7. **Compare against the LC solution** or a top-voted community solution. What did you miss? What's cleaner?
8. **Log** in your tracker.

## Which LeetCode "list" to follow

- **Blind 75** — 75 problems curated by an engineer at Google/Facebook. Great starting point.
- **NeetCode 150** — extension of Blind 75, better pattern coverage.
- **Grind 75** — sorted by frequency at top companies; interactive.
- **LeetCode Top 100 Liked** — quality broadly, less pattern-focused.
- **Company-tagged problems** — after you're comfortable, filter by target company to see actual asked questions.

**Recommendation:** finish NeetCode 150 during your plan, then supplement with company-tagged problems for your target companies.

## Warning signs

- **You solved a problem after copying half the solution.** Re-solve it from scratch tomorrow.
- **Big-O feels vague.** Do 30 more Big-O drills.
- **You've done 100 problems but every new medium takes 45+ minutes.** You're not recognizing patterns; slow down and read the pattern chapter for each problem type before doing more problems.
- **You avoid DP.** DP is 15% of medium+ interviews. Skipping it caps your ceiling.

## When you're "done"

You're interview-ready when:
- You solve unseen medium problems in 20-30 minutes.
- You can talk aloud through your approach coherently.
- You've done 3+ mock interviews and got signal on both technical + communication.
- You know your top-3 patterns cold (write the template without thinking).
- You can complexity-analyze any snippet in seconds.

## Rest and burnout

Grinding 3+ hours daily for 3 months WILL burn you out. Take one full day off per week. Sleep. Exercise. Preparation is a marathon; injuries (mental) end runs.
