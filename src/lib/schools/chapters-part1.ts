import { makeReadyChapter } from "./chapter-builder";
import type { SchoolChapter } from "./schema";

export const SCHOOL_CHAPTERS_PART1: readonly SchoolChapter[] = [
  makeReadyChapter(
    "math",
    "L1",
    1,
    "vectors-rates-and-probability",
    "Vectors, Slopes & Counting Uncertainty",
    "Learn how arrows, rates of change, and fair dice form the language of AI and Finance.",
    30,
    [],
    {
      whyItExists:
        "Machine learning models, option pricers, and physics simulators all speak one language: lists of numbers (vectors), how fast quantities change (derivatives/slopes), and how likely outcomes are (probability). Without these three ideas, neural networks and trading models look like magic black boxes.",
      prerequisitesText: [
        "Comfortable with basic arithmetic (+, -, ×, ÷), percentages, and fractions.",
        "No prior calculus or university linear algebra required — every symbol is defined here.",
      ],
      intuitionFromZero: {
        analogy:
          "Think of planning a hike: a vector is your GPS displacement (3 km East, 4 km North), the slope is how steep the trail is right under your boots, and probability is the 30% chance of rain in your forecast.",
        mentalModel:
          "Data point = arrow in space. Learning = nudging knobs down the slope. Risk = measuring spread around an expected average.",
        tinyExample:
          "If house A is [1200 sq ft, 2 beds] and house B is [1500 sq ft, 3 beds], their difference vector is [+300 sq ft, +1 bed].",
      },
      formalFoundations: {
        definitions: [
          { term: "Vector v", meaning: "An ordered list of numbers, written v = [v1, v2, ..., vd]." },
          { term: "Dot Product u · v", meaning: "Multiply matching entries and sum them: u1*v1 + u2*v2 + ..." },
          { term: "Euclidean Norm ||v||_2", meaning: "Straight-line length of vector v: sqrt(v1^2 + v2^2 + ...)." },
          { term: "Derivative f'(x)", meaning: "Instantaneous slope of curve f at x: how much f(x) changes per tiny step dx." },
          { term: "Probability P(A)", meaning: "Number from 0 (impossible) to 1 (certain) measuring how likely event A is." },
        ],
        invariants: [
          "Norms are never negative: ||v|| >= 0, and ||v|| = 0 only for the all-zero vector.",
          "Probabilities of all mutually exclusive outcomes always sum to 1.0.",
        ],
      },
      mathAndDerivation: {
        symbols: [
          { symbol: "u, v", meaning: "Two vectors of the same length d" },
          { symbol: "\\theta", meaning: "Angle between arrows u and v" },
          { symbol: "h", meaning: "A tiny step size (e.g. 0.000001) used to measure slope" },
        ],
        steps: [
          "Start with average slope between x and x+h: (f(x+h) - f(x)) / h.",
          "Shrink h toward 0 (or use symmetric central difference (f(x+h) - f(x-h)) / (2h)) for high accuracy.",
          "Measure alignment between two feature vectors via cosine: cos(theta) = (u · v) / (||u|| * ||v||).",
        ],
      },
      fullTheory: {
        summary:
          "Vectors let us pack any real-world object (an image, a user profile, a portfolio) into numbers. Dot products measure alignment, derivatives tell optimizers which way lowers error, and probability quantifies noise.",
        variants: ["L1 (Manhattan) norm = sum(|v_i|)", "L2 (Euclidean) norm = sqrt(sum(v_i^2))", "Symmetric central difference"],
        edgeCases: ["Zero-length vector gives division by zero in cosine similarity — always guard norm == 0.", "Extremely small h (< 1e-12) causes floating-point cancellation noise."],
        failureModes: ["Using unnormalized dot products when vector lengths differ wildly."],
      },
      visualLearning: {
        animationId: "gradient-descent-2d",
        staticFallback: "At w=8 on L(w)=(w-3)^2, slope is +10, so stepping left moves w -> 6.0 -> 4.8 -> 3.0.",
      },
      workedExamples: [
        {
          tier: "Beginner",
          title: "Length of a 2D Arrow",
          problem: "Find the straight-line length of v = [3, 4].",
          reasoning: ["Square each entry: 3^2 = 9 and 4^2 = 16.", "Add them: 9 + 16 = 25.", "Take square root: sqrt(25) = 5."],
          result: "||v||_2 = 5.0",
        },
        {
          tier: "Intermediate",
          title: "Numeric Slope Check",
          problem: "Approximate the slope of f(x) = x^2 at x = 3 using h = 0.001.",
          reasoning: ["f(3.001) = 9.006001, f(2.999) = 8.994001.", "Difference = 0.012.", "Divide by 2*h = 0.002 -> 6.0."],
          result: "Slope = 6.0 (matches exact 2*x = 6!)",
        },
        {
          tier: "Advanced",
          title: "Conditional Probability (Base Rate)",
          problem: "1% of emails are spam. A filter catches 90% of spam and flags 5% of normal emails. If flagged, what is P(Spam | Flagged)?",
          reasoning: ["Out of 1000 emails: 10 are spam (9 flagged), 990 are normal (~49.5 flagged).", "Total flagged = 58.5.", "9 / 58.5 = 0.1538 (15.4%)."],
          result: "P(Spam | Flagged) ≈ 15.4%",
        },
      ],
      fromScratchCode: {
        language: "python",
        title: "Pure Python Vector, Slope & Bayes",
        code: `import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

def norm_l2(v):
    return math.sqrt(dot(v, v))

def slope(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)

print("Length of [3, 4]:", norm_l2([3, 4]))
print("Slope of x^2 at x=3:", round(slope(lambda x: x**2, 3.0), 4))`,
        lineByLine: [
          "zip(u, v) pairs up matching elements from u and v.",
          "norm_l2 takes sqrt(sum of squares).",
          "slope uses central difference (f(x+h) - f(x-h)) / (2h) for precision.",
        ],
      },
      professionalCode: {
        language: "python",
        title: "Vectorized NumPy Implementation",
        code: `import numpy as np

u = np.array([3.0, 4.0])
v = np.array([6.0, 8.0])
cos_sim = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v))
print("Norm u:", np.linalg.norm(u), "Cosine similarity:", round(float(cos_sim), 4))`,
        notes: ["NumPy computes dot products in compiled C loops 50x–100x faster than Python for-loops."],
      },
      complexityAndPerformance: {
        time: "O(d) for dot product and norm on a d-dimensional vector.",
        space: "O(1) extra space for dot product; O(d) to store the vector.",
        stabilityAndCost: "Guard norm == 0 before dividing in cosine similarity; use h = 1e-6 for float64 central differences.",
      },
      mistakesAndDebugging: [
        { mistake: "Forgetting sqrt in L2 norm.", fix: "dot(v, v) is squared length; wrap with math.sqrt()." },
        { mistake: "Confusing P(A | B) with P(B | A).", fix: "Always count outcomes inside the conditioning group B." },
      ],
      practiceSet: [
        {
          id: "math-l1-p1",
          title: "Compute Dot Product",
          difficulty: "Easy",
          prompt: "Write `dot(u, v)` and verify `dot([1, 2, 3], [4, 5, 6]) == 32`.",
          language: "python",
          starterCode: "def dot(u, v):\n    # return sum of a*b\n    pass\n\nprint(dot([1, 2, 3], [4, 5, 6]))",
          solutionCode: "def dot(u, v):\n    return sum(a * b for a, b in zip(u, v))\n\nprint(dot([1, 2, 3], [4, 5, 6]))",
          tests: [{ id: "t1", label: "Dot check", pythonAssert: "assert dot([1, 2, 3], [4, 5, 6]) == 32" }],
        },
      ],
      advancedChallenge: {
        title: "Cosine Angle Finder",
        prompt: "Compute the angle in degrees between `[1, 0]` and `[1, 1]` using `math.acos` and `math.degrees`.",
        guidance: "Clamp cosine to `[-1.0, 1.0]` before calling `math.acos` to avoid domain errors from float rounding.",
      },
      assignment: {
        title: "Similarity Search Mini-Tool",
        requirements: ["Represent 4 movies as 3-feature vectors.", "Rank movies by cosine similarity to a user vector."],
        criteria: "Handles zero-norm vectors cleanly without crashing.",
      },
      miniProject: {
        title: "2D Hill-Climber & Probability Simulator",
        goal: "Build a Python script that simulates 10,000 dice rolls and finds the peak of `-((x-2)**2)` numerically.",
        deliverables: ["Working script with assertions", "Printed empirical vs theoretical averages"],
      },
      assessment: {
        quiz: [
          {
            id: "math-l1-q1",
            question: "What does a dot product of 0 between two non-zero vectors mean?",
            options: ["They are identical", "They point at a 90-degree angle", "One vector is negative", "The math failed"],
            correctIndex: 1,
            explanation: "cos(90°) = 0, so orthogonal (perpendicular) vectors have dot product 0.",
          },
        ],
        rubric: ["Correctly defines vector, slope, and conditional probability.", "Passes practice assertions without division-by-zero bugs."],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Linear Algebra and Its Applications", author: "David C. Lay", section: "Ch. 1 & Ch. 6" },
        { title: "Calculus: Early Transcendentals", author: "James Stewart", section: "Ch. 2 (Derivatives)" },
        { title: "Introduction to Probability", author: "Blitzstein & Hwang", section: "Ch. 1–2" },
      ],
    }
  ),

  makeReadyChapter(
    "python",
    "L1",
    1,
    "python-from-zero",
    "Python from Zero: Variables, Loops & Functions",
    "Build your first Python mental model: sticky-note variables, conditions, loops, and reusable functions.",
    25,
    [],
    {
      whyItExists:
        "Python is the universal glue of AI, data science, and quant research. Before using PyTorch or pandas, you need rock-solid command of variables, conditionals, loops, lists, dicts, and functions.",
      prerequisitesText: ["None — designed for complete beginners."],
      intuitionFromZero: {
        analogy: "Variables are sticky notes, `if/else` is a fork in a hiking trail, a `for` loop is checking every item in a shopping cart, and a `def` function is a saved recipe.",
        mentalModel: "Data -> Control Flow -> Reusable Functions.",
        tinyExample: "`scores = [80, 95, 70]` -> loop and count how many are `>= 80` -> `2`.",
      },
      formalFoundations: {
        definitions: [
          { term: "Binding (`x = 10`)", meaning: "Attaches name `x` to object `10`." },
          { term: "Iteration (`for x in seq`)", meaning: "Visits each item of a sequence one by one." },
          { term: "Function (`def f(x):`)", meaning: "Named reusable block taking inputs and returning an output." },
        ],
        invariants: ["Indentation (4 spaces) defines code blocks in Python.", "Functions without `return` give back `None`."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "O(n)", meaning: "Time proportional to number of items `n` in a loop" }],
        steps: ["A single loop over `n` items performs `n` steps -> O(n) time.", "Dictionary key lookup (`d[k]`) averages O(1) constant time via hashing."],
      },
      fullTheory: {
        summary: "Mastering Python primitives (`int`, `float`, `str`, `bool`), collections (`list`, `dict`, `set`, `tuple`), and pure functions eliminates 80% of beginner bugs.",
        variants: ["List comprehensions `[x*2 for x in nums]`", "Dictionary `.get(key, default)`"],
        edgeCases: ["Mutable default arguments like `def f(x=[]):` share the same list across calls — always use `None`."],
        failureModes: ["Using `==` on floats instead of `abs(a - b) < 1e-9`."],
      },
      visualLearning: {
        animationId: "python-variables-memory",
        staticFallback: "Assigning b = a points both names to int(42); a = a + 1 rebinds only a to int(43).",
      },
      workedExamples: [
        {
          tier: "Beginner",
          title: "Filter Passing Scores",
          problem: "Count scores >= 60 in `[45, 72, 88, 59, 60]`.",
          reasoning: ["Start count = 0.", "Check each score: 72, 88, and 60 pass."],
          result: "3",
        },
        {
          tier: "Intermediate",
          title: "Frequency Counter with Dict",
          problem: "Count word appearances in `['ai', 'ml', 'ai']`.",
          reasoning: ["Use `counts[w] = counts.get(w, 0) + 1`."],
          result: "`{'ai': 2, 'ml': 1}`",
        },
        {
          tier: "Advanced",
          title: "Safe File/JSON Parsing Helper",
          problem: "Write a function that safely divides two numbers without crashing on zero.",
          reasoning: ["Check `if b == 0: return None` before `a / b`."],
          result: "Returns float or None cleanly.",
        },
      ],
      fromScratchCode: {
        language: "python",
        title: "Manual Loop Frequency Counter",
        code: `words = ["temple", "katana", "temple", "scroll"]
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print("Word counts:", counts)`,
        lineByLine: ["`counts = {}` creates an empty dict.", "`.get(w, 0)` avoids KeyError on first sight."],
      },
      professionalCode: {
        language: "python",
        title: "Idiomatic collections.Counter & Comprehension",
        code: `from collections import Counter

words = ["temple", "katana", "temple", "scroll"]
counts = Counter(words)
top_words = [w for w, c in counts.items() if c >= 2]
print("Counts:", dict(counts), "| Repeated:", top_words)`,
        notes: ["`collections.Counter` is C-optimized and standard in NLP/ML tokenization."],
      },
      complexityAndPerformance: {
        time: "O(n) to build frequency dict; O(1) average lookup.",
        space: "O(k) where k is number of distinct keys.",
        stabilityAndCost: "Prefer sets (`x in seen`) over lists for membership tests (`O(1)` vs `O(n)`).",
      },
      mistakesAndDebugging: [
        { mistake: "Using `def add_item(x, items=[]):`.", fix: "Use `items=None` and `if items is None: items = []`." },
      ],
      practiceSet: [
        {
          id: "py-l1-p1",
          title: "Sum of Even Numbers",
          difficulty: "Easy",
          prompt: "Implement `sum_evens(nums)` returning the sum of even integers in `nums`.",
          language: "python",
          starterCode: "def sum_evens(nums):\n    pass\n\nprint(sum_evens([1, 2, 3, 4, 5, 6]))",
          solutionCode: "def sum_evens(nums):\n    return sum(x for x in nums if x % 2 == 0)\n\nprint(sum_evens([1, 2, 3, 4, 5, 6]))",
          tests: [{ id: "t1", label: "Evens check", pythonAssert: "assert sum_evens([1, 2, 3, 4, 5, 6]) == 12" }],
        },
      ],
      advancedChallenge: {
        title: "Two-Sum in O(n)",
        prompt: "Given `nums` and `target`, return indices `(i, j)` summing to `target` using a dict.",
        guidance: "Store `seen[val] = idx` and check if `target - val` is already in `seen`.",
      },
      assignment: {
        title: "Gradebook Analyzer",
        requirements: ["Read a list of `(name, score)` tuples.", "Compute average, top student, and pass count."],
        criteria: "Handles empty input gracefully.",
      },
      miniProject: {
        title: "CLI Expense Tracker",
        goal: "Summarize a list of expense dictionaries by category using dicts and functions.",
        deliverables: ["Category totals function", "Unit assertions"],
      },
      assessment: {
        quiz: [
          {
            id: "py-l1-q1",
            question: "Which Python structure gives O(1) average lookup by key?",
            options: ["list", "tuple", "dict", "str"],
            correctIndex: 2,
            explanation: "Dictionaries (and sets) use hash tables for O(1) average lookup.",
          },
        ],
        rubric: ["Uses pure functions without mutable default bugs.", "Passes all test cases."],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Think Python", author: "Allen B. Downey", section: "Ch. 1–11" },
        { title: "Python Crash Course", author: "Eric Matthes", section: "Part I" },
      ],
    }
  ),

  makeReadyChapter(
    "cpp-systems",
    "L1",
    1,
    "cpp-fundamentals",
    "C++ Fundamentals: Types, References & Fast I/O",
    "Learn how compiled C++ gives you direct speed and memory control for contests and low-latency systems.",
    25,
    [],
    {
      whyItExists:
        "When Python loops take 5 seconds, compiled C++ finishes in 0.02 seconds. C++ powers game engines, high-frequency trading order books, PyTorch's CUDA/C++ backend, and competitive programming.",
      prerequisitesText: ["Basic comfort with variables and loops (any language)."],
      intuitionFromZero: {
        analogy: "Python is like an interpreter translating live during a speech; C++ (`g++`) translates the entire book ahead of time into native CPU machine code.",
        mentalModel: "Source (.cpp) -> Compiler (g++) -> Native Binary -> Runs at CPU clock speed.",
        tinyExample: "`long long n = 1000000000000LL;` holds integers up to ~9e18 safely without overflow.",
      },
      formalFoundations: {
        definitions: [
          { term: "Static Typing", meaning: "Every variable declares its exact type (`int`, `long long`, `double`, `string`) at compile time." },
          { term: "Reference (`int& r = x`)", meaning: "An alias referring directly to `x`'s memory without copying." },
          { term: "std::vector<T>", meaning: "Dynamic, contiguous, cache-friendly array in modern C++." },
        ],
        invariants: ["Always use `long long` (64-bit) when products or sums can exceed 2.14×10^9."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "2^{31}-1", meaning: "Max 32-bit signed `int` ≈ 2.14 billion" }],
        steps: ["If `a = 10^5` and `b = 10^5`, `a * b = 10^{10} > 2^{31}-1` -> overflows `int`!", "Cast `1LL * a * b` or declare `long long` to use 64 bits (up to `9.22 * 10^{18}`)."],
      },
      fullTheory: {
        summary: "Modern C++ avoids raw `new`/`delete` in favor of `std::vector`, `std::string`, references (`const T&`), and fast `ios::sync_with_stdio(false)`.",
        variants: ["Pass big vectors by `const vector<int>&` to avoid O(n) accidental copies."],
        edgeCases: ["Using `int` instead of `long long` for large sums/products."],
        failureModes: ["Out-of-bounds `v[i]` causes Undefined Behavior instead of a clean Python IndexError."],
      },
      visualLearning: {
        animationId: "binary-search-bounds",
        staticFallback: "Contiguous `std::vector` elements sit side by side in CPU cache lines for rapid binary search.",
      },
      workedExamples: [
        {
          tier: "Beginner",
          title: "Fast Sum of N Numbers",
          problem: "Sum 10^5 numbers up to 10^9 each.",
          reasoning: ["Max sum = 10^{14}, which overflows 32-bit `int`.", "Use `long long total = 0;`."],
          result: "Exact 64-bit sum with zero overflow.",
        },
        {
          tier: "Intermediate",
          title: "Pass by Reference",
          problem: "Swap two variables inside a helper function.",
          reasoning: ["Take `(long long& a, long long& b)` so changes modify the caller's variables."],
          result: "Zero copy overhead.",
        },
        {
          tier: "Advanced",
          title: "Fast I/O in Contests",
          problem: "Read 500,000 integers in < 0.1s.",
          reasoning: ["Add `ios::sync_with_stdio(false); cin.tie(nullptr);` and use `'\\n'` instead of `endl`."],
          result: "10x faster stdin/stdout.",
        },
      ],
      fromScratchCode: {
        language: "cpp",
        title: "C++17 Vector & 64-bit Safe Arithmetic",
        code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    vector<long long> nums = {1000000000LL, 2000000000LL, 3000000000LL};
    long long sum = 0;
    for (long long x : nums) sum += x;
    cout << "64-bit sum = " << sum << "\\n";
    return 0;
}`,
        lineByLine: ["`long long` prevents overflow past 2.14e9.", "Range-for `for (long long x : nums)` iterates cleanly."],
      },
      professionalCode: {
        language: "cpp",
        title: "STL Algorithms & const Reference",
        code: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>
using namespace std;

int main() {
    vector<int> a = {5, 1, 9, 3};
    sort(a.begin(), a.end());
    long long total = accumulate(a.begin(), a.end(), 0LL);
    cout << "Min: " << a.front() << " Max: " << a.back() << " Sum: " << total << "\\n";
}`,
        notes: ["Always pass `0LL` to `std::accumulate` so accumulation uses 64-bit integers."],
      },
      complexityAndPerformance: {
        time: "O(n log n) for `std::sort`, O(n) for `accumulate`.",
        space: "O(n) contiguous heap memory.",
        stabilityAndCost: "Avoid `std::endl` inside loops — it forces an expensive OS flush every line.",
      },
      mistakesAndDebugging: [
        { mistake: "Writing `accumulate(a.begin(), a.end(), 0)` on `long long` values.", fix: "Use `0LL` as initial value." },
      ],
      practiceSet: [
        {
          id: "cpp-l1-p1",
          title: "64-bit Product",
          difficulty: "Easy",
          prompt: "Read two integers `a` and `b` up to `10^9` and print `a * b`.",
          language: "cpp",
          starterCode: "#include <iostream>\nusing namespace std;\nint main() {\n    long long a, b;\n    cin >> a >> b;\n    cout << (a * b) << '\\n';\n}",
          solutionCode: "#include <iostream>\nusing namespace std;\nint main() {\n    long long a, b;\n    cin >> a >> b;\n    cout << (a * b) << '\\n';\n}",
          tests: [{ id: "t1", label: "10^9 * 10^9", expectedOutput: "1000000000000000000" }],
        },
      ],
      advancedChallenge: {
        title: "Custom Comparator Sort",
        prompt: "Sort a vector of `(score, name)` pairs by descending score, breaking ties alphabetically.",
        guidance: "Use a lambda `[](const auto& a, const auto& b)` in `std::sort`.",
      },
      assignment: {
        title: "Prefix Sum Query Engine",
        requirements: ["Build a C++ program answering `Q` range-sum queries `[L, R]` in O(1) each."],
        criteria: "Zero integer overflow using `vector<long long>`.",
      },
      miniProject: {
        title: "Command-Line Micro-Benchmark",
        goal: "Time summing 10 million elements in C++ using `std::chrono::steady_clock`.",
        deliverables: ["Compiled C++ benchmark binary", "Reported nanoseconds per element"],
      },
      assessment: {
        quiz: [
          {
            id: "cpp-l1-q1",
            question: "Why should you avoid `std::endl` in tight C++ output loops?",
            options: ["It truncates strings", "It flushes the output buffer on every line, slowing I/O 10x", "It uses 32-bit ints", "It doesn't compile in C++17"],
            correctIndex: 1,
            explanation: "Use `'\\n'` instead of `std::endl` to buffer output efficiently.",
          },
        ],
        rubric: ["Uses `long long` safely", "Passes references cleanly"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "A Tour of C++", author: "Bjarne Stroustrup", section: "Ch. 1–4" },
        { title: "C++ Primer", author: "Lippman, Lajoie & Moo", section: "Ch. 1–3" },
      ],
    }
  ),

  makeReadyChapter(
    "dsa",
    "L1",
    1,
    "dsa-complexity-and-two-pointers",
    "Big-O Complexity, Hashing & Two Pointers",
    "Estimate algorithm speed before writing code and replace O(n^2) loops with O(n) patterns.",
    25,
    ["python-from-zero"],
    {
      whyItExists:
        "An O(n^2) nested loop finishes 1,000 items in 1 millisecond — and freezes for 3 hours on 100,000 items. Big-O analysis and two pointers let you scale from toy inputs to millions of records.",
      prerequisitesText: ["Loops, lists/arrays, and dictionaries/hash maps."],
      intuitionFromZero: {
        analogy: "Finding two cards in a sorted deck that sum to 15: instead of checking every pair (100+ checks), put one finger on the smallest card and one on the largest, and walk them inward!",
        mentalModel: "10^8 simple operations ≈ 1 second. O(n log n) handles n=10^5 easily; O(n^2) fails above n=10^4.",
        tinyExample: "`[1, 3, 4, 8, 12]`, target=11 -> `1+12=13` (too big, move right inward) -> `1+8=9` (too small, move left) -> `3+8=11`!",
      },
      formalFoundations: {
        definitions: [
          { term: "Big-O O(f(n))", meaning: "Worst-case growth rate of operations as input size n grows large." },
          { term: "Two Pointers", meaning: "Monotonic left `l` and right `r` indices moving at most n steps total." },
        ],
        invariants: ["In sorted two-sum, if `a[l] + a[r] > target`, `a[r]` cannot pair with anything >= `l`."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "T(n)", meaning: "Operation count for input size n" }],
        steps: ["Sum of pairs = n(n-1)/2 -> O(n^2).", "Each pointer step increments `l` or decrements `r`, at most `n` total steps -> O(n)."],
      },
      fullTheory: {
        summary: "Hashing trades O(n) memory for O(1) lookups on unsorted arrays; two pointers achieve O(1) extra memory on sorted arrays.",
        variants: ["Sliding window for contiguous subarrays", "Fast & slow pointers for cycle detection"],
        edgeCases: ["Empty array, single element, negative numbers (breaks naive positive-only sliding window!)."],
        failureModes: ["Applying two-pointer sum without sorting first."],
      },
      visualLearning: {
        animationId: "binary-search-bounds",
        staticFallback: "Left pointer l=0 and right pointer r=n-1 narrow the window monotonically.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Sorted Pair Sum", problem: "Find pair summing to 9 in `[1, 2, 4, 7, 11]`.", reasoning: ["1+11=12 > 9 -> r--", "1+7=8 < 9 -> l++", "2+7=9 -> found!"], result: "(1, 3)" },
        { tier: "Intermediate", title: "Remove Duplicates In-Place", problem: "Compact sorted `[1, 1, 2, 2, 3]`.", reasoning: ["Write pointer `w` tracks next unique slot."], result: "`[1, 2, 3]`" },
        { tier: "Advanced", title: "Max Sum Subarray of Size k", problem: "Find max sum of 3 consecutive items.", reasoning: ["Slide window: add incoming right element, subtract outgoing left element."], result: "O(n) time, O(1) space." },
      ],
      fromScratchCode: {
        language: "python",
        title: "O(n) Two Pointers Pair Sum",
        code: `def two_sum_sorted(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return (l, r)
        elif s < target:
            l += 1
        else:
            r -= 1
    return None

print("Pair indices for 11:", two_sum_sorted([1, 3, 4, 8, 12], 11))`,
        lineByLine: ["Start at opposite ends.", "Eliminate one impossible candidate each step."],
      },
      professionalCode: {
        language: "python",
        title: "Hash-Map Two Sum (Unsorted Arrays)",
        code: `def two_sum_hash(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if (target - x) in seen:
            return (seen[target - x], i)
        seen[x] = i
    return None

print("Unsorted pair for 9:", two_sum_hash([11, 2, 7, 15], 9))`,
        notes: ["Works in O(n) even when the array is unsorted."],
      },
      complexityAndPerformance: {
        time: "O(n) for both two pointers (sorted) and hash map.",
        space: "O(1) for two pointers; O(n) for hash map.",
        stabilityAndCost: "Check Python `set`/`dict` vs `list`: `x in my_list` inside a loop quietly turns O(n) into O(n^2)!",
      },
      mistakesAndDebugging: [
        { mistake: "Returning the same element twice (`l == r`).", fix: "Use strict `while l < r:`." },
      ],
      practiceSet: [
        {
          id: "dsa-l1-p1",
          title: "Sorted Two-Sum",
          difficulty: "Easy",
          prompt: "Implement `two_sum_sorted(nums, target)` returning `(l, r)` or `None`.",
          language: "python",
          starterCode: "def two_sum_sorted(nums, target):\n    pass\n\nprint(two_sum_sorted([1, 2, 4, 7], 6))",
          solutionCode: "def two_sum_sorted(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target: return (l, r)\n        if s < target: l += 1\n        else: r -= 1\n    return None\n\nprint(two_sum_sorted([1, 2, 4, 7], 6))",
          tests: [{ id: "t1", label: "Pair 6", pythonAssert: "assert two_sum_sorted([1, 2, 4, 7], 6) == (1, 2)" }],
        },
      ],
      advancedChallenge: {
        title: "Container With Most Water",
        prompt: "Given heights `h`, find `max((r - l) * min(h[l], h[r]))` in O(n).",
        guidance: "Always move the shorter wall inward — moving the taller wall can never increase area.",
      },
      assignment: {
        title: "Sliding Window Deduplicator",
        requirements: ["Find length of longest substring without repeating characters in O(n)."],
        criteria: "Handles empty string and unicode strings.",
      },
      miniProject: {
        title: "Runtime Complexity Benchmarker",
        goal: "Compare O(n^2) vs O(n) pair-sum runtime at n=100, 1000, 5000.",
        deliverables: ["Timing table printed via `time.perf_counter()`"],
      },
      assessment: {
        quiz: [
          {
            id: "dsa-l1-q1",
            question: "What is the time complexity of `for x in nums: if x in other_list:` when both lists have size n?",
            options: ["O(n)", "O(n log n)", "O(n^2)", "O(1)"],
            correctIndex: 2,
            explanation: "`in` on a Python list scans linearly in O(n), making the loop O(n^2).",
          },
        ],
        rubric: ["Identifies Big-O bottlenecks accurately", "Implements O(n) two-pointer pass cleanly"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "A Common-Sense Guide to Data Structures and Algorithms", author: "Jay Wengrow", section: "Ch. 3–8" },
        { title: "Grokking Algorithms", author: "Aditya Bhargava", section: "Ch. 1–2" },
      ],
    }
  ),

  makeReadyChapter(
    "cp",
    "L1",
    1,
    "cp-binary-search-cses",
    "Binary Search & Prefix Sums (CSES Foundations)",
    "Solve 10^9-scale search and range-sum problems in O(log n) and O(1) per query.",
    25,
    ["dsa-complexity-and-two-pointers"],
    {
      whyItExists:
        "Contest problems give 1-second limits on n <= 2×10^5 or search spaces up to 10^18. Prefix sums answer range totals in O(1), and binary search halves 10^18 possibilities in 60 steps.",
      prerequisitesText: ["Arrays, sorting, and Big-O estimation."],
      intuitionFromZero: {
        analogy: "Guessing a secret number 1..1,000,000,000: always guess the middle so each answer cuts the remaining range in half.",
        mentalModel: "Prefix Sum: `sum(L..R) = P[R+1] - P[L]`. Binary Search: monotonic `No..No..Yes..Yes` boundary.",
        tinyExample: "Sorted `[1, 3, 5, 7, 7, 9]`, first `>= 7` is at index `3`.",
      },
      formalFoundations: {
        definitions: [
          { term: "lower_bound(A, x)", meaning: "Smallest index `i` with `A[i] >= x` (or `len(A)` if none)." },
          { term: "Prefix Sum Array P", meaning: "`P[0]=0`, `P[i+1] = P[i] + A[i]`." },
        ],
        invariants: ["Maintain `[lo, hi]` such that every discarded element left of `lo` is strictly `< target`."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\lceil \\log_2 N \\rceil", meaning: "Maximum checks needed for range size N" }],
        steps: ["Each iteration cuts range N -> N/2.", "After k steps, size is N / 2^k <= 1 -> k <= log2(N)."],
      },
      fullTheory: {
        summary: "Binary search works on any monotonic boolean predicate `ok(x)`, not just arrays — including minimizing time/capacity in CSES problems.",
        variants: ["Lower bound (`>=`)", "Upper bound (`>`)", "Binary search on real numbers (100 fixed iterations)"],
        edgeCases: ["Empty array, target smaller than all elements, target larger than all elements."],
        failureModes: ["Using `mid = (lo + hi) / 2` in 32-bit C++ causing signed overflow."],
      },
      visualLearning: {
        animationId: "binary-search-bounds",
        staticFallback: "Watch lo, hi, mid converge to index 3 on [1, 3, 5, 7, 7, 9].",
      },
      workedExamples: [
        { tier: "Beginner", title: "First >= 7", problem: "Find first 7 in `[1,3,5,7,7,9]`.", reasoning: ["mid=2 (5<7) -> lo=3", "mid=4 (7>=7) -> ans=4, hi=3", "mid=3 (7>=7) -> ans=3, hi=2."], result: "Index 3" },
        { tier: "Intermediate", title: "Count Occurrences", problem: "Count 7s in O(log n).", reasoning: ["`upper_bound(7) - lower_bound(7)` = 5 - 3 = 2."], result: "2" },
        { tier: "Advanced", title: "CSES Factory Machines", problem: "3 machines [3,2,5], need 7 toys.", reasoning: ["Binary search T: at T=8, 8//3+8//2+8//5 = 7 >= 7; at T=7, 6 < 7."], result: "Minimum T = 8" },
      ],
      fromScratchCode: {
        language: "python",
        title: "Overflow-Safe lower_bound & CSES Helper",
        code: `def lower_bound(arr, target):
    lo, hi, ans = 0, len(arr) - 1, len(arr)
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] >= target:
            ans = mid
            hi = mid - 1
        else:
            lo = mid + 1
    return ans

print("First >= 7:", lower_bound([1, 3, 5, 7, 7, 9], 7))`,
        lineByLine: ["`ans` stores best candidate seen so far.", "`hi = mid - 1` keeps searching left for earlier matches."],
      },
      professionalCode: {
        language: "cpp",
        title: "C++17 STL lower_bound & upper_bound",
        code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> a = {1, 3, 5, 7, 7, 9};
    int cnt = upper_bound(a.begin(), a.end(), 7) - lower_bound(a.begin(), a.end(), 7);
    cout << "Count of 7: " << cnt << "\\n";
}`,
        notes: ["Never write binary search on `std::list` — only random-access containers give O(log n)."],
      },
      complexityAndPerformance: {
        time: "O(log n) per search; O(n log(max_ans)) for binary search on answer.",
        space: "O(1) extra space.",
        stabilityAndCost: "Check monotonic direction carefully; verify boundary `lo=0` or `hi=min(k)*t` so you never overflow.",
      },
      mistakesAndDebugging: [
        { mistake: "Infinite loop when `hi = mid` and `mid = (lo + hi) // 2`.", fix: "Use `ans` tracking + `hi = mid - 1` and `lo = mid + 1`." },
      ],
      practiceSet: [
        {
          id: "cp-l1-p1",
          title: "Lower Bound",
          difficulty: "Easy",
          prompt: "Return first index in sorted `arr` where `arr[i] >= target`, or `len(arr)`.",
          language: "python",
          starterCode: "def lower_bound(arr, target):\n    pass\n\nprint(lower_bound([1, 3, 5, 7, 7], 7))",
          solutionCode: "def lower_bound(arr, target):\n    lo, hi, ans = 0, len(arr)-1, len(arr)\n    while lo <= hi:\n        mid = lo + (hi - lo)//2\n        if arr[mid] >= target: ans = mid; hi = mid - 1\n        else: lo = mid + 1\n    return ans\n\nprint(lower_bound([1, 3, 5, 7, 7], 7))",
          tests: [{ id: "t1", label: "Duplicate 7", pythonAssert: "assert lower_bound([1, 3, 5, 7, 7], 7) == 3" }],
        },
      ],
      advancedChallenge: {
        title: "CSES Array Division",
        prompt: "Split array into `<= k` subarrays minimizing the maximum subarray sum.",
        guidance: "Binary search the max sum `M` from `max(a)` to `sum(a)`, greedily packing each subarray up to `M`.",
      },
      assignment: {
        title: "CSES Static Range Sum Queries + Concert Tickets",
        requirements: ["Implement prefix sums for O(1) range sums.", "Solve lower-bound ticket matching."],
        criteria: "Handles 200,000 elements under 1 second.",
      },
      miniProject: {
        title: "Monotonic Bisection Toolkit",
        goal: "Build reusable `first_true(lo, hi, pred)` helper tested on 3 problems.",
        deliverables: ["Generic predicate bisection function", "Unit tests"],
      },
      assessment: {
        quiz: [
          {
            id: "cp-l1-q1",
            question: "How many iterations does binary search need at most for N = 10^9?",
            options: ["10", "30", "1000", "10^6"],
            correctIndex: 1,
            explanation: "2^30 ≈ 1.07 × 10^9, so 30 comparisons always suffice.",
          },
        ],
        rubric: ["Zero off-by-one loops", "Correctly states O(log n) bound"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Competitive Programmer's Handbook", author: "Antti Laaksonen", section: "Ch. 3 & Ch. 9" },
        { title: "CSES Problem Set", author: "University of Helsinki", section: "Sorting and Searching" },
      ],
    }
  ),

  makeReadyChapter(
    "data-science",
    "L1",
    1,
    "data-literacy-and-cleaning",
    "Data Literacy, Cleaning & Leakage-Free EDA",
    "Turn messy raw tables into clean, trustworthy distributions and summaries without fooling yourself.",
    25,
    ["python-from-zero"],
    {
      whyItExists:
        "Real-world datasets arrive with missing values, duplicate rows, outliers, and sneaky timestamps. Cleaning and visualizing distributions properly prevents building accurate-looking models on broken data.",
      prerequisitesText: ["Python lists, dictionaries, and basic averages."],
      intuitionFromZero: {
        analogy: "Before cooking dinner, you wash and inspect every ingredient — one spoiled tomato ruins the pot. Exploratory Data Analysis (EDA) inspects your data before feeding it to ML.",
        mentalModel: "Mean gets pulled by outliers; Median stays calm. Standard deviation measures typical spread.",
        tinyExample: "Salaries `[40k, 45k, 50k, 1,000,000k]`: Mean is `283k` (misleading!), Median is `47.5k` (honest!).",
      },
      formalFoundations: {
        definitions: [
          { term: "Median", meaning: "Middle sorted value (50th percentile), robust to extreme outliers." },
          { term: "IQR (Interquartile Range)", meaning: "75th percentile minus 25th percentile (spread of middle 50%)." },
          { term: "Data Leakage", meaning: "Accidentally computing normalization or imputation stats using test-set rows." },
        ],
        invariants: ["Always split Train vs Test BEFORE computing means, medians, or scalers."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\mu, \\sigma", meaning: "Mean and standard deviation" }],
        steps: ["Z-score standardizes any feature: z = (x - mu_train) / sigma_train.", "Sample variance divides by (n - 1) to stay unbiased."],
      },
      fullTheory: {
        summary: "Good data science pairs numerical summaries (mean, median, IQR, missing%) with visual inspection (histograms, scatter plots) and strict train-only statistics.",
        variants: ["Median imputation vs indicator flags (`was_missing`)"],
        edgeCases: ["Empty columns, constant columns (`std == 0` -> divide-by-zero in Z-score)."],
        failureModes: ["Imputing missing values across the entire dataset before train/test split."],
      },
      visualLearning: {
        animationId: "python-variables-memory",
        staticFallback: "Compute train median first -> fill both train and test nulls with train median only.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Mean vs Median", problem: "Compare mean and median of `[10, 12, 14, 100]`.", reasoning: ["Mean = 136/4 = 34.0.", "Median = (12+14)/2 = 13.0."], result: "Median resists outlier 100." },
        { tier: "Intermediate", title: "Train-Only Imputation", problem: "Train=`[2, None, 6]`, Test=`[None, 10]`.", reasoning: ["Train mean = (2+6)/2 = 4.0.", "Fill both Train and Test `None` with 4.0."], result: "Zero leakage from Test." },
        { tier: "Advanced", title: "Standardization Guard", problem: "Standardize constant column `[5, 5, 5]`.", reasoning: ["std = 0 -> replace std=0 with 1.0 so output stays 0.0."], result: "Prevents NaN." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Pure Python Cleaning & Summary Stats",
        code: `raw = [42.0, None, 48.0, 50.0, 1000.0]
valid = sorted(x for x in raw if x is not None)
n = len(valid)
mean = sum(valid) / n
median = valid[n // 2] if n % 2 else 0.5 * (valid[n//2 - 1] + valid[n//2])
cleaned = [x if x is not None else median for x in raw]
print("Mean:", mean, "| Median:", median, "| Cleaned:", cleaned)`,
        lineByLine: ["Filter `None` before sorting.", "Median ignores the 1000.0 outlier when imputing."],
      },
      professionalCode: {
        language: "python",
        title: "NumPy Vectorized Summary & Z-Score",
        code: `import numpy as np

train = np.array([10.0, 20.0, 30.0])
test = np.array([25.0, 40.0])
mu, sd = train.mean(), train.std()
z_train = (train - mu) / (sd if sd > 0 else 1.0)
z_test = (test - mu) / (sd if sd > 0 else 1.0)
print("z_train:", np.round(z_train, 3).tolist(), "z_test:", np.round(z_test, 3).tolist())`,
        notes: ["Notice `test` is scaled using `train`'s `mu` and `sd`, never `test.mean()`."],
      },
      complexityAndPerformance: {
        time: "O(n log n) for median/IQR via sorting; O(n) for mean/std.",
        space: "O(n) to hold cleaned column.",
        stabilityAndCost: "Guard `std == 0` in standardization to prevent NaNs.",
      },
      mistakesAndDebugging: [
        { mistake: "Fitting scaler on full dataset before `train_test_split`.", fix: "Fit strictly on `X_train`, transform `X_val`/`X_test`." },
      ],
      practiceSet: [
        {
          id: "ds-l1-p1",
          title: "Median Imputer",
          difficulty: "Easy",
          prompt: "Fill `None` entries in `train` and `test` using `train`'s median only.",
          language: "python",
          starterCode: "def impute_median(train, test):\n    pass\n\nprint(impute_median([2, None, 6, 4], [None, 10]))",
          solutionCode: "def impute_median(train, test):\n    v = sorted(x for x in train if x is not None)\n    m = v[len(v)//2] if len(v)%2 else 0.5*(v[len(v)//2-1]+v[len(v)//2])\n    return ([x if x is not None else m for x in train], [x if x is not None else m for x in test])\n\nprint(impute_median([2, None, 6, 4], [None, 10]))",
          tests: [{ id: "t1", label: "No test leakage", pythonAssert: "tr, te = impute_median([2, None, 6, 4], [None, 100])\nassert tr == [2, 4, 6, 4] and te == [4, 100]" }],
        },
      ],
      advancedChallenge: {
        title: "IQR Outlier Detector",
        prompt: "Flag values outside `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]`.",
        guidance: "Compute 25th and 75th percentiles with `np.percentile`.",
      },
      assignment: {
        title: "Tabular Audit Script",
        requirements: ["Report missing %, mean, median, std, and min/max for a multi-column dict dataset."],
        criteria: "Zero crashes on missing or constant columns.",
      },
      miniProject: {
        title: "Leakage-Free Data Profiler",
        goal: "Build a Python profiler + matplotlib histogram generator for numeric columns.",
        deliverables: ["Histogram plot output", "JSON summary report"],
      },
      assessment: {
        quiz: [
          {
            id: "ds-l1-q1",
            question: "Why should missing values in test data be filled using the TRAIN median rather than the TEST median?",
            options: ["Test median is slower", "Using test statistics leaks future information into evaluation", "Python forbids it", "Medians only work on train data"],
            correctIndex: 1,
            explanation: "In production, you score one unseen sample at a time and don't know future test-batch statistics.",
          },
        ],
        rubric: ["Uses robust stats under outliers", "Strictly prevents train/test leakage"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Python for Data Analysis", author: "Wes McKinney", section: "Ch. 5–7" },
        { title: "Practical Statistics for Data Scientists", author: "Bruce, Bruce & Gedeck", section: "Ch. 1" },
      ],
    }
  ),
];
