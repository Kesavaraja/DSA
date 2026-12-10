# Mock Interview Framework — Six Steps for Every Problem

> **One-line summary:** UMPIRE — Understand, Match, Plan, Implement, Review, Evaluate. A six-step process that turns "here's a random problem" into a systematic, communicable performance.

## Why a framework

Under interview stress, structure fails first. Having a mental checklist means you never freeze up wondering "what do I do now?"

The framework here is loosely based on the CS pedagogy "UMPIRE" method with interview-specific adaptations.

## The Six Steps

### 1. UNDERSTAND (2-3 min)

Repeat the problem in your own words.
Ask clarifying questions:
- Input size / value ranges?
- Sorted? Unique? Duplicates? Negatives? Empty?
- Return format? What if no valid answer?
- Multiple valid answers? Return any or specific one?

Give one or two example inputs and predict outputs. This surfaces misunderstandings early.

**Time:** 2-3 minutes. If skipped, everything downstream is at risk.

### 2. MATCH (1-2 min)

Match the problem shape to one of the [14 patterns](./01-14-patterns.md).

Ask yourself:
- "Sorted array? Try two pointers or binary search."
- "Substring / subarray with property? Try sliding window."
- "Kth smallest / largest / top-K? Try heap."
- "Overlapping subproblems / count of ways / min-max choices? Try DP."
- "Tree / graph traversal? BFS or DFS."
- "Connectivity? Union-Find."
- "Ordering with dependencies? Topological sort."

Say the pattern out loud: "This feels like a sliding window problem." The interviewer can course-correct if you're heading wrong.

### 3. PLAN (3-5 min)

Describe the algorithm at a high level BEFORE writing code.

- Sketch data structures you'll need.
- Walk through the algorithm on your example.
- State expected time and space complexity.
- If the interviewer nods, proceed. If not, they'll steer.

**Never write code before agreeing on the plan.** Writing code first often means rewriting when the plan turns out flawed.

### 4. IMPLEMENT (15-25 min)

Now type. Keep talking as you go.

Best practices:
- Descriptive variable names — `leftPointer` not `l1` (unless `l` is clearly loop index).
- Small helper functions when they clarify.
- No premature optimizations — clarity beats cleverness.
- Follow the plan; deviate only when you notice a bug or a simpler approach.

If you get stuck for > 2 minutes, verbalize where and why: "I'm trying to figure out how to handle the case where the window has duplicates. Let me think aloud..."

### 5. REVIEW (2-3 min)

Trace through the code with your example. Interviewer wants to see you catch your own bugs.

Then check:
- Edge cases: empty input, single element, all-same, min/max values.
- Off-by-one errors in loops and array indices.
- Return statement — right variable? Right type?

Fix anything you find.

### 6. EVALUATE (1-2 min)

State time and space complexity.
Discuss tradeoffs and possible optimizations if time allows:
- "This is O(n^2) time. If we sort first we can do O(n log n) but lose the original order. Is that acceptable?"
- "We could reduce space from O(n) to O(1) by mutating the input array."

Show you can reason about tradeoffs — this is what separates senior engineers.

## Handling different problem types

### Array / string problems
Follow all six steps closely. Nine times out of ten it's a two-pointer, sliding window, hash-map, or DP variant.

### Linked list problems
Sketch the pointer-shuffling on the whiteboard before coding — pointer bugs are the #1 killer.

### Tree problems
State the traversal (pre/in/post/level) first. Draw the recursion tree if computing a return value.

### Graph problems
State the representation FIRST (adjacency list / matrix / edge list). Then the algorithm.

### DP problems
Write out the state, transition, base case, and answer BEFORE writing code. This is the plan step.

### System design problems (occasionally in mid-senior interviews)
Very different framework — clarify scale, sketch high-level architecture, discuss components, drill into 1-2, discuss tradeoffs. Out of scope for this chapter; see [System Design Primer](./05-system-design-primer.md).

## What to do when stuck

1. **Restate the problem.** New perspective.
2. **Try a smaller example** by hand. Sometimes reveals structure.
3. **Try a brute-force solution mentally.** Even if slow, understanding brute force often unlocks optimizations.
4. **Reach for a data structure.** Would a hash map help? A heap? A stack?
5. **Ask for a hint.** Not a failure. "I've considered X but hit Y. Any hint on where to look?" Interviewers expect this.

## What to do when finished early

Don't just sit. Options:
- **Test more edge cases.**
- **Refactor** for clarity.
- **Propose a follow-up:** "How would we handle this if the input were streaming?"
- **Discuss tradeoffs** more deeply.

## What to do when time runs out

- Don't panic; state clearly where you are and what's left.
- If a bug remains, describe the fix even if you can't type it.
- Ask "would you like me to focus on X in the remaining time?"

## After the interview

- **Write down** the problems and your approaches within an hour. You'll forget.
- **Re-solve the problem** offline calmly. Compare to your interview attempt.
- **Send a thank-you note** to the recruiter/interviewer.
- **Move on** — dwelling doesn't help. There will be more interviews.

## Mock interview resources

- **[Pramp](https://pramp.com)** — peer-to-peer, free, 45 min mocks.
- **[interviewing.io](https://interviewing.io)** — with FAANG engineers, higher-quality feedback, some free credits.
- **[Meetapro](https://meetapro.com)**, **[Codesignal](https://codesignal.com)** — paid options with detailed rubrics.
- **A study buddy** — take turns interviewing each other; free, biased but honest.

## Meta-tip: do the FIRST mock early

Most people wait until they feel "ready" — never actually feeling ready. Do your first mock at week 3-4 of prep. You'll bomb it. You'll learn more from that one bad mock than from 20 more solo problems.
