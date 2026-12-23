import type { DsaPattern } from '../types';

export const DSA_PATTERNS_PART_A: DsaPattern[] = [
  {
    id: 'arrays',
    name: 'Arrays',
    category: 'Foundations',
    tagline: 'Contiguous memory mastery: in-place transforms, running invariants, and linear scans.',
    explanation: 'Array problems test how well you maintain invariants while traversing contiguous memory in O(1) random access. Many hard array problems reduce to tracking a running best value, partitioning indices in-place, or cancelling pairs (e.g., Kadane or Boyer-Moore).',
    howToIdentify: [
      'Input is a list/sequence where index order or contiguous subarrays matter.',
      'Constraints push for O(n) time and O(1) extra space (in-place modification).',
      'Problem asks for maximum/minimum subarray metric, rotation, or majority element.',
    ],
    whenToUse: [
      'Linear scan with running state outperforms nested loops.',
      'You can swap/overwrite elements using index pointers without losing unread data.',
    ],
    stepByStep: [
      'Clarify whether array order must be preserved and whether negative values exist.',
      'Write the brute-force O(n²) check to spot repeated work.',
      'Maintain a running state variable (maxEndingHere, candidate, writeIdx).',
      'Dry-run on empty, single-element, all-negative, and duplicate edge cases.',
    ],
    standardAlgorithm: `// Kadane's Algorithm — Maximum Subarray Sum
int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); ++i) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Two Pointers', 'Prefix Sum', 'Sliding Window'],
    questions: [
      {
        id: 'arr-1',
        title: 'Find Second Largest Element',
        difficulty: 'Beginner',
        statement: 'Given an integer array of size n, return the second largest distinct element, or -1 if none exists.',
        constraints: '1 ≤ n ≤ 10⁵, -10⁹ ≤ a[i] ≤ 10⁹',
        example: 'Input: [12, 35, 1, 10, 34, 1] → Output: 34',
        hints: ['Sorting takes O(n log n) — can you track two variables in one pass?', 'Handle duplicates explicitly so second != first.'],
        approach: 'Maintain largest and secondLargest initialized to LLONG_MIN. Update both carefully when a[i] > largest or (a[i] < largest && a[i] > secondLargest).',
        cppSolution: `long long secondLargest(const vector<int>& a) {
    long long first = LLONG_MIN, second = LLONG_MIN;
    for (int x : a) {
        if (x > first) { second = first; first = x; }
        else if (x < first && x > second) second = x;
    }
    return second == LLONG_MIN ? -1 : second;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Third Maximum Number', 'Largest Element in Array', 'Check if Array Is Sorted and Rotated'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'arr-2',
        title: 'Maximum Subarray Sum (Kadane)',
        difficulty: 'Intermediate',
        statement: 'Find the contiguous subarray with the largest sum and return that sum.',
        constraints: '1 ≤ n ≤ 10⁵, -10⁴ ≤ nums[i] ≤ 10⁴',
        example: 'Input: [-2, 1, -3, 4, -1, 2, 1, -5, 4] → Output: 6 ([4,-1,2,1])',
        hints: ['At index i, decide: extend previous subarray or start fresh at nums[i].', 'If all numbers are negative, best must still be the largest single element.'],
        approach: 'Track cur = max(nums[i], cur + nums[i]) and best = max(best, cur).',
        cppSolution: `int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); ++i) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Maximum Product Subarray', 'Maximum Sum Circular Subarray', 'Best Time to Buy and Sell Stock'],
        sourceNote: 'Classic algorithm (Jay Kadane, 1984)',
      },
      {
        id: 'arr-3',
        title: 'Next Lexicographical Permutation',
        difficulty: 'Advanced',
        statement: 'Rearrange numbers in-place into the lexicographically next greater permutation. If none exists, rearrange into ascending order.',
        constraints: '1 ≤ n ≤ 100',
        example: 'Input: [1, 2, 3] → Output: [1, 3, 2]',
        hints: ['Scan from right to find the first dip where a[i] < a[i+1].', 'Swap it with the smallest element to its right that is larger, then reverse the suffix.'],
        approach: 'Find pivot i from right with a[i] < a[i+1]. If found, swap with rightmost j > i where a[j] > a[i]. Reverse range [i+1, n-1].',
        cppSolution: `void nextPermutation(vector<int>& a) {
    int n = a.size(), i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) --i;
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) --j;
        swap(a[i], a[j]);
    }
    reverse(a.begin() + i + 1, a.end());
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Previous Permutation With One Swap', 'Permutations II', 'Next Greater Element III'],
        sourceNote: 'Classic Combinatorics Pattern',
      },
    ],
  },
  {
    id: 'strings',
    name: 'Strings',
    category: 'Foundations',
    tagline: 'Character frequency maps, rolling hashes, palindromes, and pattern matching.',
    explanation: 'String problems extend array techniques with bounded alphabets (26 lowercase or 128 ASCII), enabling O(1) space frequency arrays, palindrome expansion around centers, and linear-time pattern search (KMP/Z-algorithm).',
    howToIdentify: [
      'Keywords: anagram, palindrome, substring, prefix, suffix, pattern match.',
      'Lowercase English letters allow fixed int[26] frequency tables.',
    ],
    whenToUse: [
      'Comparing character multisets without sorting.',
      'Checking substring equality repeatedly via rolling hash or prefix function.',
    ],
    stepByStep: [
      'Determine character set (lowercase, ASCII, Unicode).',
      'Choose representation: frequency array, two pointers, or KMP LPS array.',
      'Be mindful of string concatenation cost inside loops — append in-place.',
    ],
    standardAlgorithm: `// KMP Longest Prefix-Suffix (LPS) builder
vector<int> buildLPS(const string& p) {
    int m = p.size();
    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (p[i] == p[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    return lps;
}`,
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    similarPatterns: ['Sliding Window', 'Hashing', 'Tries'],
    questions: [
      {
        id: 'str-1',
        title: 'Valid Anagram Check',
        difficulty: 'Beginner',
        statement: 'Return true if string t is an anagram of string s (lowercase English letters).',
        constraints: '1 ≤ |s|, |t| ≤ 10⁵',
        example: 'Input: s = "listen", t = "silent" → Output: true',
        hints: ['Early return if lengths differ.', 'Use a single int[26] array: increment for s, decrement for t.'],
        approach: 'Count differences in a 26-slot array and verify every slot equals 0.',
        cppSolution: `bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    int cnt[26] = {0};
    for (size_t i = 0; i < s.size(); ++i) {
        cnt[s[i] - 'a']++;
        cnt[t[i] - 'a']--;
    }
    for (int x : cnt) if (x != 0) return false;
    return true;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Group Anagrams', 'Find All Anagrams in a String', 'Ransom Note'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'str-2',
        title: 'Longest Palindromic Substring',
        difficulty: 'Intermediate',
        statement: 'Given string s, return the longest palindromic substring.',
        constraints: '1 ≤ |s| ≤ 1000',
        example: 'Input: "babad" → Output: "bab" (or "aba")',
        hints: ['Every palindrome mirrors around either 1 char (odd) or 2 chars (even).', 'Expand outward from each index.'],
        approach: 'Run expand(i, i) and expand(i, i+1) for every center i, tracking best start and length.',
        cppSolution: `string longestPalindrome(string s) {
    int n = s.size(), start = 0, maxLen = 1;
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) { --l; ++r; }
        if (r - l - 1 > maxLen) { start = l + 1; maxLen = r - l - 1; }
    };
    for (int i = 0; i < n; ++i) { expand(i, i); expand(i, i + 1); }
    return s.substr(start, maxLen);
}`,
        timeComplexity: 'O(n²)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Palindromic Substrings', 'Valid Palindrome II', 'Shortest Palindrome'],
        sourceNote: 'Classic Expand-Around-Center Pattern',
      },
      {
        id: 'str-3',
        title: 'Exact Substring Search (KMP)',
        difficulty: 'Advanced',
        statement: 'Return the starting indices of all occurrences of pattern p in text t in linear time.',
        constraints: '1 ≤ |t|, |p| ≤ 10⁵',
        example: 'Input: t = "ababa", p = "aba" → Output: [0, 2]',
        hints: ['When a mismatch happens at p[j], don’t rewind i in t.', 'Use LPS[j-1] to jump j to the longest matching border.'],
        approach: 'Precompute LPS for pattern p, then match against t in a single linear pass.',
        cppSolution: `vector<int> kmpSearch(const string& t, const string& p) {
    int n = t.size(), m = p.size();
    vector<int> lps(m, 0), ans;
    for (int i = 1, len = 0; i < m; ) {
        if (p[i] == p[len]) lps[i++] = ++len;
        else if (len) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < n; ) {
        if (t[i] == p[j]) { ++i; ++j; }
        if (j == m) { ans.push_back(i - j); j = lps[j - 1]; }
        else if (i < n && t[i] != p[j]) {
            if (j) j = lps[j - 1]; else ++i;
        }
    }
    return ans;
}`,
        timeComplexity: 'O(n + m)',
        spaceComplexity: 'O(m)',
        similarQuestions: ['Repeated String Match', 'Longest Happy Prefix', 'Shortest Palindrome'],
        sourceNote: 'Knuth–Morris–Pratt Algorithm',
      },
    ],
  },
  {
    id: 'two-pointers',
    name: 'Two Pointers',
    category: 'Linear Patterns',
    tagline: 'Coordinate two moving indices to collapse O(n²) scans into linear time.',
    explanation: 'Two pointers use monotonic movement — opposite ends closing inward on sorted data, or fast/slow pointers marching forward for compaction and cycle detection.',
    howToIdentify: [
      'Sorted array asking for a pair/triplet sum.',
      'In-place removal, deduplication, or partitioning.',
      'Palindrome checks or container/trapping water problems.',
    ],
    whenToUse: [
      'You can prove that moving one pointer discards impossible pairs safely.',
      'Extra hash map memory is disallowed (O(1) space).',
    ],
    stepByStep: [
      'Sort if order isn’t required and values dictate movement.',
      'Place left/right at ends (or slow/fast at start).',
      'Define the invariant and update rule per comparison.',
      'Skip duplicates carefully when unique tuples are requested.',
    ],
    standardAlgorithm: `// Converging Two Pointers on sorted array
pair<int,int> twoSumSorted(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {l, r};
        if (s < target) ++l;
        else --r;
    }
    return {-1, -1};
}`,
    timeComplexity: 'O(n) after sorting',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Sliding Window', 'Sorting', 'Linked Lists'],
    questions: [
      {
        id: 'tp-1',
        title: 'Move Zeroes to End',
        difficulty: 'Beginner',
        statement: 'Move all 0s to the end while keeping the relative order of non-zero elements in-place.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [0, 1, 0, 3, 12] → Output: [1, 3, 12, 0, 0]',
        hints: ['Use a write pointer for the next non-zero slot.', 'Swap non-zero elements into write and advance write.'],
        approach: 'Iterate fast from 0..n-1; whenever a[fast] != 0, swap with a[slow++].',
        cppSolution: `void moveZeroes(vector<int>& a) {
    int slow = 0;
    for (int fast = 0; fast < (int)a.size(); ++fast) {
        if (a[fast] != 0) swap(a[slow++], a[fast]);
    }
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Remove Duplicates from Sorted Array', 'Remove Element', 'Sort Colors'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'tp-2',
        title: 'Container With Most Water',
        difficulty: 'Intermediate',
        statement: 'Given vertical line heights, pick two lines forming the container that holds the most water.',
        constraints: '2 ≤ n ≤ 10⁵',
        example: 'Input: [1,8,6,2,5,4,8,3,7] → Output: 49',
        hints: ['Area = (r - l) * min(h[l], h[r]).', 'Moving the taller wall can only decrease width without raising the limiting height.'],
        approach: 'Start at ends; always advance the shorter line inward to seek a taller limiting wall.',
        cppSolution: `int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, (r - l) * min(h[l], h[r]));
        if (h[l] < h[r]) ++l; else --r;
    }
    return best;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Trapping Rain Water', 'Two Sum II', '3Sum'],
        sourceNote: 'Classic Greedy Two-Pointer Pattern',
      },
      {
        id: 'tp-3',
        title: 'Trapping Rain Water',
        difficulty: 'Advanced',
        statement: 'Compute how much rainwater is trapped between elevation bars of width 1.',
        constraints: '1 ≤ n ≤ 2×10⁴',
        example: 'Input: [0,1,0,2,1,0,1,3,2,1,2,1] → Output: 6',
        hints: ['Water at i = min(leftMax, rightMax) - h[i].', 'Track leftMax and rightMax with two pointers for O(1) space.'],
        approach: 'Process whichever side has smaller bar since its bounding max is already guaranteed smaller than the opposite side.',
        cppSolution: `int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, lMax = 0, rMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            lMax = max(lMax, h[l]);
            water += lMax - h[l++];
        } else {
            rMax = max(rMax, h[r]);
            water += rMax - h[r--];
        }
    }
    return water;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Container With Most Water', 'Pour Water', 'Trapping Rain Water II'],
        sourceNote: 'Classic Elevation Array Pattern',
      },
    ],
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window',
    category: 'Linear Patterns',
    tagline: 'Expand right, shrink left — maintain dynamic contiguous subarray invariants in O(n).',
    explanation: 'Sliding window avoids recomputing sums, counts, or frequencies for overlapping subarrays. Fixed windows shift by +1 each step; variable windows expand right until valid/invalid and shrink left while restoring the invariant.',
    howToIdentify: [
      'Prompt mentions contiguous subarray or substring.',
      'Asks for longest/shortest/count meeting a monotonic condition.',
    ],
    whenToUse: [
      'All values are non-negative (for sum constraints) or condition is based on frequencies/distinct count.',
    ],
    stepByStep: [
      'Initialize window state (sum, freq map, distinct counter) and left = 0.',
      'Expand right from 0 to n-1 and include a[right] in state.',
      'While window violates constraint (or satisfies it for minimum-length), shrink from left.',
      'Update best answer at the exact point the window invariant holds.',
    ],
    standardAlgorithm: `// Variable Sliding Window template
int longestValidWindow(const vector<int>& a, int k) {
    int l = 0, sum = 0, best = 0;
    for (int r = 0; r < (int)a.size(); ++r) {
        sum += a[r];
        while (sum > k && l <= r) sum -= a[l++];
        best = max(best, r - l + 1);
    }
    return best;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) or O(k)',
    similarPatterns: ['Two Pointers', 'Hashing', 'Prefix Sum'],
    questions: [
      {
        id: 'sw-1',
        title: 'Max Sum Subarray of Size K',
        difficulty: 'Beginner',
        statement: 'Return the maximum sum of any contiguous subarray of fixed size k.',
        constraints: '1 ≤ k ≤ n ≤ 10⁵',
        example: 'Input: [2, 1, 5, 1, 3, 2], k = 3 → Output: 9 ([5,1,3])',
        hints: ['Add incoming right element and subtract outgoing left element (r - k).'],
        approach: 'Maintain a running sum of length k.',
        cppSolution: `int maxSumK(const vector<int>& a, int k) {
    int sum = 0, best = INT_MIN;
    for (int r = 0; r < (int)a.size(); ++r) {
        sum += a[r];
        if (r >= k) sum -= a[r - k];
        if (r >= k - 1) best = max(best, sum);
    }
    return best;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Maximum Average Subarray I', 'Sliding Window Maximum', 'Diet Plan Performance'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'sw-2',
        title: 'Longest Substring Without Repeating Characters',
        difficulty: 'Intermediate',
        statement: 'Return the length of the longest substring with all unique characters.',
        constraints: '0 ≤ |s| ≤ 10⁵',
        example: 'Input: "abcabcbb" → Output: 3 ("abc")',
        hints: ['Store the last seen index of each character.', 'Jump left to max(left, last[c] + 1).'],
        approach: 'Keep an int last[128] initialized to -1 and update window start on repeats.',
        cppSolution: `int lengthOfLongestSubstring(string s) {
    vector<int> last(128, -1);
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        l = max(l, last[(unsigned char)s[r]] + 1);
        last[(unsigned char)s[r]] = r;
        best = max(best, r - l + 1);
    }
    return best;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Fruit Into Baskets', 'Longest Repeating Character Replacement', 'Subarrays with K Different Integers'],
        sourceNote: 'Classic Variable Window Pattern',
      },
      {
        id: 'sw-3',
        title: 'Minimum Window Substring',
        difficulty: 'Advanced',
        statement: 'Find the shortest substring of s that contains every character of t including multiplicities.',
        constraints: '1 ≤ |s|, |t| ≤ 10⁵',
        example: 'Input: s = "ADOBECODEBANC", t = "ABC" → Output: "BANC"',
        hints: ['Track need[128] and missing count.', 'Shrink left greedily whenever missing == 0.'],
        approach: 'Expand right decrementing needed chars; once missing == 0, record min length and shrink left until missing > 0.',
        cppSolution: `string minWindow(string s, string t) {
    vector<int> need(128, 0);
    for (char c : t) need[(unsigned char)c]++;
    int missing = t.size(), l = 0, bestL = 0, bestLen = INT_MAX;
    for (int r = 0; r < (int)s.size(); ++r) {
        if (need[(unsigned char)s[r]]-- > 0) --missing;
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            if (++need[(unsigned char)s[l++]] > 0) ++missing;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}`,
        timeComplexity: 'O(|s| + |t|)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Permutation in String', 'Find All Anagrams', 'Smallest Range Covering Elements'],
        sourceNote: 'Classic Minimum Window Pattern',
      },
    ],
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'Search & Order',
    tagline: 'Halve sorted arrays or monotonic answer spaces to achieve O(log n) precision.',
    explanation: 'Binary search applies far beyond sorted arrays: whenever a predicate feasible(mid) transitions monotonically from false→true (or true→false), you can binary search the answer directly.',
    howToIdentify: [
      'Sorted or rotated sorted input.',
      '"Minimize the maximum" or "Maximize the minimum" phrasing.',
      'Time target O(log n) or O(n log M).',
    ],
    whenToUse: [
      'Check function feasible(x) is easy to write in O(n) and monotonic in x.',
    ],
    stepByStep: [
      'Define exact search bounds [lo, hi] covering every valid answer.',
      'Use mid = lo + (hi - lo) / 2 to avoid integer overflow.',
      'Double check loop invariant so lo and hi strictly converge without infinite loop.',
    ],
    standardAlgorithm: `// First position where condition(mid) is true
int lowerBoundAnswer(int lo, int hi, function<bool(int)> ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    timeComplexity: 'O(log n) or O(n log R)',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Sorting', 'Two Pointers', 'Greedy Algorithms'],
    questions: [
      {
        id: 'bs-1',
        title: 'Classic Lower Bound Search',
        difficulty: 'Beginner',
        statement: 'Return the first index where a[i] ≥ target in a sorted array, or n if none exists.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [1, 2, 4, 4, 7], target = 4 → Output: 2',
        hints: ['Set hi = n so returning n works naturally.', 'Shrink hi = mid when a[mid] >= target.'],
        approach: 'Half-open range binary search [0, n).',
        cppSolution: `int lowerBoundIdx(const vector<int>& a, int target) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Search Insert Position', 'Find First and Last Position', 'First Bad Version'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'bs-2',
        title: 'Search in Rotated Sorted Array',
        difficulty: 'Intermediate',
        statement: 'Find target index in a distinct sorted array rotated at an unknown pivot, or -1.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [4,5,6,7,0,1,2], target = 0 → Output: 4',
        hints: ['At least one half ([lo..mid] or [mid..hi]) is always strictly sorted.', 'Test if target falls inside the sorted half.'],
        approach: 'Identify which half is sorted by comparing a[lo] <= a[mid], then narrow bounds cleanly.',
        cppSolution: `int searchRotated(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) {
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Find Minimum in Rotated Sorted Array', 'Search in Rotated Sorted Array II'],
        sourceNote: 'Classic Modified Binary Search',
      },
      {
        id: 'bs-3',
        title: 'Allocate Minimum Maximum Pages',
        difficulty: 'Advanced',
        statement: 'Split book page counts contiguously among m students to minimize the maximum pages assigned to any student.',
        constraints: '1 ≤ m ≤ n ≤ 10⁵',
        example: 'Input: pages = [12, 34, 67, 90], m = 2 → Output: 113',
        hints: ['Answer lies in [max(pages), sum(pages)].', 'Greedily pack books for a candidate limit mid and count students needed.'],
        approach: 'Binary search on the max-pages cap and validate greedily in O(n).',
        cppSolution: `long long allocatePages(const vector<int>& p, int m) {
    long long lo = *max_element(p.begin(), p.end());
    long long hi = accumulate(p.begin(), p.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cur = 0;
        int students = 1;
        for (int x : p) {
            if (cur + x > mid) { ++students; cur = x; }
            else cur += x;
        }
        if (students <= m) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
        timeComplexity: 'O(n log S)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Split Array Largest Sum', 'Capacity To Ship Packages', 'Aggressive Cows'],
        sourceNote: 'Binary Search on Answer Pattern',
      },
    ],
  },
  {
    id: 'sorting',
    name: 'Sorting',
    category: 'Search & Order',
    tagline: 'Merge intervals, custom comparators, cyclic sort, and divide-and-conquer counting.',
    explanation: 'Sorting unlocks greedy ordering, interval merging, duplicate discovery, and inversion counting via merge sort. Recognize when O(n log n) ordering simplifies an otherwise messy problem.',
    howToIdentify: [
      'Intervals/meetings overlap checks.',
      'Numbers guaranteed in range [1..n] (Cyclic Sort).',
      'Counting cross-boundary pairs (Merge Sort).',
    ],
    whenToUse: [
      'Problem can be solved in one pass once items are ordered by start time, end time, or custom comparator.',
    ],
    stepByStep: [
      'Pick comparator carefully (e.g., sort intervals by start, or strings by a+b > b+a).',
      'Process sorted sequence linearly maintaining merged/active state.',
      'Use cyclic swap for 1..n in-place placement in O(n) time, O(1) space.',
    ],
    standardAlgorithm: `// Merge Overlapping Intervals
vector<vector<int>> mergeIntervals(vector<vector<int>>& iv) {
    sort(iv.begin(), iv.end());
    vector<vector<int>> out;
    for (auto& cur : iv) {
        if (out.empty() || out.back()[1] < cur[0]) out.push_back(cur);
        else out.back()[1] = max(out.back()[1], cur[1]);
    }
    return out;
}`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    similarPatterns: ['Two Pointers', 'Greedy Algorithms', 'Binary Search'],
    questions: [
      {
        id: 'srt-1',
        title: 'Sort Colors (Dutch National Flag)',
        difficulty: 'Beginner',
        statement: 'Sort an array containing only 0, 1, and 2 in-place in a single pass.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [2,0,2,1,1,0] → Output: [0,0,1,1,2,2]',
        hints: ['Maintain 3 boundaries: low (0s), mid (scanner), high (2s).'],
        approach: 'Swap 0 with low (advance both), advance mid on 1, swap 2 with high (decrement high only).',
        cppSolution: `void sortColors(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) ++mid;
        else swap(a[mid], a[hi--]);
    }
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Partition Array', 'Wiggle Sort', 'Move Zeroes'],
        sourceNote: 'Edsger Dijkstra 3-Way Partition',
      },
      {
        id: 'srt-2',
        title: 'Merge Overlapping Intervals',
        difficulty: 'Intermediate',
        statement: 'Merge all overlapping closed intervals and return the disjoint result.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [[1,3],[2,6],[8,10],[15,18]] → Output: [[1,6],[8,10],[15,18]]',
        hints: ['Sort by start time first.', 'Merge if current start ≤ last merged end.'],
        approach: 'Sort ascending by start and extend the tail interval end whenever overlapping.',
        cppSolution: `vector<pair<int,int>> mergePairs(vector<pair<int,int>>& iv) {
    sort(iv.begin(), iv.end());
    vector<pair<int,int>> res;
    for (auto [s, e] : iv) {
        if (res.empty() || res.back().second < s) res.push_back({s, e});
        else res.back().second = max(res.back().second, e);
    }
    return res;
}`,
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Insert Interval', 'Meeting Rooms II', 'Non-overlapping Intervals'],
        sourceNote: 'Classic Interval Sorting Pattern',
      },
      {
        id: 'srt-3',
        title: 'Count Array Inversions',
        difficulty: 'Advanced',
        statement: 'Count pairs (i, j) with i < j and a[i] > a[j] using divide and conquer.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [2, 4, 1, 3, 5] → Output: 3',
        hints: ['During merge sort, when right[j] < left[i], every remaining element left[i..mid] forms an inversion.'],
        approach: 'Accumulate (mid - i + 1) inside the merge step.',
        cppSolution: `long long mergeCount(vector<int>& a, int l, int r) {
    if (l >= r) return 0;
    int mid = l + (r - l) / 2;
    long long inv = mergeCount(a, l, mid) + mergeCount(a, mid + 1, r);
    vector<int> tmp;
    int i = l, j = mid + 1;
    while (i <= mid && j <= r) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else { inv += (mid - i + 1); tmp.push_back(a[j++]); }
    }
    while (i <= mid) tmp.push_back(a[i++]);
    while (j <= r) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); ++k) a[l + k] = tmp[k];
    return inv;
}`,
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Reverse Pairs', 'Count of Smaller Numbers After Self'],
        sourceNote: 'Merge Sort Counting Pattern',
      },
    ],
  },
  {
    id: 'hashing',
    name: 'Hashing',
    category: 'Linear Patterns',
    tagline: 'Trade O(n) space for O(1) average lookup, grouping, and prefix-frequency matching.',
    explanation: 'Hash maps and hash sets convert "search for complement / previous state" from O(n) to O(1) average time. In C++, use unordered_map / unordered_set and consider custom hashes on adversarial inputs.',
    howToIdentify: [
      'Need fast complement lookup (e.g., target - x).',
      'Group items by canonical signature (sorted string, frequency tuple).',
      'Detect duplicates or track first/last seen index.',
    ],
    whenToUse: [
      'Sorting would break required indices or push time above O(n).',
    ],
    stepByStep: [
      'Decide key (value, prefix sum, canonical key) and value (index, count, bool).',
      'Check if key exists before inserting to avoid self-matching bugs.',
      'Be aware of worst-case hash collisions in competitive programming.',
    ],
    standardAlgorithm: `// Complement lookup pattern (Two Sum)
vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
    timeComplexity: 'O(n) average',
    spaceComplexity: 'O(n)',
    similarPatterns: ['Prefix Sum', 'Sliding Window', 'Strings'],
    questions: [
      {
        id: 'hsh-1',
        title: 'Two Sum Indices',
        difficulty: 'Beginner',
        statement: 'Return indices of two elements whose values sum to target.',
        constraints: '2 ≤ n ≤ 10⁵',
        example: 'Input: [2,7,11,15], target = 9 → Output: [0,1]',
        hints: ['Store seen value → index while scanning left to right.'],
        approach: 'Lookup target - nums[i] before inserting nums[i].',
        cppSolution: `vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int,int> idx;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (auto it = idx.find(target - a[i]); it != idx.end()) return {it->second, i};
        idx[a[i]] = i;
    }
    return {};
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['3Sum', '4Sum II', 'Subarray Sum Equals K'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'hsh-2',
        title: 'Group Anagrams Together',
        difficulty: 'Intermediate',
        statement: 'Group strings that are anagrams of each other.',
        constraints: '1 ≤ n ≤ 10⁴',
        example: 'Input: ["eat","tea","tan","ate","nat","bat"] → 3 groups',
        hints: ['Use sorted string or 26-count encoded key as hash map key.'],
        approach: 'Map sorted copy of each word to its group bucket.',
        cppSolution: `vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> mp;
    for (auto& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        mp[key].push_back(s);
    }
    vector<vector<string>> out;
    for (auto& [k, v] : mp) out.push_back(move(v));
    return out;
}`,
        timeComplexity: 'O(n · k log k)',
        spaceComplexity: 'O(n · k)',
        similarQuestions: ['Valid Anagram', 'Find Resultant Array After Removing Anagrams'],
        sourceNote: 'Canonical Signature Hashing',
      },
      {
        id: 'hsh-3',
        title: 'Longest Consecutive Sequence',
        difficulty: 'Advanced',
        statement: 'Find the length of the longest consecutive integer sequence in an unsorted array in O(n) time.',
        constraints: '0 ≤ n ≤ 10⁵',
        example: 'Input: [100, 4, 200, 1, 3, 2] → Output: 4 (1,2,3,4)',
        hints: ['Only start counting from x if (x - 1) is NOT in the hash set.'],
        approach: 'Put all numbers in unordered_set; expand upward only from true sequence heads so each element is visited at most twice.',
        cppSolution: `int longestConsecutive(const vector<int>& nums) {
    unordered_set<int> st(nums.begin(), nums.end());
    int best = 0;
    for (int x : st) {
        if (!st.count(x - 1)) {
            int cur = x;
            while (st.count(cur + 1)) ++cur;
            best = max(best, cur - x + 1);
        }
    }
    return best;
}`,
        timeComplexity: 'O(n) average',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Binary Tree Longest Consecutive Sequence', 'Array of Doubled Pairs'],
        sourceNote: 'Hash Set Head-Detection Pattern',
      },
    ],
  },
  {
    id: 'prefix-sum',
    name: 'Prefix Sum',
    category: 'Linear Patterns',
    tagline: 'Precompute cumulative totals to answer range queries and subarray counts in O(1).',
    explanation: 'Whenever a problem involves repeated subarray sums, XORs, or difference updates — especially with negative numbers where sliding window breaks — prefix sum + hash map delivers linear time.',
    howToIdentify: [
      'Subarray sum equals K with negative integers.',
      'Multiple static range sum queries [L..R].',
      'Balance index / equilibrium point / 2D submatrix sum.',
    ],
    whenToUse: [
      'Negative values invalidate sliding window monotonicity.',
      'You need O(1) range aggregation after O(n) preprocessing.',
    ],
    stepByStep: [
      'Define pref[0] = 0 and pref[i+1] = pref[i] + a[i].',
      'Range sum [l..r] = pref[r+1] - pref[l].',
      'For subarray count == K, map frequency of seen prefix sums and add freq[pref - k].',
    ],
    standardAlgorithm: `// Count subarrays with sum == k (supports negatives)
int subarraySum(const vector<int>& nums, int k) {
    unordered_map<long long, int> freq{{0, 1}};
    long long pref = 0;
    int ans = 0;
    for (int x : nums) {
        pref += x;
        if (freq.count(pref - k)) ans += freq[pref - k];
        freq[pref]++;
    }
    return ans;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    similarPatterns: ['Hashing', 'Arrays', 'Sliding Window'],
    questions: [
      {
        id: 'ps-1',
        title: 'Find Pivot / Equilibrium Index',
        difficulty: 'Beginner',
        statement: 'Find the leftmost index where sum of strictly left elements equals sum of strictly right elements.',
        constraints: '1 ≤ n ≤ 10⁴',
        example: 'Input: [1,7,3,6,5,6] → Output: 3',
        hints: ['Right sum = totalSum - leftSum - nums[i].'],
        approach: 'Compute total sum once, then sweep maintaining leftSum.',
        cppSolution: `int pivotIndex(const vector<int>& a) {
    long long total = accumulate(a.begin(), a.end(), 0LL), left = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (left == total - left - a[i]) return i;
        left += a[i];
    }
    return -1;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Find the Middle Index', 'Running Sum of 1d Array'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'ps-2',
        title: 'Subarray Sum Equals K',
        difficulty: 'Intermediate',
        statement: 'Count total contiguous subarrays whose elements sum to k (array may contain negatives).',
        constraints: '1 ≤ n ≤ 2×10⁴',
        example: 'Input: [1,1,1], k = 2 → Output: 2',
        hints: ['Initialize freq[0] = 1 before looping.', 'Add freq[currentPrefix - k] at every index.'],
        approach: 'Combine running prefix sum with frequency hash map.',
        cppSolution: `int subarraySum(const vector<int>& nums, int k) {
    unordered_map<long long, int> freq{{0, 1}};
    long long pref = 0;
    int ans = 0;
    for (int x : nums) {
        pref += x;
        if (auto it = freq.find(pref - k); it != freq.end()) ans += it->second;
        freq[pref]++;
    }
    return ans;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Subarray Sums Divisible by K', 'Contiguous Array', 'Count Number of Nice Subarrays'],
        sourceNote: 'Prefix Sum + Hash Map Pattern',
      },
      {
        id: 'ps-3',
        title: 'Product of Array Except Self',
        difficulty: 'Advanced',
        statement: 'Return answer[i] equal to product of all elements except nums[i] without using division in O(1) extra space.',
        constraints: '2 ≤ n ≤ 10⁵',
        example: 'Input: [1,2,3,4] → Output: [24,12,8,6]',
        hints: ['Pass 1 writes prefix product into output array.', 'Pass 2 multiplies by running suffix product from right.'],
        approach: 'Two-pass prefix/suffix accumulation directly in the output vector.',
        cppSolution: `vector<int> productExceptSelf(const vector<int>& a) {
    int n = a.size();
    vector<int> res(n, 1);
    for (int i = 1; i < n; ++i) res[i] = res[i - 1] * a[i - 1];
    int suf = 1;
    for (int i = n - 1; i >= 0; --i) {
        res[i] *= suf;
        suf *= a[i];
    }
    return res;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1) extra',
        similarQuestions: ['Maximum Product Subarray', 'Trapping Rain Water'],
        sourceNote: 'Prefix & Suffix Product Pattern',
      },
    ],
  },
  {
    id: 'recursion',
    name: 'Recursion',
    category: 'Trees & Search',
    tagline: 'Break problems into self-similar subproblems backed by a crisp base case.',
    explanation: 'Recursion models divide-and-conquer, exponentiation by squaring, tree traversals, and combinatorial generation. Trust the recursive leap of faith: assume the smaller subproblem returns the exact right result.',
    howToIdentify: [
      'Problem is naturally defined in terms of smaller copies (n → n/2 or n-1).',
      'Hierarchical structures: JSON, trees, expressions, fractals.',
    ],
    whenToUse: [
      'Iterative code would require managing an explicit complex call stack.',
    ],
    stepByStep: [
      'Write the smallest base case first to guarantee termination.',
      'Express f(n) strictly in terms of f(smaller).',
      'Watch stack depth (avoid unbounded recursion > 10⁵ frames).',
    ],
    standardAlgorithm: `// Fast Binary Exponentiation
long long modPow(long long base, long long exp, long long mod) {
    if (exp == 0) return 1;
    long long half = modPow(base, exp / 2, mod);
    long long res = (half * half) % mod;
    return (exp % 2) ? (res * (base % mod)) % mod : res;
}`,
    timeComplexity: 'O(log exp)',
    spaceComplexity: 'O(log exp) stack',
    similarPatterns: ['Backtracking', 'Dynamic Programming', 'Trees'],
    questions: [
      {
        id: 'rec-1',
        title: 'Power Function (Binary Exp)',
        difficulty: 'Beginner',
        statement: 'Compute base^exp efficiently using recursion.',
        constraints: '0 ≤ exp ≤ 10⁹',
        example: 'Input: 2^10 → Output: 1024',
        hints: ['Square the result of half exponent instead of calling twice.'],
        approach: 'Divide exponent by 2 each step.',
        cppSolution: `double fastPow(double x, long long n) {
    if (n == 0) return 1.0;
    if (n < 0) return 1.0 / fastPow(x, -n);
    double h = fastPow(x, n / 2);
    return (n % 2 == 0) ? h * h : h * h * x;
}`,
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(log n)',
        similarQuestions: ['Super Pow', 'Count Good Numbers'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'rec-2',
        title: 'Generate All Well-Formed Parentheses',
        difficulty: 'Intermediate',
        statement: 'Generate all valid strings with n pairs of balanced parentheses.',
        constraints: '1 ≤ n ≤ 8',
        example: 'Input: n = 2 → Output: ["(())","()()"]',
        hints: ['Only add "(" if open < n.', 'Only add ")" if close < open.'],
        approach: 'Recurse with open/close counters preserving validity at every prefix.',
        cppSolution: `void genParen(int n, int o, int c, string& cur, vector<string>& out) {
    if ((int)cur.size() == 2 * n) { out.push_back(cur); return; }
    if (o < n) { cur.push_back('('); genParen(n, o + 1, c, cur, out); cur.pop_back(); }
    if (c < o) { cur.push_back(')'); genParen(n, o, c + 1, cur, out); cur.pop_back(); }
}`,
        timeComplexity: 'O(C_n · n) Catalan',
        spaceComplexity: 'O(n) stack',
        similarQuestions: ['Letter Combinations', 'Valid Parentheses'],
        sourceNote: 'Classic Recursive Generation',
      },
      {
        id: 'rec-3',
        title: 'Tower of Hanoi Move Sequence',
        difficulty: 'Advanced',
        statement: 'Print the minimum move sequence transferring n disks from peg A to C using auxiliary peg B.',
        constraints: '1 ≤ n ≤ 16',
        example: 'Input: n = 2 → A→B, A→C, B→C',
        hints: ['Move n-1 disks A→B, move disk n A→C, move n-1 disks B→C.'],
        approach: 'Three-step recursive decomposition produces optimal 2^n - 1 moves.',
        cppSolution: `void hanoi(int n, char from, char aux, char to, vector<string>& moves) {
    if (n == 0) return;
    hanoi(n - 1, from, to, aux, moves);
    moves.push_back(string(1, from) + "->" + string(1, to));
    hanoi(n - 1, aux, from, to, moves);
}`,
        timeComplexity: 'O(2^n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['K-th Symbol in Grammar', 'Reverse Stack Recursively'],
        sourceNote: 'Classic Divide & Conquer',
      },
    ],
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    category: 'Trees & Search',
    tagline: 'Choose → Explore → Undo with smart pruning to search combinatorial spaces.',
    explanation: 'Backtracking explores decision trees depth-first, building candidates incrementally and reverting state (undo) upon returning so memory stays minimal. Pruning invalid branches early makes exponential problems tractable.',
    howToIdentify: [
      'Return ALL subsets, permutations, combinations, or valid board placements.',
      'Small input limits: n ≤ 15 or n ≤ 20.',
    ],
    whenToUse: [
      'You need every valid configuration rather than just a count or optimal value (where DP wins).',
    ],
    stepByStep: [
      'State the choice at each recursion level.',
      'Push choice into current path / mark used.',
      'Recurse to next decision index.',
      'Pop choice / unmark used cleanly.',
    ],
    standardAlgorithm: `// Backtracking Subsets Template
void dfs(int idx, vector<int>& nums, vector<int>& path, vector<vector<int>>& ans) {
    ans.push_back(path);
    for (int i = idx; i < (int)nums.size(); ++i) {
        path.push_back(nums[i]);
        dfs(i + 1, nums, path, ans);
        path.pop_back();
    }
}`,
    timeComplexity: 'O(n · 2^n) typical',
    spaceComplexity: 'O(n) stack',
    similarPatterns: ['Recursion', 'Graphs', 'Dynamic Programming'],
    questions: [
      {
        id: 'bt-1',
        title: 'All Subsets (Power Set)',
        difficulty: 'Beginner',
        statement: 'Return all possible subsets of an array of distinct integers.',
        constraints: '1 ≤ n ≤ 10',
        example: 'Input: [1,2] → Output: [[],[1],[2],[1,2]]',
        hints: ['At each call, record path immediately, then iterate forward from idx.'],
        approach: 'Standard index-advancing DFS backtracking.',
        cppSolution: `void subsetsDfs(int idx, const vector<int>& a, vector<int>& path, vector<vector<int>>& out) {
    out.push_back(path);
    for (int i = idx; i < (int)a.size(); ++i) {
        path.push_back(a[i]);
        subsetsDfs(i + 1, a, path, out);
        path.pop_back();
    }
}`,
        timeComplexity: 'O(n · 2^n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Subsets II', 'Combination Sum', 'Permutations'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'bt-2',
        title: 'Combination Sum (Reuse Allowed)',
        difficulty: 'Intermediate',
        statement: 'Find all unique combinations of candidates summing to target where each number may be reused.',
        constraints: '1 ≤ target ≤ 40',
        example: 'Input: [2,3,6,7], target = 7 → Output: [[2,2,3],[7]]',
        hints: ['Pass i (not i+1) when reusing an element.', 'Prune immediately if remaining < 0.'],
        approach: 'Sort candidates and break out of loop as soon as a[i] > rem.',
        cppSolution: `void combDfs(int idx, int rem, const vector<int>& a, vector<int>& cur, vector<vector<int>>& out) {
    if (rem == 0) { out.push_back(cur); return; }
    for (int i = idx; i < (int)a.size() && a[i] <= rem; ++i) {
        cur.push_back(a[i]);
        combDfs(i, rem - a[i], a, cur, out);
        cur.pop_back();
    }
}`,
        timeComplexity: 'Exponential (pruned)',
        spaceComplexity: 'O(target / minVal)',
        similarQuestions: ['Combination Sum II', 'Palindrome Partitioning'],
        sourceNote: 'Pruned Backtracking Pattern',
      },
      {
        id: 'bt-3',
        title: 'N-Queens Solver',
        difficulty: 'Advanced',
        statement: 'Place n queens on an n×n chessboard so no two attack each other; return all valid boards.',
        constraints: '1 ≤ n ≤ 9',
        example: 'Input: n = 4 → 2 distinct solutions',
        hints: ['Track columns, diag1 (r - c + n), and diag2 (r + c) in O(1) boolean arrays.'],
        approach: 'Place one queen per row using bit/bool conflict checks for instant pruning.',
        cppSolution: `void nQueens(int r, int n, vector<int>& col, vector<int>& d1, vector<int>& d2,
             vector<string>& board, vector<vector<string>>& ans) {
    if (r == n) { ans.push_back(board); return; }
    for (int c = 0; c < n; ++c) {
        if (col[c] || d1[r - c + n] || d2[r + c]) continue;
        col[c] = d1[r - c + n] = d2[r + c] = 1;
        board[r][c] = 'Q';
        nQueens(r + 1, n, col, d1, d2, board, ans);
        board[r][c] = '.';
        col[c] = d1[r - c + n] = d2[r + c] = 0;
    }
}`,
        timeComplexity: 'O(n!)',
        spaceComplexity: 'O(n²)',
        similarQuestions: ['Sudoku Solver', 'Rat in a Maze', 'Word Search'],
        sourceNote: 'Classic Constraint Satisfaction',
      },
    ],
  },
];
