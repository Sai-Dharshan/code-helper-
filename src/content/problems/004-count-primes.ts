import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 4,
  slug: 'count-primes',
  title: 'Count Primes',
  leetcodeNumber: 204,
  leetcodeUrl: leetcodeUrl('count-primes'),
  difficulty: 'Medium',
  topics: ['math', 'number-theory', 'array'],
  primaryTopic: 'math',

  statement: md`
    Given an integer \`n\`, return how many prime numbers are **strictly less than** \`n\`.

    A prime is an integer greater than 1 whose only positive divisors are 1 and itself.
  `,
  examples: [
    { input: 'n = 10', output: '4', explanation: 'The primes below 10 are 2, 3, 5 and 7.' },
    { input: 'n = 0', output: '0' },
    { input: 'n = 1', output: '0' },
  ],
  constraints: ['`0 <= n <= 5 * 10^6`'],

  approaches: [
    {
      id: 'trial-division',
      name: 'Trial Division',
      time: { value: 'O(n·sqrt(n))', note: 'Up to √k divisions for each of the n numbers.' },
      space: { value: 'O(1)', note: 'Each number is tested on its own.' },
      strength: 'Uses only the definition of a prime.',
      bestFor: 'Checking a handful of numbers, or as an oracle for the sieve.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Test every number below `n` for primality by trying divisors up to its square root.',
          steps: [
            'For each `k` from `2` to `n - 1`, decide whether `k` is prime.',
            'Try divisors `d = 2, 3, …` while `d * d <= k`.',
            'If any `d` divides `k`, it is composite; otherwise it is prime.',
            'Count the primes.',
          ],
          proTip: '**Divisors come in pairs** `(d, k/d)`, and one of each pair is at most `√k`. Stopping at `√k` is the standard first optimisation for any divisor search.',
          pitfall: 'Testing divisors all the way up to `k - 1` makes it O(n²), which is hopeless at `5·10^6`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 10`.',
          columns: ['k', 'divisors tried', 'prime?', 'count'],
          rows: [
            { note: '`2` and `3` have no divisor `d` with `d² ≤ k`.', cells: ['2, 3', '–', 'yes', '2'], highlight: [3] },
            { note: '`2` divides `4`.', cells: ['4', '2', 'no', '2'] },
            { note: '`2² = 4 ≤ 5`, but 2 does not divide 5.', cells: ['5', '2', 'yes', '3'], highlight: [3] },
            { note: '`6` and `8` fall to `2`; `7` survives.', cells: ['6, 7, 8', '2', '7 only', '4'], highlight: [3] },
            { note: '`3` divides `9`. Final count **4**.', cells: ['9', '2, 3', 'no', '4'] },
          ],
          pseudocode: code`
            count ← 0
            for k in 2 .. n-1
                d ← 2
                while d·d ≤ k and k mod d ≠ 0: d ← d + 1
                if d·d > k: count ← count + 1
            return count
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int countPrimes(int n) {
                      int count = 0;
                      for (int k = 2; k < n; k++) {
                          bool prime = true;
                          for (long long d = 2; d * d <= k; d++) {
                              if (k % d == 0) { prime = false; break; }
                          }
                          if (prime) count++;
                      }
                      return count;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int countPrimes(int n) {
                      int count = 0;
                      for (int k = 2; k < n; k++) {
                          boolean prime = true;
                          for (long d = 2; d * d <= k; d++) {
                              if (k % d == 0) { prime = false; break; }
                          }
                          if (prime) count++;
                      }
                      return count;
                  }
              }
            `,
            javascript: code`
              var countPrimes = function (n) {
                let count = 0;
                for (let k = 2; k < n; k++) {
                  let prime = true;
                  for (let d = 2; d * d <= k; d++) {
                    if (k % d === 0) { prime = false; break; }
                  }
                  if (prime) count++;
                }
                return count;
              };
            `,
          },
          correctness: 'A composite `k` has a divisor no larger than `√k`, so the loop finds it. A prime has no such divisor, so it survives.',
          edgeCases: ['`n <= 2`: the loop is empty and the answer is `0`.', '"Strictly less than `n`": a prime `n` is not counted.', 'Use a 64-bit `d * d` so the comparison cannot overflow.'],
        },
      ],
    },
    {
      id: 'sieve',
      name: 'Sieve of Eratosthenes',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n log log n)', note: 'Each prime p crosses off about n/p numbers.', rank: 4 },
      space: { value: 'O(n)', note: 'One boolean per number below n.' },
      strength: 'Near-linear and only about ten lines; the classic answer.',
      bestFor: 'Interviews and any "count or list all primes up to n" task.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Instead of testing each number, let every prime cross off its own multiples. Whatever is never crossed off is prime.',
          steps: [
            'Mark every number from `2` to `n - 1` as possibly prime.',
            'For each `p` with `p * p < n`: if `p` is still marked, it is prime.',
            'Cross off `p*p, p*p + p, p*p + 2p, …`. Smaller multiples were already crossed off by smaller primes.',
            'Count the numbers still marked.',
          ],
          proTip: '**Precompute over a range instead of answering point queries.** When you need a property for every number up to `n`, a sieve-style sweep usually beats repeated per-number tests.',
          pitfall: 'Starting the crossing-off at `2p` instead of `p*p`. It is still correct, but it wastes work, and starting at `p*p` is the detail interviewers listen for.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 20`.',
          columns: ['p', 'p² < 20?', 'crossed off', 'still standing'],
          rows: [
            { note: 'Start with every number from 2 to 19 standing.', cells: ['–', '–', '–', '2–19'] },
            { note: '`2` is prime: cross off its multiples from 4.', cells: ['2', 'yes', '4 6 8 10 12 14 16 18', '2 3 5 7 9 11 13 15 17 19'], highlight: [2] },
            { note: '`3` is prime: from 9, only 9 and 15 are new.', cells: ['3', 'yes', '9 15', '2 3 5 7 11 13 17 19'], highlight: [2] },
            { note: '`4` is already crossed off, so skip it.', cells: ['4', 'yes', '–', 'unchanged'] },
            { note: '`5² = 25 ≥ 20`: stop. **8** primes remain.', cells: ['5', 'no', '–', '8 left'], highlight: [3] },
          ],
          pseudocode: code`
            prime ← [true] * n;  prime[0] ← prime[1] ← false
            for p ← 2 while p·p < n
                if prime[p]
                    for m ← p·p; m < n; m ← m + p
                        prime[m] ← false
            return count of true in prime
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int countPrimes(int n) {
                      if (n < 3) return 0;
                      vector<bool> prime(n, true);
                      prime[0] = prime[1] = false;
                      for (long long p = 2; p * p < n; p++) {
                          if (!prime[p]) continue;
                          for (long long m = p * p; m < n; m += p) prime[m] = false;
                      }
                      return count(prime.begin(), prime.end(), true);
                  }
              };
            `,
            java: code`
              class Solution {
                  public int countPrimes(int n) {
                      if (n < 3) return 0;
                      boolean[] composite = new boolean[n];
                      int count = 0;
                      for (int p = 2; p < n; p++) {
                          if (composite[p]) continue;
                          count++;
                          for (long m = (long) p * p; m < n; m += p) composite[(int) m] = true;
                      }
                      return count;
                  }
              }
            `,
            javascript: code`
              var countPrimes = function (n) {
                if (n < 3) return 0;
                const composite = new Uint8Array(n);
                let count = 0;
                for (let p = 2; p < n; p++) {
                  if (composite[p]) continue;
                  count++;
                  for (let m = p * p; m < n; m += p) composite[m] = 1;
                }
                return count;
              };
            `,
          },
          correctness: 'Every composite `m < n` has a prime factor `p ≤ √m`, and that prime crosses `m` off. A prime is never a multiple of a smaller prime, so it is never crossed off.',
          edgeCases: ['`n < 3` has no primes below it.', '`p * p` overflows 32 bits near `n = 5·10^6` only if `p` gets large, so use 64-bit arithmetic for it.', 'Count with a flag array; a list of primes costs more memory.'],
        },
      ],
    },
    {
      id: 'linear-sieve',
      name: 'Linear Sieve',
      badges: ['O(n) TIME'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each composite is crossed off exactly once.' },
      space: { value: 'O(n)', note: 'A flag array plus the list of primes found.' },
      strength: 'Truly linear: no number is crossed off twice.',
      bestFor: 'Follow-ups, or when you also need each number’s smallest prime factor.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Cross off each composite exactly once, by its **smallest** prime factor. Pair each `i` with the primes `p ≤ spf(i)`.',
          steps: [
            'Walk `i` from `2` to `n - 1`. If `i` is not crossed off, append it to `primes`.',
            'For each prime `p` in order, cross off `i * p` (stop once `i * p >= n`).',
            'If `p` divides `i`, stop: for larger primes `q`, `i * q` has smallest factor `p`, not `q`, so it will be crossed off later.',
            'The answer is `len(primes)`.',
          ],
          proTip: '**Assign each object a unique "owner".** Here every composite belongs to its smallest prime factor, which removes the duplicate work in Eratosthenes. The same idea gives smallest-prime-factor tables for fast factorisation.',
          pitfall: 'Leaving out the `i % p == 0` break. The output stays correct, but composites get crossed off many times and the O(n) guarantee is lost.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 20`.',
          columns: ['i', 'primes so far', 'crossed off', 'stop because'],
          rows: [
            { note: '2 is new.', cells: ['2', '2', '4', '2 | 2'], highlight: [1, 2] },
            { note: '3 is new.', cells: ['3', '2 3', '6 9', '3 | 3'], highlight: [1, 2] },
            { note: '4 was crossed off. It owns only 8; 12 belongs to 6·2.', cells: ['4', '2 3', '8', '2 | 4'], highlight: [2] },
            { note: '5 is new; `5·5 = 25` is too big.', cells: ['5', '2 3 5', '10 15', '25 ≥ 20'], highlight: [1, 2] },
            { note: '6 through 9 add 12, 14, 16 and 18. Final: **8** primes.', cells: ['6–19', '… 19', '12 14 16 18', '…'], highlight: [1] },
          ],
          pseudocode: code`
            composite ← [false] * n;  primes ← []
            for i in 2 .. n-1
                if not composite[i]: primes.append(i)
                for p in primes
                    if i·p ≥ n: break
                    composite[i·p] ← true
                    if i mod p = 0: break
            return len(primes)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int countPrimes(int n) {
                      vector<bool> composite(max(n, 2), false);
                      vector<int> primes;
                      for (int i = 2; i < n; i++) {
                          if (!composite[i]) primes.push_back(i);
                          for (int p : primes) {
                              if ((long long)i * p >= n) break;
                              composite[i * p] = true;
                              if (i % p == 0) break;
                          }
                      }
                      return primes.size();
                  }
              };
            `,
            java: code`
              class Solution {
                  public int countPrimes(int n) {
                      boolean[] composite = new boolean[Math.max(n, 2)];
                      int[] primes = new int[Math.max(n, 2)];
                      int count = 0;
                      for (int i = 2; i < n; i++) {
                          if (!composite[i]) primes[count++] = i;
                          for (int j = 0; j < count; j++) {
                              int p = primes[j];
                              if ((long) i * p >= n) break;
                              composite[i * p] = true;
                              if (i % p == 0) break;
                          }
                      }
                      return count;
                  }
              }
            `,
            javascript: code`
              var countPrimes = function (n) {
                const composite = new Uint8Array(Math.max(n, 2));
                const primes = [];
                for (let i = 2; i < n; i++) {
                  if (!composite[i]) primes.push(i);
                  for (const p of primes) {
                    if (i * p >= n) break;
                    composite[i * p] = 1;
                    if (i % p === 0) break;
                  }
                }
                return primes.length;
              };
            `,
          },
          correctness: 'Write a composite as `m = p·i`, where `p` is its smallest prime factor. When the loop reaches `i`, it walks the primes in order up to `p` without breaking early, because no smaller prime divides `i`, so it crosses `m` off. The break guarantees no larger prime crosses `m` off again.',
          edgeCases: ['`n < 3`: the loop does not run.', 'Allocate at least 2 slots so `n = 0` and `n = 1` are safe.', '`i * p` can exceed 32 bits only after the check, so compute it in 64 bits.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'sieve',
      headline: 'The sieve is the expected answer',
      body: 'Eratosthenes is short, near-linear and well known. Mention the linear sieve if asked for strictly O(n) or for smallest prime factors.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a sieve first', body: 'Any question about **all** primes up to `n` is a sieve question.' },
      { kind: 'optimize', title: 'Optimize from p·p', body: 'Start crossing off at `p*p` and stop the outer loop at `√n`. For memory, sieve odd numbers only or use a bitset.' },
      { kind: 'avoid', title: 'Avoid per-number primality tests', body: 'Trial division on 5 million numbers is billions of operations.' },
      { kind: 'watch', title: 'Watch "strictly less than"', body: '`countPrimes(13)` is 5, not 6: the bound itself is excluded.' },
    ],
  },
});
