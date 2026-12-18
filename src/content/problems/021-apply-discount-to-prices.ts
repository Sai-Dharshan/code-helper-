import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 21,
  slug: 'apply-discount-to-prices',
  title: 'Apply Discount to Prices',
  leetcodeNumber: 2288,
  leetcodeUrl: leetcodeUrl('apply-discount-to-prices'),
  difficulty: 'Medium',
  topics: ['string'],
  primaryTopic: 'string',

  statement: md`
    A \`sentence\` is a list of words separated by single spaces. A word is a **price** if it is a \`$\` followed by **one or more digits and nothing else**: \`"$100"\` and \`"$7"\` are prices, but \`"$"\`, \`"$1e5"\` and \`"5$"\` are not.

    Reduce every price by \`discount\` percent and write it with **exactly two decimal places**. Return the modified sentence; all other words stay the same.
  `,
  examples: [
    { input: 'sentence = "there are $1 $2 and 5$ candies in the shop", discount = 50', output: '"there are $0.50 $1.00 and 5$ candies in the shop"' },
    { input: 'sentence = "1 2 $3 4 $5 $6 7 8$ $9 $10$", discount = 100', output: '"1 2 $0.00 4 $0.00 $0.00 7 8$ $0.00 $10$"', explanation: '`$10$` ends with another `$`, so it is not a price.' },
  ],
  constraints: [
    '`1 <= sentence.length <= 10^5`',
    '`sentence` contains lowercase letters, digits, `\' \'` and `\'$\'`, with no leading, trailing or double spaces',
    'Prices have at most 10 digits',
    '`0 <= discount <= 100`',
  ],

  approaches: [
    {
      id: 'split-words',
      name: 'Split and Check Each Word',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each character is inspected a constant number of times.' },
      space: { value: 'O(n)', note: 'The list of words and the output.' },
      strength: 'Explicit validation and exact integer arithmetic, with no regex subtleties.',
      bestFor: 'Interviews and production.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Split into words. For each word that is `$` plus only digits, compute the discounted price in **integer cents** and format it.',
          steps: [
            'Split on `" "` (the input has single spaces only).',
            'A word is a price if `len > 1`, `word[0] == "$"` and `word[1:]` is all digits.',
            '`cents = price * (100 - discount)`. This is exact: the price is in dollars and the discount in percent.',
            'Format `"$" + cents / 100 + "." + two-digit cents % 100`, then join.',
          ],
          proTip: '**Do money in integer cents.** `price × (100 − d)` is already the answer in cents, so there is no floating-point rounding to worry about, even at 10 digits.',
          pitfall: 'Using floats: `price * (1 - d/100)` can give `0.6699999` and print `0.66` instead of `0.67`. A `$` alone or `$1a` must also stay untouched.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (`discount = 50`).',
          columns: ['word', 'price?', 'cents', 'output'],
          rows: [
            { note: 'Not a price.', cells: ['there', 'no', '–', 'there'] },
            { note: '`1 × 50 = 50` cents.', cells: ['$1', 'yes', '50', '$0.50'], highlight: [3] },
            { note: '`2 × 50 = 100` cents.', cells: ['$2', 'yes', '100', '$1.00'], highlight: [3] },
            { note: 'Does not start with `$`.', cells: ['5$', 'no', '–', '5$'] },
          ],
          pseudocode: code`
            for each word w in split(sentence, " ")
                if len(w) > 1 and w[0] = '$' and w[1:] all digits
                    cents ← int(w[1:]) · (100 - discount)
                    w ← "$" + (cents / 100) + "." + pad2(cents mod 100)
            return join(words, " ")
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string discountPrices(string sentence, int discount) {
                      stringstream in(sentence);
                      string word, out;
                      while (in >> word) {
                          bool price = word.size() > 1 && word[0] == '$' &&
                                       all_of(word.begin() + 1, word.end(), [](char c) { return isdigit(c); });
                          if (price) {
                              long long cents = stoll(word.substr(1)) * (100 - discount);
                              char buf[32];
                              snprintf(buf, sizeof buf, "$%lld.%02lld", cents / 100, cents % 100);
                              word = buf;
                          }
                          if (!out.empty()) out += ' ';
                          out += word;
                      }
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String discountPrices(String sentence, int discount) {
                      String[] words = sentence.split(" ");
                      for (int i = 0; i < words.length; i++) {
                          String w = words[i];
                          if (w.length() > 1 && w.charAt(0) == '$' && w.substring(1).chars().allMatch(Character::isDigit)) {
                              long cents = Long.parseLong(w.substring(1)) * (100 - discount);
                              words[i] = String.format("$%d.%02d", cents / 100, cents % 100);
                          }
                      }
                      return String.join(" ", words);
                  }
              }
            `,
            javascript: code`
              var discountPrices = function (sentence, discount) {
                return sentence
                  .split(' ')
                  .map((w) => {
                    if (w.length < 2 || w[0] !== '$' || !/^\d+$/.test(w.slice(1))) return w;
                    const cents = Number(w.slice(1)) * (100 - discount); // < 2^53, exact
                    return '$' + Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0');
                  })
                  .join(' ');
              };
            `,
          },
          correctness: 'The three checks are exactly the definition of a price. `price × (100 − d)` equals the discounted amount × 100, so integer division and remainder give the dollars and the two-digit cents exactly.',
          edgeCases: ['`"$"` alone is not a price.', 'A 10-digit price times 100 is about `10^12`, which needs 64-bit integers.', '`discount = 100` gives `$0.00`; `discount = 0` gives `$X.00`.'],
        },
      ],
    },
    {
      id: 'regex',
      name: 'Regex Replace',
      time: { value: 'O(n)', note: 'The regex engine scans the sentence once.' },
      space: { value: 'O(n)', note: 'The output string.' },
      strength: 'Declares what a price looks like in one pattern.',
      bestFor: 'Scripting, or when you are fluent with lookarounds.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Match whole words of the form `$` + digits, using lookarounds so the match is bounded by spaces or the ends of the string, and replace each one with its discounted value.',
          steps: [
            'Pattern: `(?<!\\S)\\$(\\d+)(?!\\S)`, which means "not preceded and not followed by a non-space".',
            'In the replacement callback, compute integer cents from group 1.',
            'Return the formatted price.',
          ],
          proTip: '**Use lookarounds for word boundaries that are not `\\b`.** `\\b` sits between a word character and a non-word character, and `$` is not a word character, so `\\b\\$` fails. `(?<!\\S)` and `(?!\\S)` express "surrounded by spaces".',
          pitfall: 'Writing `\\$\\d+` without boundaries: it also matches inside `$10$` and `a$5`, discounting words that are not prices.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2’s tail: `"8$ $9 $10$"` with `discount = 100`.',
          columns: ['candidate', 'preceded by space/start?', 'followed by space/end?', 'replaced'],
          rows: [
            { note: 'No digits follow the `$`.', cells: ['8$', '–', '–', 'no'] },
            { note: 'A proper price.', cells: ['$9', 'yes', 'yes', '$0.00'], highlight: [3] },
            { note: 'A `$` follows the digits, so the lookahead fails.', cells: ['$10$', 'yes', 'no', 'no'] },
          ],
          pseudocode: code`
            return regexReplace(sentence, (?<!\S)\$(\d+)(?!\S),
                                m ↦ format(int(m[1]) · (100 - discount)))
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string discountPrices(string sentence, int discount) {
                      // std::regex has no lookbehind, so capture the leading boundary instead
                      regex price(R"re((^| )\$(\d+)(?= |$))re");
                      string out;
                      auto last = sentence.cbegin();
                      for (sregex_iterator it(sentence.begin(), sentence.end(), price), end; it != end; ++it) {
                          const smatch& m = *it;
                          out.append(last, m[0].first);
                          long long cents = stoll(m[2].str()) * (100 - discount);
                          char buf[40];
                          snprintf(buf, sizeof buf, "%s$%lld.%02lld", m[1].str().c_str(), cents / 100, cents % 100);
                          out += buf;
                          last = m[0].second;
                      }
                      out.append(last, sentence.cend());
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String discountPrices(String sentence, int discount) {
                      java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?<!\\S)\\$(\\d+)(?!\\S)").matcher(sentence);
                      StringBuilder out = new StringBuilder();
                      while (m.find()) {
                          long cents = Long.parseLong(m.group(1)) * (100 - discount);
                          String price = String.format("$%d.%02d", cents / 100, cents % 100);
                          m.appendReplacement(out, java.util.regex.Matcher.quoteReplacement(price));
                      }
                      m.appendTail(out);
                      return out.toString();
                  }
              }
            `,
            javascript: code`
              var discountPrices = function (sentence, discount) {
                return sentence.replace(/(?<!\S)\$(\d+)(?!\S)/g, (_, digits) => {
                  const cents = Number(digits) * (100 - discount);
                  return '$' + Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0');
                });
              };
            `,
          },
          correctness: 'The lookarounds make the match exactly one whole word consisting of `$` and digits, which is the definition of a price. Everything outside the matches is copied unchanged.',
          edgeCases: ['C++ `std::regex` lacks lookbehind, so it captures `(^| )` and writes that back.', 'Java replacement strings treat `$` specially; `quoteReplacement` escapes it.', 'A price at the very start or end of the sentence still matches.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'split-words',
      headline: 'Split, validate, use integer cents',
      body: 'Splitting makes the "whole word only" rule trivial, and integer cents make the formatting exact. The regex works too, but its lookarounds and per-language quirks are where bugs creep in.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for word-level parsing', body: 'The input is guaranteed single-spaced, so `split(" ")` gives you the words directly.' },
      { kind: 'optimize', title: 'Optimize precision, not speed', body: 'Both are O(n). The real win is integer cents instead of floats.' },
      { kind: 'avoid', title: 'Avoid floating-point money', body: '`0.67` cannot be represented exactly; formatting a float can print the wrong cent.' },
      { kind: 'watch', title: 'Watch near-misses', body: '`$`, `$$`, `$1a`, `1$` and `$10$` must all stay unchanged.' },
    ],
  },
});
