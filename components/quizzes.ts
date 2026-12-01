// Quiz and recall-card content. Graded in the browser only; nothing is stored or sent.
export type QuizItem = {
  skill: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
  remediation: { label: string; href: string };
};

export const quizzes: Record<string, { title: string; items: QuizItem[] }> = {
  "t0-baseline": {
    title: "Baseline check: TypeScript async, SQL, git, Docker, HTTP, JSON Schema",
    items: [
      {
        skill: "TS async",
        q: "`const [a, b] = await Promise.all([f(), g()])`. g() rejects after f() resolves. What happens?",
        options: ["a is set, b is undefined", "The await throws g()'s error", "It waits forever", "It retries g()"],
        answer: 1,
        why: "Promise.all rejects as soon as any input rejects. Use Promise.allSettled to keep partial results.",
        remediation: { label: "MDN: Promise.all", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all" },
      },
      {
        skill: "TS async",
        q: "Which runs 100 requests with at most 5 in flight?",
        options: ["`await Promise.all(urls.map(fetch))`", "A for loop with `await` on each call", "A pool of 5 workers that each pull the next URL from a shared queue", "`setTimeout` per request"],
        answer: 2,
        why: "Promise.all on everything gives 100 at once; a sequential loop gives 1. A worker pool (or a semaphore) bounds concurrency.",
        remediation: { label: "javascript.info: async/await", href: "https://javascript.info/async-await" },
      },
      {
        skill: "SQL",
        q: "Tickets(id, customer_id), customers(id, plan). Which gives every customer, with 0 for those without tickets?",
        options: [
          "SELECT c.id, COUNT(t.id) FROM customers c JOIN tickets t ON t.customer_id = c.id GROUP BY c.id",
          "SELECT c.id, COUNT(t.id) FROM customers c LEFT JOIN tickets t ON t.customer_id = c.id GROUP BY c.id",
          "SELECT c.id, COUNT(*) FROM customers c LEFT JOIN tickets t ON t.customer_id = c.id GROUP BY c.id",
          "SELECT customer_id, COUNT(*) FROM tickets GROUP BY customer_id",
        ],
        answer: 1,
        why: "LEFT JOIN keeps customers with no match; COUNT(t.id) counts only real tickets (COUNT(*) would give 1).",
        remediation: { label: "SQLBolt: joins and aggregates", href: "https://sqlbolt.com/lesson/select_queries_with_outer_joins" },
      },
      {
        skill: "SQL",
        q: "Your code builds `\"SELECT * FROM users WHERE email = '\" + email + \"'\"`. The fix?",
        options: ["Escape quotes by hand", "Use a parameterized query with a placeholder", "Lowercase the email", "Wrap it in a transaction"],
        answer: 1,
        why: "Parameters keep data out of the SQL text. Agents that write SQL need the same rule (Track D).",
        remediation: { label: "OWASP: SQL injection prevention", href: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" },
      },
      {
        skill: "git",
        q: "You committed `.env` but haven't pushed. Safest next step?",
        options: ["`git push --force`", "`git reset --soft HEAD~1`, add .env to .gitignore, re-commit without it", "Delete the repo", "`git revert HEAD` and push"],
        answer: 1,
        why: "Undo the unpushed commit and keep your changes. A revert would still push the key in history. If it was pushed: revoke first (L.2).",
        remediation: { label: "Pro Git: undoing things", href: "https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things" },
      },
      {
        skill: "git",
        q: "What does `git rebase main` on your feature branch do?",
        options: ["Merges main into your branch with a merge commit", "Replays your branch's commits on top of main", "Deletes main", "Pushes your branch"],
        answer: 1,
        why: "Rebase rewrites your commits onto a new base. Don't rebase commits others already pulled.",
        remediation: { label: "Pro Git: rebasing", href: "https://git-scm.com/book/en/v2/Git-Branching-Rebasing" },
      },
      {
        skill: "Docker",
        q: "Your image rebuilds `pip install` every time you edit app code. Fix?",
        options: ["Use a bigger base image", "COPY requirements.txt and install before COPYing the rest of the code", "Add --no-cache", "Run pip at container start"],
        answer: 1,
        why: "Layers are cached in order; put things that change rarely first.",
        remediation: { label: "Docker docs: build cache", href: "https://docs.docker.com/build/cache/" },
      },
      {
        skill: "Docker",
        q: "Where should an API key go for a container?",
        options: ["ENV in the Dockerfile", "Baked into the image at build", "Passed at run time (env file or secrets), never in the image", "In a COPY'd config.py"],
        answer: 2,
        why: "Anything in the Dockerfile or image layers can be read by whoever gets the image.",
        remediation: { label: "Docker docs: build secrets", href: "https://docs.docker.com/build/building/secrets/" },
      },
      {
        skill: "HTTP",
        q: "Which responses should a client usually retry?",
        options: ["400 and 401", "429 and 503 (with backoff, honouring Retry-After)", "Every non-200", "404"],
        answer: 1,
        why: "4xx other than 408/429 mean your request is wrong; retrying won't fix it. And a 429 can be a spend limit, which retrying won't fix either (L.3).",
        remediation: { label: "MDN: 429 Too Many Requests", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429" },
      },
      {
        skill: "HTTP",
        q: "A POST that creates an order times out. Retrying might double-order. The usual fix?",
        options: ["Never retry POST", "Send an idempotency key the server uses to dedupe", "Use GET instead", "Shorter timeout"],
        answer: 1,
        why: "Idempotency keys make retries safe for side effects, which matters a lot once agents call tools.",
        remediation: { label: "MDN: idempotent methods", href: "https://developer.mozilla.org/en-US/docs/Glossary/Idempotent" },
      },
      {
        skill: "JSON Schema",
        q: "`{\"type\":\"object\",\"properties\":{\"urgent\":{\"type\":\"boolean\"}},\"required\":[\"urgent\"]}`. Which is valid?",
        options: ["`{\"urgent\": \"false\"}`", "`{}`", "`{\"urgent\": false, \"note\": \"x\"}`", "`[false]`"],
        answer: 2,
        why: "Extra properties are allowed unless additionalProperties is false. A string \"false\" isn't a boolean.",
        remediation: { label: "JSON Schema: object", href: "https://json-schema.org/understanding-json-schema/reference/object" },
      },
      {
        skill: "JSON Schema",
        q: "To forbid keys you didn't list, add:",
        options: ["`\"strict\": true`", "`\"additionalProperties\": false`", "`\"required\": []`", "`\"closed\": true`"],
        answer: 1,
        why: "Providers' strict structured-output modes require it on every object.",
        remediation: { label: "JSON Schema: additionalProperties", href: "https://json-schema.org/understanding-json-schema/reference/object#additionalproperties" },
      },
    ],
  },
};

export const recallDecks: Record<string, { front: string; back: string }[]> = {
  "t0-1": [
    { front: "Roughly how many tokens is 1,000 English words?", back: "About 1,300 (≈ 4 characters per token). Code and non-English text use more." },
    { front: "Why do output tokens dominate many bills?", back: "They cost 5× (or more) per token than input, and reasoning models add hidden reasoning tokens billed as output." },
    { front: "What does temperature do?", back: "Divides logits before softmax. Lower = sharper (more repeatable), higher = flatter (more varied). 0 ≈ greedy, but still not perfectly deterministic." },
    { front: "When does prompt caching help?", back: "When a long, identical prefix (system prompt, docs, tool list) repeats across requests. Change one early token and the cache misses." },
    { front: "What's a chat template?", back: "The model-specific format that turns system/user/assistant messages into one token stream. APIs apply it for you; local runtimes may not." },
    { front: "Why use structured outputs?", back: "So code can parse the answer reliably: a JSON schema the provider enforces beats \"please reply in JSON\"." },
    { front: "What's a long-context price tier?", back: "Above a threshold (e.g. 272K input tokens for gpt-6-luna), the whole request is billed at a higher rate." },
  ],
};
