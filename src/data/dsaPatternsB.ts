import type { DsaPattern } from '../types';

export const DSA_PATTERNS_PART_B: DsaPattern[] = [
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    category: 'Linear Structures',
    tagline: 'Dummy heads, fast/slow tortoise-hare pointers, and clean in-place rewiring.',
    explanation: 'Linked list mastery boils down to three reliable tools: a sentinel dummy node to eliminate head edge cases, fast/slow pointers for midpoints and cycles, and saving next before mutating pointers.',
    howToIdentify: ['Node struct with next pointer; O(1) extra space reversal, merge, or cycle detection.'],
    whenToUse: ['Dynamic pointer rewiring without copying nodes into arrays.'],
    stepByStep: ['Create ListNode dummy(0, head) whenever head may change.', 'Save nxt = cur->next before rewriting cur->next.', 'Draw pointer arrows for 0, 1, and 2 node edge cases.'],
    standardAlgorithm: `// In-place Linked List Reversal
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* nxt = head->next;
        head->next = prev;
        prev = head;
        head = nxt;
    }
    return prev;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Two Pointers', 'Stacks', 'Recursion'],
    questions: [
      {
        id: 'll-1',
        title: 'Reverse Singly Linked List',
        difficulty: 'Beginner',
        statement: 'Reverse a singly linked list in-place and return the new head.',
        constraints: '0 ≤ nodes ≤ 10⁴',
        example: '1→2→3→null ⇒ 3→2→1→null',
        hints: ['Use prev, cur, and next pointers.'],
        approach: 'Redirect each node’s next pointer to prev iteratively.',
        cppSolution: `ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Reverse Linked List II', 'Palindrome Linked List'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'll-2',
        title: 'Detect Cycle & Entry (Floyd)',
        difficulty: 'Intermediate',
        statement: 'Detect if a linked list has a cycle and return the entry node (or nullptr).',
        constraints: '0 ≤ nodes ≤ 10⁴',
        example: 'Tail connects to node index 1 → returns node 1',
        hints: ['Move slow by 1 and fast by 2 until they meet.', 'Reset one pointer to head and advance both by 1.'],
        approach: 'Floyd’s Tortoise & Hare cycle detection.',
        cppSolution: `ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) { slow = slow->next; fast = fast->next; }
            return slow;
        }
    }
    return nullptr;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Find the Duplicate Number', 'Happy Number', 'Middle of Linked List'],
        sourceNote: 'Floyd Cycle-Finding Algorithm',
      },
      {
        id: 'll-3',
        title: 'Reverse Nodes in K-Group',
        difficulty: 'Advanced',
        statement: 'Reverse every consecutive group of k nodes; leave final < k nodes intact.',
        constraints: '1 ≤ k ≤ n ≤ 5000',
        example: '1→2→3→4→5, k=2 ⇒ 2→1→4→3→5',
        hints: ['Verify k nodes remain before reversing a block.', 'Reconnect groupPrev->next and tail->next.'],
        approach: 'Use dummy node and iteratively flip complete k-node windows.',
        cppSolution: `ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0, head), *groupPrev = &dummy;
    while (true) {
        ListNode* kth = groupPrev;
        for (int i = 0; i < k && kth; ++i) kth = kth->next;
        if (!kth) break;
        ListNode *groupNext = kth->next, *prev = groupNext, *cur = groupPrev->next;
        while (cur != groupNext) {
            ListNode* tmp = cur->next;
            cur->next = prev;
            prev = cur;
            cur = tmp;
        }
        ListNode* newGroupPrev = groupPrev->next;
        groupPrev->next = kth;
        groupPrev = newGroupPrev;
    }
    return dummy.next;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Swap Nodes in Pairs', 'Rotate List'],
        sourceNote: 'Classic Pointer Rewiring Pattern',
      },
    ],
  },
  {
    id: 'stacks',
    name: 'Stacks',
    category: 'Linear Structures',
    tagline: 'LIFO matching and monotonic stacks for Next Greater / Histogram area problems.',
    explanation: 'Monotonic stacks keep indices in strictly increasing or decreasing value order. Every element is pushed once and popped at most once, turning O(n²) boundary lookups into O(n).',
    howToIdentify: ['Balanced brackets, undo/expression evaluation.', '"Next greater/smaller element to the left/right."'],
    whenToUse: ['You need the nearest taller or shorter bar for every position in one pass.'],
    stepByStep: ['Store indices (not just values) inside the monotonic stack.', 'Pop while stack top violates monotonic order and resolve popped item’s boundary.', 'Flush remaining items after loop or append a 0 sentinel.'],
    standardAlgorithm: `// Monotonic Decreasing Stack — Next Greater Element
vector<int> nextGreater(const vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && a[st.top()] < a[i]) {
            ans[st.top()] = a[i];
            st.pop();
        }
        st.push(i);
    }
    return ans;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    similarPatterns: ['Queues', 'Arrays', 'Recursion'],
    questions: [
      {
        id: 'stk-1',
        title: 'Valid Parentheses',
        difficulty: 'Beginner',
        statement: 'Check whether a string of (), {}, [] brackets is validly nested and closed.',
        constraints: '1 ≤ |s| ≤ 10⁵',
        example: 'Input: "({[]})" → Output: true',
        hints: ['Push opening brackets; on closing bracket check top matches.'],
        approach: 'Standard LIFO bracket matching stack.',
        cppSolution: `bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{'))
                return false;
        }
    }
    return st.empty();
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Min Stack', 'Evaluate Reverse Polish Notation'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'stk-2',
        title: 'Daily Temperatures',
        difficulty: 'Intermediate',
        statement: 'For each day, return how many days until a warmer temperature, or 0 if none.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [73,74,75,71,69,72,76,73] → Output: [1,1,4,2,1,1,0,0]',
        hints: ['Maintain a decreasing stack of day indices.'],
        approach: 'Pop cooler days when a warmer temp arrives and store i - prevIdx.',
        cppSolution: `vector<int> dailyTemperatures(const vector<int>& t) {
    vector<int> res(t.size(), 0);
    stack<int> st;
    for (int i = 0; i < (int)t.size(); ++i) {
        while (!st.empty() && t[i] > t[st.top()]) {
            res[st.top()] = i - st.top();
            st.pop();
        }
        st.push(i);
    }
    return res;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Online Stock Span', 'Next Greater Element II'],
        sourceNote: 'Monotonic Stack Pattern',
      },
      {
        id: 'stk-3',
        title: 'Largest Rectangle in Histogram',
        difficulty: 'Advanced',
        statement: 'Return the largest rectangular area formed by contiguous histogram bars.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [2,1,5,6,2,3] → Output: 10',
        hints: ['Append a virtual height 0 bar at index n to flush the stack.'],
        approach: 'Keep increasing heights stack; on pop, width = st.empty() ? i : i - st.top() - 1.',
        cppSolution: `int largestRectangleArea(const vector<int>& h) {
    int n = h.size(), best = 0;
    stack<int> st;
    for (int i = 0; i <= n; ++i) {
        int cur = (i == n) ? 0 : h[i];
        while (!st.empty() && h[st.top()] > cur) {
            int ht = h[st.top()]; st.pop();
            int w = st.empty() ? i : i - st.top() - 1;
            best = max(best, ht * w);
        }
        st.push(i);
    }
    return best;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Maximal Rectangle', 'Sum of Subarray Minimums'],
        sourceNote: 'Classic Monotonic Increasing Stack',
      },
    ],
  },
  {
    id: 'queues',
    name: 'Queues',
    category: 'Linear Structures',
    tagline: 'FIFO scheduling, monotonic deques, and level-by-level BFS frontiers.',
    explanation: 'Queues guarantee FIFO processing essential for shortest paths in unweighted graphs and stream buffering. Monotonic deques extend sliding windows to answer rolling min/max in O(n) total time.',
    howToIdentify: ['Level-order traversal, FIFO task queues, or sliding window maximum/minimum.'],
    whenToUse: ['Evicting outdated window elements from front while maintaining extrema at back.'],
    stepByStep: ['Store indices in a deque.', 'Pop expired indices from front (dq.front() <= i - k).', 'Pop weaker candidates from back before pushing i.'],
    standardAlgorithm: `// Monotonic Deque — Sliding Window Maximum
vector<int> maxSlidingWindow(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> ans;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(a[dq.front()]);
    }
    return ans;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    similarPatterns: ['Sliding Window', 'Stacks', 'Graphs'],
    questions: [
      {
        id: 'que-1',
        title: 'Implement Queue Using Two Stacks',
        difficulty: 'Beginner',
        statement: 'Support push, pop, peek, and empty using only two stacks in amortized O(1).',
        constraints: 'Up to 1000 operations',
        example: 'push(1), push(2), peek() → 1, pop() → 1',
        hints: ['Push always onto inStack; transfer to outStack only when outStack is empty.'],
        approach: 'Lazy reversal gives amortized O(1) per operation.',
        cppSolution: `struct MyQueue {
    stack<int> in, out;
    void push(int x) { in.push(x); }
    int peek() {
        if (out.empty()) while (!in.empty()) { out.push(in.top()); in.pop(); }
        return out.top();
    }
    int pop() { int v = peek(); out.pop(); return v; }
    bool empty() { return in.empty() && out.empty(); }
};`,
        timeComplexity: 'Amortized O(1)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Implement Stack using Queues', 'Design Circular Queue'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'que-2',
        title: 'Rotting Oranges (Multi-Source BFS)',
        difficulty: 'Intermediate',
        statement: 'Find minimum minutes until every fresh orange adjacent to a rotten one rots, or -1 if impossible.',
        constraints: '1 ≤ rows, cols ≤ 100',
        example: '[[2,1,1],[1,1,0],[0,1,1]] → Output: 4',
        hints: ['Push all initially rotten cells into the queue together at minute 0.'],
        approach: 'Level-by-level multi-source BFS tracking fresh count.',
        cppSolution: `int orangesRotting(vector<vector<int>>& g) {
    int m = g.size(), n = g[0].size(), fresh = 0, mins = 0;
    queue<pair<int,int>> q;
    for (int i = 0; i < m; ++i)
        for (int j = 0; j < n; ++j) {
            if (g[i][j] == 2) q.push({i, j});
            else if (g[i][j] == 1) ++fresh;
        }
    int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};
    while (!q.empty() && fresh > 0) {
        for (int sz = q.size(); sz > 0; --sz) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; ++d) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr>=0 && nc>=0 && nr<m && nc<n && g[nr][nc]==1) {
                    g[nr][nc] = 2; --fresh; q.push({nr, nc});
                }
            }
        }
        ++mins;
    }
    return fresh == 0 ? mins : -1;
}`,
        timeComplexity: 'O(m · n)',
        spaceComplexity: 'O(m · n)',
        similarQuestions: ['01 Matrix', 'Walls and Gates', 'Shortest Path in Binary Matrix'],
        sourceNote: 'Multi-Source BFS Queue Pattern',
      },
      {
        id: 'que-3',
        title: 'Sliding Window Maximum',
        difficulty: 'Advanced',
        statement: 'Return the max element inside every contiguous subarray of length k.',
        constraints: '1 ≤ k ≤ n ≤ 10⁵',
        example: 'Input: [1,3,-1,-3,5,3,6,7], k=3 → [3,3,5,5,6,7]',
        hints: ['Store indices in decreasing value order inside a deque.'],
        approach: 'Monotonic deque keeps the current maximum at dq.front().',
        cppSolution: `vector<int> maxSlidingWindow(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> out;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    return out;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(k)',
        similarQuestions: ['Constrained Subsequence Sum', 'Jump Game VI'],
        sourceNote: 'Classic Monotonic Deque Pattern',
      },
    ],
  },
  {
    id: 'trees',
    name: 'Trees',
    category: 'Hierarchical Structures',
    tagline: 'DFS post-order aggregation, level-order BFS, and Lowest Common Ancestor.',
    explanation: 'Most binary tree questions ask: "What information does a parent need from its left and right subtrees?" Solving bottom-up via post-order DFS handles heights, diameters, path sums, and balance checks in O(n).',
    howToIdentify: ['TreeNode with left/right children; hierarchical path/depth/subtree metric.'],
    whenToUse: ['Combine independent answers from left and right subtrees at each node.'],
    stepByStep: ['Write null base case.', 'Recursively solve left and right.', 'Update global answer if path bends through node; return single-branch value upward.'],
    standardAlgorithm: `// Post-order DFS height + diameter
int dfs(TreeNode* node, int& best) {
    if (!node) return 0;
    int l = dfs(node->left, best), r = dfs(node->right, best);
    best = max(best, l + r);
    return 1 + max(l, r);
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    similarPatterns: ['Binary Search Trees', 'Recursion', 'Graphs'],
    questions: [
      {
        id: 'tr-1',
        title: 'Maximum Depth of Binary Tree',
        difficulty: 'Beginner',
        statement: 'Return the number of nodes along the longest root-to-leaf path.',
        constraints: '0 ≤ nodes ≤ 10⁴',
        example: 'Tree [3,9,20,null,null,15,7] → Output: 3',
        hints: ['Empty tree has depth 0; otherwise 1 + max(left, right).'],
        approach: 'Direct DFS recurrence.',
        cppSolution: `int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        similarQuestions: ['Minimum Depth', 'Balanced Binary Tree'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'tr-2',
        title: 'Lowest Common Ancestor (LCA)',
        difficulty: 'Intermediate',
        statement: 'Return the lowest node in a binary tree having both p and q as descendants.',
        constraints: '2 ≤ nodes ≤ 10⁵',
        example: 'LCA(5, 1) under root 3 → Output: 3',
        hints: ['Return node if it matches null, p, or q.', 'If both left and right return non-null, current node is LCA.'],
        approach: 'Single-pass post-order propagation.',
        cppSolution: `TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* L = lca(root->left, p, q);
    TreeNode* R = lca(root->right, p, q);
    if (L && R) return root;
    return L ? L : R;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        similarQuestions: ['LCA of BST', 'Distance Between Two Nodes'],
        sourceNote: 'Classic Post-Order Tree Pattern',
      },
      {
        id: 'tr-3',
        title: 'Binary Tree Maximum Path Sum',
        difficulty: 'Advanced',
        statement: 'Find the maximum sum along any non-empty path between any two nodes in the tree.',
        constraints: '1 ≤ nodes ≤ 3×10⁴, negative values allowed',
        example: '[-10,9,20,null,null,15,7] → Output: 42 (15+20+7)',
        hints: ['Clamp negative child gains to 0: max(0, dfs(child)).'],
        approach: 'Update global best with node->val + l + r; return node->val + max(l, r) upward.',
        cppSolution: `int maxGain(TreeNode* node, int& best) {
    if (!node) return 0;
    int l = max(0, maxGain(node->left, best));
    int r = max(0, maxGain(node->right, best));
    best = max(best, node->val + l + r);
    return node->val + max(l, r);
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        similarQuestions: ['Diameter of Binary Tree', 'Path Sum III'],
        sourceNote: 'Global-Best Post-Order Pattern',
      },
    ],
  },
  {
    id: 'bst',
    name: 'Binary Search Trees',
    category: 'Hierarchical Structures',
    tagline: 'Exploit ordered left < root < right invariants and sorted inorder traversals.',
    explanation: 'A BST turns tree search into O(h) binary search and guarantees inorder traversal emits elements in sorted order. Always validate using (minBound, maxBound) ranges — not just immediate children!',
    howToIdentify: ['Sorted order queries (kth smallest, predecessor/successor), validation, range pruning.'],
    whenToUse: ['You can safely prune an entire subtree by comparing node->val with bounds.'],
    stepByStep: ['Check whether inorder traversal solves it cleanly.', 'Pass strict (lo, hi) long long bounds for validation.', 'Prune left/right branches whenever possible.'],
    standardAlgorithm: `// Validate BST with range bounds
bool valid(TreeNode* node, long long lo, long long hi) {
    if (!node) return true;
    if (node->val <= lo || node->val >= hi) return false;
    return valid(node->left, lo, node->val) && valid(node->right, node->val, hi);
}`,
    timeComplexity: 'O(h) search / O(n) validate',
    spaceComplexity: 'O(h)',
    similarPatterns: ['Trees', 'Binary Search', 'Recursion'],
    questions: [
      {
        id: 'bst-1',
        title: 'Search in a BST',
        difficulty: 'Beginner',
        statement: 'Return the subtree rooted at val in a BST, or nullptr if not found.',
        constraints: '1 ≤ nodes ≤ 5000',
        example: 'Search 2 in [4,2,7,1,3] → node(2)',
        hints: ['Go left if val < root->val, right if greater.'],
        approach: 'Iterative pointer walk uses O(1) extra space.',
        cppSolution: `TreeNode* searchBST(TreeNode* root, int val) {
    while (root && root->val != val) {
        root = (val < root->val) ? root->left : root->right;
    }
    return root;
}`,
        timeComplexity: 'O(h)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Insert into BST', 'Floor and Ceil in BST'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'bst-2',
        title: 'Validate Binary Search Tree',
        difficulty: 'Intermediate',
        statement: 'Verify every node strictly satisfies left subtree < node < right subtree.',
        constraints: '-2³¹ ≤ node.val ≤ 2³¹ - 1',
        example: '[5,1,4,null,null,3,6] → false',
        hints: ['Use LLONG_MIN and LLONG_MAX to prevent INT boundary overflow.'],
        approach: 'Top-down range clamping recursion.',
        cppSolution: `bool isValidBST(TreeNode* root, long long lo = LLONG_MIN, long long hi = LLONG_MAX) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValidBST(root->left, lo, root->val) && isValidBST(root->right, root->val, hi);
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        similarQuestions: ['Kth Smallest Element in a BST', 'Recover BST'],
        sourceNote: 'Range-Invariant Validation Pattern',
      },
      {
        id: 'bst-3',
        title: 'Delete Node in a BST',
        difficulty: 'Advanced',
        statement: 'Remove node with target key while preserving BST ordering.',
        constraints: '0 ≤ nodes ≤ 10⁴',
        example: 'Delete 3 from [5,3,6,2,4,null,7] → valid BST without 3',
        hints: ['If two children exist, replace value with inorder successor (min of right subtree) and delete successor.'],
        approach: 'Handle 0, 1, and 2 children cases cleanly recursively.',
        cppSolution: `TreeNode* deleteNode(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) root->left = deleteNode(root->left, key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        if (!root->left) return root->right;
        if (!root->right) return root->left;
        TreeNode* succ = root->right;
        while (succ->left) succ = succ->left;
        root->val = succ->val;
        root->right = deleteNode(root->right, succ->val);
    }
    return root;
}`,
        timeComplexity: 'O(h)',
        spaceComplexity: 'O(h)',
        similarQuestions: ['Inorder Successor in BST', 'Convert Sorted Array to BST'],
        sourceNote: 'Classic BST Structural Deletion',
      },
    ],
  },
  {
    id: 'heaps',
    name: 'Heaps',
    category: 'Priority & Selection',
    tagline: 'Top-K selection, k-way merging, and dual-heap streaming medians.',
    explanation: 'Priority queues maintain the min or max element in O(log n) updates and O(1) peek. For Top-K largest, keep a min-heap of size K so memory drops from O(n) to O(K).',
    howToIdentify: ['Keywords: kth largest/smallest, top k frequent, running median, merge k sorted.'],
    whenToUse: ['Repeatedly extracting the globally best/smallest dynamic candidate.'],
    stepByStep: ['Choose min-heap (`greater<>`) for Top-K largest, max-heap for Top-K smallest.', 'Bound heap size to K and pop when exceeded.'],
    standardAlgorithm: `// Top-K Largest using Min-Heap of size K
int kthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : a) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}`,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    similarPatterns: ['Greedy Algorithms', 'Sorting', 'Graphs'],
    questions: [
      {
        id: 'hp-1',
        title: 'Kth Largest Element in Array',
        difficulty: 'Beginner',
        statement: 'Return the kth largest element (1-indexed) without sorting the entire array.',
        constraints: '1 ≤ k ≤ n ≤ 10⁵',
        example: 'Input: [3,2,1,5,6,4], k = 2 → Output: 5',
        hints: ['Maintain a min-heap of capacity k.'],
        approach: 'Push every element, pop smallest when size > k; top is answer.',
        cppSolution: `int findKthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> minH;
    for (int x : a) {
        minH.push(x);
        if ((int)minH.size() > k) minH.pop();
    }
    return minH.top();
}`,
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)',
        similarQuestions: ['Top K Frequent Elements', 'K Closest Points to Origin'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'hp-2',
        title: 'Top K Frequent Elements',
        difficulty: 'Intermediate',
        statement: 'Return the k most frequent integers from an array.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [1,1,1,2,2,3], k = 2 → Output: [1,2]',
        hints: ['Count frequencies with unordered_map, then keep a size-k min-heap of {freq, val}.'],
        approach: 'Frequency map + bounded min-heap.',
        cppSolution: `vector<int> topKFrequent(const vector<int>& a, int k) {
    unordered_map<int,int> cnt;
    for (int x : a) cnt[x]++;
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    for (auto [v, f] : cnt) {
        pq.push({f, v});
        if ((int)pq.size() > k) pq.pop();
    }
    vector<int> res;
    while (!pq.empty()) { res.push_back(pq.top().second); pq.pop(); }
    return res;
}`,
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Sort Characters By Frequency', 'Task Scheduler'],
        sourceNote: 'Frequency + Min-Heap Pattern',
      },
      {
        id: 'hp-3',
        title: 'Find Median from Data Stream',
        difficulty: 'Advanced',
        statement: 'Design addNum(x) and findMedian() over a continuous stream of integers.',
        constraints: 'Up to 5×10⁴ calls',
        example: 'add(1), add(2) → 1.5; add(3) → 2.0',
        hints: ['Balance a max-heap (lower half) and min-heap (upper half) so sizes differ by at most 1.'],
        approach: 'Push to max-heap, move top to min-heap, rebalance back if min-heap is larger.',
        cppSolution: `struct MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
    void addNum(int x) {
        lo.push(x); hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    double findMedian() {
        return lo.size() > hi.size() ? lo.top() : (lo.top() + hi.top()) / 2.0;
    }
};`,
        timeComplexity: 'O(log n) add / O(1) query',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Sliding Window Median', 'IPO'],
        sourceNote: 'Classic Two-Heap Pattern',
      },
    ],
  },
  {
    id: 'graphs',
    name: 'Graphs',
    category: 'Networks & Paths',
    tagline: 'BFS/DFS traversals, topological sort, Union-Find, and Dijkstra shortest paths.',
    explanation: 'Graphs unify grids, networks, dependencies, and state transitions. Learn to pick the right tool fast: BFS (unweighted shortest path), DFS (components/cycles), Topo Sort (DAG dependencies), Union-Find (dynamic connectivity), Dijkstra (non-negative weighted shortest path).',
    howToIdentify: ['Nodes/edges, grid islands, prerequisites, network latency, connected components.'],
    whenToUse: ['Relationships can cycle or connect arbitrary pairs (not strictly hierarchical).'],
    stepByStep: ['Build adjacency list `vector<vector<int>> adj(n)`.', 'Always maintain `vis` (or `dist`) to avoid infinite loops.', 'Choose BFS, DFS, DSU, Kahn’s, or Dijkstra according to edge weights & goal.'],
    standardAlgorithm: `// Dijkstra Shortest Path (non-negative weights)
vector<long long> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
    vector<long long> dist(n, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
        }
    }
    return dist;
}`,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    similarPatterns: ['Queues', 'Heaps', 'Trees'],
    questions: [
      {
        id: 'gr-1',
        title: 'Number of Islands',
        difficulty: 'Beginner',
        statement: 'Count connected components of "1" (land) in a 2D binary grid.',
        constraints: '1 ≤ m, n ≤ 300',
        example: 'Standard 4-directional island grid → count = 3',
        hints: ['Flood-fill every unvisited "1" using DFS/BFS and mark as "0".'],
        approach: 'Scan grid; each new "1" increments answer and triggers DFS flood-fill.',
        cppSolution: `void flood(vector<vector<char>>& g, int r, int c) {
    if (r<0 || c<0 || r>=(int)g.size() || c>=(int)g[0].size() || g[r][c]!='1') return;
    g[r][c] = '0';
    flood(g, r+1, c); flood(g, r-1, c); flood(g, r, c+1); flood(g, r, c-1);
}
int numIslands(vector<vector<char>>& g) {
    int ans = 0;
    for (int i = 0; i < (int)g.size(); ++i)
        for (int j = 0; j < (int)g[0].size(); ++j)
            if (g[i][j] == '1') { ++ans; flood(g, i, j); }
    return ans;
}`,
        timeComplexity: 'O(m · n)',
        spaceComplexity: 'O(m · n)',
        similarQuestions: ['Max Area of Island', 'Flood Fill', 'Number of Provinces'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'gr-2',
        title: 'Course Schedule (Topological Sort)',
        difficulty: 'Intermediate',
        statement: 'Return true if all n courses can be completed given prerequisite pairs [a, b] (b before a).',
        constraints: '1 ≤ n ≤ 10⁴',
        example: 'n=2, [[1,0]] → true; [[1,0],[0,1]] → false',
        hints: ['Use Kahn’s algorithm with indegree counts.', 'Cycle exists iff processed count < n.'],
        approach: 'Queue zero-indegree nodes, peel outgoing edges, verify all n nodes visited.',
        cppSolution: `bool canFinish(int n, const vector<pair<int,int>>& prereq) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto [a, b] : prereq) { adj[b].push_back(a); indeg[a]++; }
    queue<int> q;
    for (int i = 0; i < n; ++i) if (indeg[i] == 0) q.push(i);
    int done = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop(); ++done;
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return done == n;
}`,
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
        similarQuestions: ['Course Schedule II', 'Alien Dictionary'],
        sourceNote: 'Kahn Topological Sort Pattern',
      },
      {
        id: 'gr-3',
        title: 'Network Delay Time (Dijkstra)',
        difficulty: 'Advanced',
        statement: 'Given directed weighted edges and start node k, find time until all n nodes receive a signal, or -1.',
        constraints: '1 ≤ n ≤ 100, non-negative weights',
        example: 'times=[[2,1,1],[2,3,1],[3,4,1]], n=4, k=2 → 2',
        hints: ['Answer is the maximum shortest path distance from k.'],
        approach: 'Run Dijkstra with a min-heap and return max dist (or -1 if any node stays INF).',
        cppSolution: `int networkDelayTime(const vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int,int>>> adj(n + 1);
    for (auto& e : times) adj[e[0]].push_back({e[1], e[2]});
    vector<int> dist(n + 1, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[k] = 0; pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    int ans = 0;
    for (int i = 1; i <= n; ++i) {
        if (dist[i] == INT_MAX) return -1;
        ans = max(ans, dist[i]);
    }
    return ans;
}`,
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
        similarQuestions: ['Path With Minimum Effort', 'Cheapest Flights Within K Stops'],
        sourceNote: 'Classic Weighted Shortest Path',
      },
    ],
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    category: 'Optimization',
    tagline: 'Spot optimal substructure + overlapping subproblems, then memoize or tabulate.',
    explanation: 'DP is systematic caching over a DAG of states. Start with a clean state definition ("what does dp[i][j] mean in plain English?"), derive the transition, initialize base cases, and optimize memory when only the previous row is needed.',
    howToIdentify: ['Maximize/minimize/count ways with overlapping choices.', 'Greedy fails on small counterexamples (e.g., coins [1,3,4], target 6).'],
    whenToUse: ['Future choices depend only on a compact state summary.'],
    stepByStep: ['Write recursive relation first.', 'Add memo table (top-down) to validate logic.', 'Convert to bottom-up loop order and compress dimensions if safe.'],
    standardAlgorithm: `// 0/1 Knapsack (1D space-optimized)
int knapsack(const vector<int>& wt, const vector<int>& val, int W) {
    vector<int> dp(W + 1, 0);
    for (int i = 0; i < (int)wt.size(); ++i) {
        for (int w = W; w >= wt[i]; --w) {
            dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
        }
    }
    return dp[W];
}`,
    timeComplexity: 'O(n · W)',
    spaceComplexity: 'O(W)',
    similarPatterns: ['Recursion', 'Backtracking', 'Greedy Algorithms'],
    questions: [
      {
        id: 'dp-1',
        title: 'Climbing Stairs / Fibonacci DP',
        difficulty: 'Beginner',
        statement: 'Count distinct ways to climb n steps taking 1 or 2 steps at a time.',
        constraints: '1 ≤ n ≤ 45',
        example: 'Input: n = 4 → Output: 5',
        hints: ['dp[i] = dp[i-1] + dp[i-2].'],
        approach: 'Rolling two-variable bottom-up DP.',
        cppSolution: `int climbStairs(int n) {
    int a = 1, b = 1;
    for (int i = 2; i <= n; ++i) { int c = a + b; a = b; b = c; }
    return b;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Min Cost Climbing Stairs', 'House Robber'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'dp-2',
        title: 'Coin Change (Minimum Coins)',
        difficulty: 'Intermediate',
        statement: 'Return minimum number of coins summing to amount, or -1 if impossible.',
        constraints: '0 ≤ amount ≤ 10⁴',
        example: 'coins = [1, 3, 4], amount = 6 → Output: 2 (3+3)',
        hints: ['Greedy picks 4+1+1 = 3 coins — DP finds 3+3 = 2.'],
        approach: 'Unbounded knapsack minimization over dp[0..amount].',
        cppSolution: `int coinChange(const vector<int>& coins, int amount) {
    const int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a)
        for (int c : coins)
            if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
        timeComplexity: 'O(amount · |coins|)',
        spaceComplexity: 'O(amount)',
        similarQuestions: ['Coin Change II', 'Perfect Squares', 'Word Break'],
        sourceNote: 'Classic Unbounded Knapsack DP',
      },
      {
        id: 'dp-3',
        title: 'Longest Common Subsequence (LCS)',
        difficulty: 'Advanced',
        statement: 'Return length of the longest subsequence common to strings a and b.',
        constraints: '1 ≤ |a|, |b| ≤ 1000',
        example: 'a = "abcde", b = "ace" → Output: 3 ("ace")',
        hints: ['If chars match: 1 + dp[i-1][j-1], else max(dp[i-1][j], dp[i][j-1]).'],
        approach: 'Classic 2D string DP table.',
        cppSolution: `int lcs(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; ++i)
        for (int j = 1; j <= n; ++j)
            dp[i][j] = (a[i-1] == b[j-1])
                ? 1 + dp[i-1][j-1]
                : max(dp[i-1][j], dp[i][j-1]);
    return dp[m][n];
}`,
        timeComplexity: 'O(m · n)',
        spaceComplexity: 'O(m · n)',
        similarQuestions: ['Edit Distance', 'Longest Palindromic Subsequence', 'Shortest Common Supersequence'],
        sourceNote: 'Classic 2D Sequence DP',
      },
    ],
  },
  {
    id: 'greedy',
    name: 'Greedy Algorithms',
    category: 'Optimization',
    tagline: 'Make the provably optimal local choice at every step without looking back.',
    explanation: 'Greedy algorithms shine when an exchange argument guarantees a local optimum leads to the global optimum — classic examples include interval scheduling by earliest end time, Huffman coding, and reachability jumps.',
    howToIdentify: ['Activity selection, minimum jumps, gas stations, deadlines/profits.'],
    whenToUse: ['After sorting, the locally best item never harms future optimal choices.'],
    stepByStep: ['Test your greedy rule against a tricky small counterexample first.', 'Sort by the true bottleneck criterion (often end time, not start time).', 'Track committed state cleanly in a single pass.'],
    standardAlgorithm: `// Activity Selection — max non-overlapping intervals
int maxActivities(vector<pair<int,int>>& iv) {
    sort(iv.begin(), iv.end(), [](auto& x, auto& y){ return x.second < y.second; });
    int count = 0, lastEnd = INT_MIN;
    for (auto [s, e] : iv) {
        if (s >= lastEnd) { ++count; lastEnd = e; }
    }
    return count;
}`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Sorting', 'Heaps', 'Dynamic Programming'],
    questions: [
      {
        id: 'grd-1',
        title: 'Assign Cookies',
        difficulty: 'Beginner',
        statement: 'Maximize satisfied children where cookie size s[j] must be ≥ greed factor g[i].',
        constraints: '1 ≤ n, m ≤ 3×10⁴',
        example: 'g=[1,2,3], s=[1,1] → Output: 1',
        hints: ['Sort both arrays and match smallest sufficient cookie to least greedy child.'],
        approach: 'Two-pointer greedy scan after sorting.',
        cppSolution: `int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end()); sort(s.begin(), s.end());
    int i = 0, j = 0;
    while (i < (int)g.size() && j < (int)s.size()) {
        if (s[j] >= g[i]) ++i;
        ++j;
    }
    return i;
}`,
        timeComplexity: 'O(n log n + m log m)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Boats to Save People', 'Lemonade Change'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'grd-2',
        title: 'Jump Game (Minimum Jumps)',
        difficulty: 'Intermediate',
        statement: 'Given max jump length at each index, return minimum jumps to reach the last index.',
        constraints: '1 ≤ n ≤ 10⁴',
        example: 'Input: [2,3,1,1,4] → Output: 2',
        hints: ['Treat each jump count as a BFS level [curEnd] tracking farthest reachable index.'],
        approach: 'Expand farthest as you scan; increment jumps when reaching curEnd.',
        cppSolution: `int jump(const vector<int>& a) {
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < (int)a.size() - 1; ++i) {
        far = max(far, i + a[i]);
        if (i == curEnd) { ++jumps; curEnd = far; }
    }
    return jumps;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Jump Game I', 'Minimum Number of Taps'],
        sourceNote: 'Greedy Reachability Window',
      },
      {
        id: 'grd-3',
        title: 'Gas Station Circuit',
        difficulty: 'Advanced',
        statement: 'Find the unique starting gas station index to complete a circular trip, or -1.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'gas=[1,2,3,4,5], cost=[3,4,5,1,2] → Output: 3',
        hints: ['If total gas < total cost, impossible.', 'If tank drops below 0 starting at start, no station in [start..i] can succeed.'],
        approach: 'Reset start = i + 1 whenever running tank becomes negative.',
        cppSolution: `int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); ++i) {
        int diff = gas[i] - cost[i];
        total += diff; tank += diff;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Candy', 'Job Sequencing Problem'],
        sourceNote: 'Classic Exchange-Argument Greedy',
      },
    ],
  },
  {
    id: 'bit-manipulation',
    name: 'Bit Manipulation',
    category: 'Low-Level Tricks',
    tagline: 'XOR cancellation, Brian Kernighan bit stripping, and compact bitmask states.',
    explanation: 'Bit operations execute in a single CPU cycle and eliminate auxiliary maps for parity, single-number finding, power-of-two checks, and small-N subset masks.',
    howToIdentify: ['"Every element appears twice except one."', 'Power of 2, subset bitmask (n ≤ 20), O(1) space requirement.'],
    whenToUse: ['XOR cancels duplicates (x ^ x = 0) or bits compress state into an integer.'],
    stepByStep: ['Memorize core identities: `x & (x - 1)` clears lowest set bit; `x & -x` isolates it.', 'Use unsigned or 64-bit shifts `(1LL << b)` to avoid UB.'],
    standardAlgorithm: `// Brian Kernighan's Set-Bit Count
int countSetBits(int x) {
    int cnt = 0;
    while (x > 0) { x &= (x - 1); ++cnt; }
    return cnt;
}`,
    timeComplexity: 'O(set bits)',
    spaceComplexity: 'O(1)',
    similarPatterns: ['Arrays', 'Dynamic Programming', 'Backtracking'],
    questions: [
      {
        id: 'bit-1',
        title: 'Single Number (XOR)',
        difficulty: 'Beginner',
        statement: 'Every element appears twice except one. Find the unique element in O(1) space.',
        constraints: '1 ≤ n ≤ 10⁵',
        example: 'Input: [4,1,2,1,2] → Output: 4',
        hints: ['a ^ a = 0 and a ^ 0 = a, XOR is commutative and associative.'],
        approach: 'XOR all values together.',
        cppSolution: `int singleNumber(const vector<int>& a) {
    int x = 0;
    for (int v : a) x ^= v;
    return x;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Missing Number', 'Single Number II'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'bit-2',
        title: 'Counting Bits for 0..N',
        difficulty: 'Intermediate',
        statement: 'Return an array ans where ans[i] is the number of 1-bits in binary representation of i.',
        constraints: '0 ≤ n ≤ 10⁵',
        example: 'Input: n = 5 → Output: [0,1,1,2,1,2]',
        hints: ['ans[i] = ans[i >> 1] + (i & 1).'],
        approach: 'DP over bit-shift recurrence.',
        cppSolution: `vector<int> countBits(int n) {
    vector<int> dp(n + 1, 0);
    for (int i = 1; i <= n; ++i) dp[i] = dp[i >> 1] + (i & 1);
    return dp;
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        similarQuestions: ['Number of 1 Bits', 'Reverse Bits'],
        sourceNote: 'Bitwise DP Recurrence',
      },
      {
        id: 'bit-3',
        title: 'Two Unique Numbers (XOR Partition)',
        difficulty: 'Advanced',
        statement: 'Every number appears twice except two distinct numbers. Find both in O(n) time, O(1) space.',
        constraints: '2 ≤ n ≤ 10⁵',
        example: 'Input: [1,2,1,3,2,5] → Output: [3,5]',
        hints: ['XOR all gives a ^ b. Isolate any differing bit with lowbit = xr & (-xr).'],
        approach: 'Partition array into two buckets based on lowbit and XOR each bucket separately.',
        cppSolution: `vector<int> singleNumberIII(const vector<int>& a) {
    unsigned int xr = 0;
    for (int v : a) xr ^= (unsigned int)v;
    unsigned int diff = xr & (~xr + 1u);
    int x = 0, y = 0;
    for (int v : a) {
        if ((unsigned int)v & diff) x ^= v;
        else y ^= v;
    }
    return {x, y};
}`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        similarQuestions: ['Maximum XOR of Two Numbers', 'Bitwise AND of Numbers Range'],
        sourceNote: 'Classic XOR Bit-Splitting Pattern',
      },
    ],
  },
  {
    id: 'tries',
    name: 'Tries',
    category: 'Strings & Prefix Trees',
    tagline: 'Prefix-sharing trees for autocomplete, dictionary lookup, and max-XOR queries.',
    explanation: 'A Trie stores strings character by character so prefix queries run in O(L) regardless of how many thousands of words are stored. Binary Tries apply the exact same idea over 32-bit integers to maximize XOR pairs.',
    howToIdentify: ['Autocomplete, spell check, word search over huge dictionary, max XOR pair.'],
    whenToUse: ['Multiple prefix checks or word-by-word DFS pruning (Word Search II).'],
    stepByStep: ['Define TrieNode with `TrieNode* child[26]` and `bool isEnd`.', 'Insert/search character by character in O(word length).', 'Combine with DFS backtracking to prune dead grid branches instantly.'],
    standardAlgorithm: `// Standard Prefix Trie Node
struct TrieNode {
    TrieNode* child[26] = {};
    bool isEnd = false;
};
void insert(TrieNode* root, const string& w) {
    TrieNode* cur = root;
    for (char c : w) {
        int idx = c - 'a';
        if (!cur->child[idx]) cur->child[idx] = new TrieNode();
        cur = cur->child[idx];
    }
    cur->isEnd = true;
}`,
    timeComplexity: 'O(L) per insert/query',
    spaceComplexity: 'O(total chars × 26)',
    similarPatterns: ['Strings', 'Backtracking', 'Bit Manipulation'],
    questions: [
      {
        id: 'tri-1',
        title: 'Implement Prefix Trie',
        difficulty: 'Beginner',
        statement: 'Support insert(word), search(word), and startsWith(prefix) in O(L) time.',
        constraints: 'Lowercase English letters',
        example: 'insert("wave"), search("wave") → true, startsWith("wa") → true',
        hints: ['Share one helper walk(s) returning TrieNode* or nullptr.'],
        approach: 'Clean 26-pointer node array.',
        cppSolution: `class Trie {
    struct Node { Node* next[26] = {}; bool end = false; };
    Node* root = new Node();
    Node* walk(const string& s) {
        Node* c = root;
        for (char ch : s) { c = c->next[ch - 'a']; if (!c) return nullptr; }
        return c;
    }
public:
    void insert(const string& w) {
        Node* c = root;
        for (char ch : w) {
            if (!c->next[ch - 'a']) c->next[ch - 'a'] = new Node();
            c = c->next[ch - 'a'];
        }
        c->end = true;
    }
    bool search(const string& w) { Node* n = walk(w); return n && n->end; }
    bool startsWith(const string& p) { return walk(p) != nullptr; }
};`,
        timeComplexity: 'O(L)',
        spaceComplexity: 'O(total chars)',
        similarQuestions: ['Design Add and Search Words', 'Replace Words'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'tri-2',
        title: 'Longest Common Prefix via Trie',
        difficulty: 'Intermediate',
        statement: 'Find the longest shared prefix across all strings inserted into a Trie.',
        constraints: '1 ≤ words ≤ 10⁴',
        example: '["flower","flow","flight"] → Output: "fl"',
        hints: ['Walk down from root while current node has exactly 1 child and is not an end-of-word.'],
        approach: 'Single-child non-terminal walk terminates at exact divergence point.',
        cppSolution: `string trieLcp(Node* root) {
    string res;
    Node* cur = root;
    while (cur && !cur->end) {
        int cnt = 0, idx = -1;
        for (int i = 0; i < 26; ++i) if (cur->next[i]) { ++cnt; idx = i; }
        if (cnt != 1) break;
        res.push_back('a' + idx);
        cur = cur->next[idx];
    }
    return res;
}`,
        timeComplexity: 'O(total chars)',
        spaceComplexity: 'O(total chars)',
        similarQuestions: ['Implement Trie II', 'Map Sum Pairs'],
        sourceNote: 'AMXWAVE Original Practice Problem',
      },
      {
        id: 'tri-3',
        title: 'Maximum XOR of Two Numbers',
        difficulty: 'Advanced',
        statement: 'Find max(nums[i] ^ nums[j]) over all pairs in O(32 · n) using a bitwise Trie.',
        constraints: '1 ≤ n ≤ 2×10⁵, 0 ≤ nums[i] ≤ 2³¹-1',
        example: 'Input: [3,10,5,25,2,8] → Output: 28 (5 ^ 25)',
        hints: ['Insert binary digits from MSB (bit 30) down to LSB (bit 0).', 'To maximize XOR, greedily take the opposite bit branch whenever present.'],
        approach: '2-child binary Trie greedily picks opposite bit from MSB to LSB.',
        cppSolution: `int findMaximumXOR(const vector<int>& nums) {
    struct BNode { BNode* ch[2] = {}; };
    BNode* root = new BNode();
    for (int x : nums) {
        BNode* c = root;
        for (int b = 30; b >= 0; --b) {
            int bit = (x >> b) & 1;
            if (!c->ch[bit]) c->ch[bit] = new BNode();
            c = c->ch[bit];
        }
    }
    int best = 0;
    for (int x : nums) {
        BNode* c = root; int cur = 0;
        for (int b = 30; b >= 0; --b) {
            int bit = (x >> b) & 1, want = bit ^ 1;
            if (c->ch[want]) { cur |= (1 << b); c = c->ch[want]; }
            else c = c->ch[bit];
        }
        best = max(best, cur);
    }
    return best;
}`,
        timeComplexity: 'O(32 · n)',
        spaceComplexity: 'O(32 · n)',
        similarQuestions: ['Maximum XOR With an Element From Array', 'Word Search II'],
        sourceNote: 'Binary Bitwise Trie Pattern',
      },
    ],
  },
];
