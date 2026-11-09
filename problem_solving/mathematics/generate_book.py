#!/usr/bin/env python3
"""
Book Generator: 'Counting & Probability from First Principles'
Synthesising:
- Kenneth P. Bogart: Combinatorics Through Guided Discovery
- Joseph K. Blitzstein & Jessica Hwang: Introduction to Probability (Harvard Stat 110)
Outputs:
1. counting_probability.html (Full standalone digital book with sidebar TOC, theme switcher, search)
2. counting_probability.epub (Reflowable EPUB3 multi-chapter book)
"""

import os
import sys
import json
import shutil
import subprocess

BUILD_DIR = "/tmp/book_generator_build"
os.makedirs(BUILD_DIR, exist_ok=True)

# 18 Chapters content definitions
CHAPTERS = [
    {
        "id": "ch01",
        "number": 1,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "The Multiplication & Addition Principles & Bijections",
        "lede": "Every combinatorial structure is built on two operations on finite sets: sequential decisions that multiply, and disjoint partitions that add. Bijections allow us to count without listing.",
        "sections": [
            {
                "title": "The Multiplication Principle (Sequential Decisions)",
                "content": """<p>Suppose you are constructing an object in a sequence of $k$ steps. For the first step, you have $n_1$ available choices. For each choice in step 1, there are $n_2$ available choices in step 2, regardless of which specific choice was made. In general, for step $i$, there are $n_i$ available choices. By the Multiplication Principle, the total number of distinct outcomes is:</p>
<div class="formula-box">$$N = n_1 \\times n_2 \\times \\dots \\times n_k$$</div>
<p><strong>The Independence Constraint:</strong> The actual <em>options</em> available at step 2 may depend on step 1, but the <em>number</em> of options must be strictly invariant. For example, if you seat people in chairs, the specific chair chosen at step 1 changes which chairs remain, but the count of remaining chairs always decreases from $n$ to $n-1$.</p>"""
            },
            {
                "title": "The Addition Principle (Disjoint Cases)",
                "content": """<p>If an outcome must belong to exactly one of $m$ mutually exclusive sets $A_1, A_2, \\dots, A_m$ (meaning $A_i \\cap A_j = \\emptyset$ for all $i \\neq j$), the total number of possibilities is the sum of the individual sizes:</p>
<div class="formula-box">$$|A_1 \\cup A_2 \\cup \\dots \\cup A_m| = |A_1| + |A_2| + \\dots + |A_m|$$</div>
<p><strong>The Overlap Trap:</strong> If two cases overlap, simple addition double-counts the intersection. Always prove cases are disjoint before adding.</p>"""
            },
            {
                "title": "Bijections: Counting by One-to-One Correspondence",
                "content": """<p>A bijection $f: A \\to B$ is a function that is both injective (one-to-one) and surjective (onto). If a bijection exists between sets $A$ and $B$, then $|A| = |B|$.</p>
<p>In combinatorics, when a set $A$ is difficult to count directly, our primary strategy is to construct an explicit invertible mapping to a set $B$ whose size is already known.</p>"""
            }
        ],
        "activities": [
            {
                "num": "1.1",
                "title": "Tournament Handshakes",
                "statement": "In a round-robin tournament with $n$ teams, every team plays every other team exactly once. How many games are played?",
                "solution": "Method 1 (Sum): Team 1 plays $n-1$ other teams. Team 2 plays $n-2$ remaining teams. Summing gives $(n-1) + (n-2) + \\dots + 1 = \\frac{n(n-1)}{2}$. Method 2 (Overcounting): Each of the $n$ teams plays $n-1$ games, giving $n(n-1)$ team-game pairs. Since each game involves 2 teams, every game is counted twice: $\\frac{n(n-1)}{2}$."
            },
            {
                "num": "1.2",
                "title": "Subsets and Binary Words",
                "statement": "Prove that a set with $n$ elements has exactly $2^n$ distinct subsets using a bijection.",
                "solution": "Let $S = \\{s_1, s_2, \\dots, s_n\\}$. Define a mapping $f$ from each subset $A \\subseteq S$ to a binary word $w = b_1 b_2 \\dots b_n$ of length $n$, where $b_i = 1$ if $s_i \\in A$, and $b_i = 0$ if $s_i \\notin A$. This mapping is a bijection because every subset produces a unique word, and every word uniquely defines a subset. By the multiplication principle, there are $2 \\times 2 \\times \\dots \\times 2 = 2^n$ binary words of length $n$. Therefore, $|\\mathcal{P}(S)| = 2^n$."
            }
        ]
    },
    {
        "id": "ch02",
        "number": 2,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Permutations, Combinations & The Overcounting Principle",
        "lede": "Instead of treating combinations as an opaque formula, Bogart's guided method derives them from the fiber lemma: order first, identify the exact symmetry group, and divide.",
        "sections": [
            {
                "title": "The Overcounting Principle (The Fiber Lemma)",
                "content": """<p>Let $f: A \\to B$ be a surjective function. If for every element $b \\in B$, the pre-image (fiber) $f^{-1}(b)$ has exactly $k$ elements in $A$, then:</p>
<div class="formula-box">$$|B| = \\frac{|A|}{k}$$</div>
<p>Every combinatorial division is justified by showing that every target object corresponds to exactly $k$ source objects.</p>"""
            },
            {
                "title": "Permutations and Combinations",
                "content": """<p>To choose an unordered subset of $k$ items from $n$ distinct items:</p>
<ol>
  <li><strong>Ordered selections:</strong> The number of ordered lists of $k$ items from $n$ is $P(n, k) = n(n-1)\\dots(n-k+1) = \\frac{n!}{(n-k)!}$.</li>
  <li><strong>Fiber size:</strong> For any specific subset of $k$ items, there are exactly $k!$ distinct ways to order those same items.</li>
  <li><strong>Division:</strong> By the Fiber Lemma, $|B| = \\frac{P(n, k)}{k!} = \\binom{n}{k} = \\frac{n!}{k!(n-k)!}$.</li>
</ol>"""
            },
            {
                "title": "Multisets: Permutations of Repeated Items",
                "content": """<p>If a set contains $n$ total objects, where item 1 repeats $r_1$ times, item 2 repeats $r_2$ times, ..., item $m$ repeats $r_m$ times (with $\\sum r_i = n$), the number of distinct linear permutations is given by the multinomial coefficient:</p>
<div class="formula-box">$$\\binom{n}{r_1, r_2, \\dots, r_m} = \\frac{n!}{r_1! r_2! \\dots r_m!}$$</div>"""
            }
        ],
        "activities": [
            {
                "num": "2.1",
                "title": "Circular Table Arrangements",
                "statement": "In how many distinct ways can $n$ people be seated around a round table, where two seatings are considered identical if every person has the same person to their left and right?",
                "solution": "There are $n!$ linear seating arrangements. For any circular table, rotating all people clockwise by 1, 2, ..., $n-1$ seats produces the same relative circular arrangement. Thus, each circular seating corresponds to a fiber of size $n$ in the linear arrangements. By the Fiber Lemma, the number of distinct circular seatings is $\\frac{n!}{n} = (n-1)!$."
            },
            {
                "num": "2.2",
                "title": "Anagrams of MISSISSIPPI",
                "statement": "Find the number of distinct arrangements of all letters in the word MISSISSIPPI.",
                "solution": "The word has 11 letters: 1 M, 4 I, 4 S, 2 P. If the letters were indexed distinctly, there would be $11!$ arrangements. Swapping identical letters does not change the word: the 4 I's can be permuted in $4!$ ways, the 4 S's in $4!$ ways, the 2 P's in $2!$ ways, and the 1 M in $1!$ ways. The overcounting factor is $1! 4! 4! 2! = 1,152$. Total = $\\frac{11!}{1! 4! 4! 2!} = \\frac{39,916,800}{1,152} = 34,650$."
            }
        ]
    },
    {
        "id": "ch03",
        "number": 3,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Stars and Bars & Integer Compositions",
        "lede": "The classic technique of using dividers to partition identical items into distinct containers, unlocking integer compositions, allocations, and multichoose problems.",
        "sections": [
            {
                "title": "Strictly Positive Compositions",
                "content": """<p>How many ways can we write a positive integer $n$ as an ordered sum of $k$ positive integers: $x_1 + x_2 + \\dots + x_k = n$ where each $x_i \\ge 1$?</p>
<p>Lay out $n$ stars in a row. There are $n-1$ spaces between adjacent stars. To split them into $k$ non-empty groups, we must choose $k-1$ of these spaces to place divider bars:</p>
<div class="formula-box">$$\\text{Ways} = \\binom{n-1}{k-1}$$</div>"""
            },
            {
                "title": "Weak Compositions (Non-negative Solutions)",
                "content": """<p>How many solutions are there to $x_1 + x_2 + \\dots + x_k = n$ where each $x_i \\ge 0$?</p>
<p>We have $n$ stars and $k-1$ bars, making a total of $n + k - 1$ symbols. Any choice of positions for the $k-1$ bars among the $n + k - 1$ total positions defines a valid allocation:</p>
<div class="formula-box">$$\\text{Ways} = \\binom{n + k - 1}{k - 1} = \\binom{n + k - 1}{n}$$</div>"""
            }
        ],
        "activities": [
            {
                "num": "3.1",
                "title": "Doughnut Selection",
                "statement": "A bakery sells 5 varieties of doughnuts. How many ways can you purchase a box of 12 doughnuts?",
                "solution": "Let $x_i$ be the number of doughnuts chosen of variety $i$. We must solve $x_1 + x_2 + x_3 + x_4 + x_5 = 12$ with $x_i \\ge 0$. Here $n = 12$ identical items and $k = 5$ distinct varieties. Using weak compositions: $\\binom{n + k - 1}{k - 1} = \\binom{12 + 5 - 1}{5 - 1} = \\binom{16}{4} = \\frac{16 \\times 15 \\times 14 \\times 13}{24} = 1,820$."
            },
            {
                "num": "3.2",
                "title": "Coin Distribution with Minimums",
                "statement": "How many ways can 20 identical dollar coins be distributed among 4 children if every child must receive at least 2 coins?",
                "solution": "First, give each of the 4 children 2 coins (consuming 8 coins). There are $20 - 8 = 12$ coins remaining to distribute among the 4 children with no restrictions ($y_1 + y_2 + y_3 + y_4 = 12, y_i \\ge 0$). Applying stars and bars: $\\binom{12 + 4 - 1}{4 - 1} = \\binom{15}{3} = \\frac{15 \\times 14 \\times 13}{6} = 455$."
            }
        ]
    },
    {
        "id": "ch04",
        "number": 4,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Pascal's Triangle, The Binomial Theorem & Story Proofs",
        "lede": "Blitzstein's story proof framework turns algebraic manipulations of binomial coefficients into intuitive two-way counts of real experiments.",
        "sections": [
            {
                "title": "The Binomial Theorem",
                "content": """<p>For any real numbers $x, y$ and non-negative integer $n$:</p>
<div class="formula-box">$$(x + y)^n = \\sum_{k=0}^n \\binom{n}{k} x^k y^{n-k}$$</div>
<p><strong>Combinatorial Derivation:</strong> Write $(x + y)^n$ as $(x + y)(x + y)\\dots(x + y)$ ($n$ factors). When expanding, from each factor you must choose either $x$ or $y$. To obtain the term $x^k y^{n-k}$, you must choose $x$ from exactly $k$ of the $n$ factors. The number of ways to choose which $k$ factors contribute $x$ is $\\binom{n}{k}$.</p>"""
            },
            {
                "title": "Essential Combinatorial Identities",
                "content": """<ul>
  <li><strong>Symmetry:</strong> $\\binom{n}{k} = \\binom{n}{n-k}$ (choosing who is on the team is identical to choosing who is left out).</li>
  <li><strong>Committee-Chair:</strong> $k \\binom{n}{k} = n \\binom{n-1}{k-1}$ (choose the committee then the chair, or choose the chair first then the rest).</li>
  <li><strong>Vandermonde's Identity:</strong> $\\sum_{j=0}^k \\binom{m}{j}\\binom{n}{k-j} = \\binom{m+n}{k}$ (selecting $k$ people from a pool of $m$ men and $n$ women).</li>
  <li><strong>Hockey Stick Identity:</strong> $\\sum_{i=r}^n \\binom{i}{r} = \\binom{n+1}{r+1}$ (conditioning on the highest element in the subset).</li>
</ul>"""
            }
        ],
        "activities": [
            {
                "num": "4.1",
                "title": "Hockey Stick Story Proof",
                "statement": "Prove $\\sum_{i=r}^n \\binom{i}{r} = \\binom{n+1}{r+1}$ using a story proof.",
                "solution": "The right side $\\binom{n+1}{r+1}$ counts subsets of size $r+1$ chosen from $\\{1, 2, \\dots, n+1\\}$. Let the largest element in the chosen subset be $i+1$. Since $i+1$ is the maximum, the remaining $r$ elements must be chosen from the smaller elements $\\{1, 2, \\dots, i\\}$. The index $i$ must be at least $r$ (to have $r$ elements below it) and at most $n$. For each fixed $i$, there are $\\binom{i}{r}$ ways. Summing over all possible maximums $i \\in [r, n]$ partitions the subsets completely, establishing $\\sum_{i=r}^n \\binom{i}{r} = \\binom{n+1}{r+1}$."
            }
        ]
    },
    {
        "id": "ch05",
        "number": 5,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Inclusion–Exclusion & Derangements",
        "lede": "When sets overlap, simple addition fails. We derive the alternating principle of inclusion-exclusion and apply it to derangements and surjective functions.",
        "sections": [
            {
                "title": "The Principle of Inclusion–Exclusion (PIE)",
                "content": """<p>For any collection of finite sets $A_1, A_2, \\dots, A_n$:</p>
<div class="formula-box">$$|\\bigcup_{i=1}^n A_i| = \\sum_i |A_i| - \\sum_{i < j} |A_i \\cap A_j| + \\sum_{i < j < k} |A_i \\cap A_j \\cap A_k| - \\dots + (-1)^{n-1} |\\bigcap_{i=1}^n A_i|$$</div>
<p>An element belonging to exactly $m$ of the sets is counted $\\sum_{k=1}^m (-1)^{k-1} \\binom{m}{k} = 1 - (1 - 1)^m = 1$ time.</p>"""
            },
            {
                "title": "Derangements (The Hat Check Problem)",
                "content": """<p>A derangement $D_n = !n$ is a permutation of $n$ elements where no element appears in its original position. Using PIE where $A_i$ is the event that element $i$ is fixed:</p>
<div class="formula-box">$$D_n = n! \\sum_{k=0}^n \\frac{(-1)^k}{k!} = n! \\left( 1 - 1 + \\frac{1}{2!} - \\frac{1}{3!} + \\dots + \\frac{(-1)^n}{n!} \\right)$$</div>
<p>As $n \\to \\infty$, the proportion of permutations that are derangements approaches $\\frac{1}{e} \\approx 36.79\\%$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "5.1",
                "title": "Derangement Recurrence",
                "statement": "Prove the recurrence relation $D_n = (n-1)(D_{n-1} + D_{n-2})$ from first principles.",
                "solution": "Consider where element 1 goes. It cannot go to position 1, so it has $n-1$ choices of position, say position $j$. Now look at where element $j$ goes: Case 1: Element $j$ goes to position 1 (1 and $j$ swap). The remaining $n-2$ elements must be deranged among themselves in $D_{n-2}$ ways. Case 2: Element $j$ does NOT go to position 1. Then element $j$ cannot go to position 1, and every other remaining element cannot go to its own position. This is equivalent to deranging $n-1$ elements in $D_{n-1}$ ways. Summing cases gives $(n-1)(D_{n-1} + D_{n-2})$."
            }
        ]
    },
    {
        "id": "ch06",
        "number": 6,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "The Twelvefold Way: Partitions of Sets and Integers",
        "lede": "Gian-Carlo Rota's Twelvefold Way systematizes the counting of functions from domain to codomain under distinguishable and indistinguishable objects and containers.",
        "sections": [
            {
                "title": "Stirling Numbers of the Second Kind",
                "content": """<p>The Stirling number of the second kind, written $\\left\\{ \\begin{matrix} n \\\\ k \\end{matrix} \\right\\}$ or $S(n, k)$, counts the number of ways to partition a set of $n$ distinct elements into $k$ non-empty, indistinguishable subsets.</p>
<p><strong>Recurrence:</strong> Condition on element $n$. Either element $n$ is in its own singleton subset (leaving $n-1$ elements to form $k-1$ subsets in $S(n-1, k-1)$ ways), or it joins one of the $k$ subsets formed by the other $n-1$ elements in $k \\cdot S(n-1, k)$ ways:</p>
<div class="formula-box">$$\\left\\{ \\begin{matrix} n \\\\ k \\end{matrix} \\right\\} = \\left\\{ \\begin{matrix} n-1 \\\\ k-1 \\end{matrix} \\right\\} + k \\left\\{ \\begin{matrix} n-1 \\\\ k \\end{matrix} \\right\\}$$</div>"""
            },
            {
                "title": "Integer Partitions and Ferrers Diagrams",
                "content": """<p>An integer partition of $n$ is an unordered representation of $n$ as a sum of positive integers: $n = \\lambda_1 + \\lambda_2 + \\dots + \\lambda_k$ with $\\lambda_1 \\ge \\lambda_2 \\ge \\dots \\ge \\lambda_k \\ge 1$.</p>
<p>A Ferrers diagram represents a partition visually as rows of dots. Transposing the diagram across its diagonal yields the <em>conjugate partition</em>, establishing an immediate bijection: the number of partitions of $n$ into at most $k$ parts equals the number of partitions of $n$ into parts of size at most $k$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "6.1",
                "title": "Partitioning 4 Items into 2 Sets",
                "statement": "Calculate $S(4, 2)$ from first principles and list all partitions of $\\{1, 2, 3, 4\\}$ into 2 non-empty subsets.",
                "solution": "Using the recurrence: $S(4, 2) = S(3, 1) + 2 S(3, 2) = 1 + 2(3) = 7$. The 7 partitions are: 1 element vs 3 elements: $\\{1\\}\\{2,3,4\\}$, $\\{2\\}\\{1,3,4\\}$, $\\{3\\}\\{1,2,4\\}$, $\\{4\\}\\{1,2,3\\}$ (4 ways); 2 elements vs 2 elements: $\\{1,2\\}\\{3,4\\}$, $\\{1,3\\}\\{2,4\\}$, $\\{1,4\\}\\{2,3\\}$ (3 ways). Total = 4 + 3 = 7."
            }
        ]
    },
    {
        "id": "ch07",
        "number": 7,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Recurrence Relations & Catalan Numbers",
        "lede": "How dynamic programming counts: setting up recurrence relations and unlocking the ubiquitous Catalan numbers through André's reflection principle.",
        "sections": [
            {
                "title": "The Catalan Numbers",
                "content": """<p>The $n$-th Catalan number $C_n$ appears in over 200 distinct combinatorial configurations, including balanced parentheses strings, binary search tree topologies, and diagonal-respecting lattice paths:</p>
<div class="formula-box">$$C_n = \\frac{1}{n+1} \\binom{2n}{n} = \\binom{2n}{n} - \\binom{2n}{n-1}$$</div>
<p><strong>Fundamental Recurrence:</strong> Split the structure at its root or first return to zero:</p>
<div class="formula-box">$$C_n = \\sum_{i=0}^{n-1} C_i C_{n-1-i} \\quad \\text{with } C_0 = $$</div>"""
            },
            {
                "title": "André's Reflection Trick",
                "content": """<p>Consider paths from $(0,0)$ to $(n,n)$ using right ($R$) and up ($U$) steps that never cross above the diagonal $y = x$.</p>
<p>Total paths: $\\binom{2n}{n}$. An illegal path touches the line $y = x + 1$. Take the first point where an illegal path touches $y = x + 1$, and reflect the remaining portion of the path across this line. The reflected path ends at $(n-1, n+1)$.</p>
<p>Because every illegal path has a unique first contact point, reflection creates a clean bijection between illegal paths and all paths from $(0,0)$ to $(n-1, n+1)$, of which there are $\\binom{2n}{n+1} = \\binom{2n}{n-1}$.</p>
<p>Valid paths = Total &minus; Illegal = $\\binom{2n}{n} - \\binom{2n}{n-1} = \\frac{1}{n+1}\\binom{2n}{n}$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "7.1",
                "title": "Balanced Parentheses",
                "statement": "How many strings of 3 open brackets '(' and 3 closed brackets ')' are validly balanced?",
                "solution": "This is $C_3$. $C_3 = \\frac{1}{3+1}\\binom{6}{3} = \\frac{1}{4} \\times 20 = 5$. The 5 strings are: ((())), (()()), (())(), ()(()), ()()()."
            }
        ]
    },
    {
        "id": "ch08",
        "number": 8,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Generating Functions: The Bridge from Discrete to Continuous",
        "lede": "Herbert Wilf called generating functions 'clotheslines on which we hang up a sequence of numbers for display'. We examine ordinary and exponential generating functions.",
        "sections": [
            {
                "title": "Ordinary Generating Functions (OGF)",
                "content": """<p>The OGF of a sequence $(a_0, a_1, a_2, \\dots)$ is the formal power series:</p>
<div class="formula-box">$$A(x) = \\sum_{n=0}^\\infty a_n x^n$$</div>
<p>Multiplying series corresponds to the convolution of sequences: the coefficient of $x^n$ in $A(x)B(x)$ is $\\sum_{k=0}^n a_k b_{n-k}$.</p>"""
            },
            {
                "title": "Exponential Generating Functions (EGF)",
                "content": """<p>For labeled combinatorial structures, we use the EGF:</p>
<div class="formula-box">$$E(x) = \\sum_{n=0}^\\infty a_n \\frac{x^n}{n!}$$</div>
<p>The product of two EGFs $E_1(x)E_2(x)$ yields coefficients $\\sum_{k=0}^n \\binom{n}{k} a_k b_{n-k}$, which directly counts the distribution of labeled elements into two distinct structures.</p>"""
            }
        ],
        "activities": [
            {
                "num": "8.1",
                "title": "Coin Change via Generating Function",
                "statement": "Find the generating function for the number of ways to make $n$ cents using pennies (1c), nickels (5c), and dimes (10c).",
                "solution": "Each coin type gives a factor: Pennies: $1 + x + x^2 + \\dots = \\frac{1}{1 - x}$. Nickels: $1 + x^5 + x^{10} + \\dots = \\frac{1}{1 - x^5}$. Dimes: $1 + x^{10} + x^{20} + \\dots = \\frac{1}{1 - x^{10}}$. The total generating function is the product: $P(x) = \\frac{1}{(1-x)(1-x^5)(1-x^{10})}$. The coefficient of $x^n$ is the exact count."
            }
        ]
    },
    {
        "id": "ch09",
        "number": 9,
        "part": "Part I: Guided Discovery in Counting (Kenneth P. Bogart)",
        "title": "Symmetries, Group Actions & Burnside's Lemma",
        "lede": "When rotating or flipping makes two configurations equivalent, we formalize symmetry using group actions and Burnside's orbit-counting theorem.",
        "sections": [
            {
                "title": "Burnside's Orbit-Counting Lemma",
                "content": """<p>Let $G$ be a finite group of symmetry operations acting on a set $X$. Two configurations are equivalent if one can be transformed into the other by an element of $G$. The number of distinct equivalence classes (orbits) is the average number of fixed points:</p>
<div class="formula-box">$$|X / G| = \\frac{1}{|G|} \\sum_{g \\in G} |\\text{Fix}(g)|$$</div>
<p>where $\\text{Fix}(g) = \\{x \\in X : g(x) = x\\}$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "9.1",
                "title": "Coloring a 4-Bead Necklace",
                "statement": "How many distinct necklaces can be made with 4 beads, where each bead can be Red or Blue, up to rotation?",
                "solution": "The set $X$ of colored arrangements has $|X| = 2^4 = 16$. The rotation group $G$ has 4 elements: $R_0, R_{90}, R_{180}, R_{270}$. Fixed points: $R_0$ fixes all 16 necklaces. $R_{90}$ requires all 4 beads to match: RRRR, BBBB (2 fixed). $R_{180}$ requires opposite beads to match: 2 pairs, $2^2 = 4$ fixed. $R_{270}$ requires all 4 to match: 2 fixed. By Burnside's Lemma: Orbits = $\\frac{1}{4}(16 + 2 + 4 + 2) = \\frac{24}{4} = 6$."
            }
        ]
    },
    {
        "id": "ch10",
        "number": 10,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Pebble World: Sample Spaces, Events & Naive Probability",
        "lede": "A probability space is a finite or infinite set of pebbles whose total mass sums to 1. We explore Kolmogorov's axioms and the mechanics of the birthday problem.",
        "sections": [
            {
                "title": "The Pebble Analogy",
                "content": """<p>A sample space $\\Omega$ is a collection of possible outcomes (pebbles). Each outcome $s$ has a probability mass $P(s) \\ge 0$, and $\\sum_{s \\in \\Omega} P(s) = 1$.</p>
<p>An event $A$ is simply a subset of pebbles: $P(A) = \\sum_{s \\in A} P(s)$.</p>
<p><strong>The Naive Definition:</strong> If and only if all pebbles have identical mass (equally likely outcomes), then $P(A) = \\frac{|A|}{|\\Omega|}$.</p>"""
            },
            {
                "title": "The Birthday Collision Mechanism",
                "content": """<p>In a room of $k$ people, what is the probability that at least two share a birthday (assuming 365 equally likely days)?</p>
<p>Counting the complement (all birthdays strictly distinct):</p>
<div class="formula-box">$$P(\\text{No match}) = \\frac{365}{365} \\times \\frac{364}{365} \\times \\dots \\times \\frac{365 - k + 1}{365} = \\prod_{j=1}^{k-1} \\left(1 - \\frac{j}{365}\\right)$$</div>
<p>Using $1 - x \\approx e^{-x}$, $P(\\text{No match}) \\approx e^{-\\sum_{j=1}^{k-1} j/365} = e^{-k(k-1)/(2 \\times 365)}$. For $k = 23$, $e^{-23 \\times 22 / 730} = e^{-0.693} \\approx 0.50$, giving a $> 50\\%$ chance of collision.</p>"""
            }
        ],
        "activities": [
            {
                "num": "10.1",
                "title": "Dice Sum Probabilities",
                "statement": "Two fair six-sided dice are rolled. What is the probability that their sum is 7?",
                "solution": "The sample space has $6 \\times 6 = 36$ equally likely outcomes. Outcomes with sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) — exactly 6 pairs. $P(\\text{Sum} = 7) = \\frac{6}{36} = \\frac{1}{6}$."
            }
        ]
    },
    {
        "id": "ch11",
        "number": 11,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Conditional Probability & The Law of Total Probability",
        "lede": "Conditioning is not altering reality; it is shrinking the universe. We derive the multiplication rule and the law of total probability.",
        "sections": [
            {
                "title": "Conditioning as Universe Contraction",
                "content": """<p>When we condition on an event $B$ having occurred ($P(B) > 0$), any outcome outside $B$ receives probability 0. The remaining outcomes inside $B$ are re-normalized by dividing by $P(B)$:</p>
<div class="formula-box">$$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$$</div>"""
            },
            {
                "title": "The Law of Total Probability",
                "content": """<p>If $B_1, B_2, \\dots, B_n$ form a partition of the sample space $\\Omega$ (disjoint and $\\bigcup B_i = \\Omega$ with $P(B_i) > 0$), then for any event $A$:</p>
<div class="formula-box">$$P(A) = \\sum_{i=1}^n P(A \\mid B_i) P(B_i)$$</div>"""
            }
        ],
        "activities": [
            {
                "num": "11.1",
                "title": "The Gambler's Ruin Recurrence",
                "statement": "A gambler starts with $i$ dollars. At each step, they win 1 dollar with probability $p$ or lose 1 dollar with probability $q = 1-p$. The game stops if they reach $0$ (ruin) or $N$ dollars. Set up the first-principles recurrence for the probability of ruin $R_i$.",
                "solution": "Condition on the first bet using the Law of Total Probability: $R_i = p R_{i+1} + q R_{i-1}$. Boundary conditions: $R_0 = 1$ (already ruined), $R_N = 0$ (achieved target). For fair bets ($p = q = 1/2$), $R_i = \\frac{1}{2}R_{i+1} + \\frac{1}{2}R_{i-1}$, meaning $R_i$ is arithmetic: $R_i = 1 - \\frac{i}{N}$."
            }
        ]
    },
    {
        "id": "ch12",
        "number": 12,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Bayes' Theorem, Priors & Natural Frequencies",
        "lede": "Updating beliefs with evidence. We solve the base rate fallacy using natural frequency matrices and resolve the Monty Hall problem.",
        "sections": [
            {
                "title": "Bayes' Rule",
                "content": """<p>Combining conditional probability and the Law of Total Probability gives Bayes' Rule:</p>
<div class="formula-box">$$P(B_k \\mid A) = \\frac{P(A \\mid B_k) P(B_k)}{\\sum_{i} P(A \\mid B_i) P(B_i)} = \\frac{\\text{Likelihood} \\times \\text{Prior}}{\\text{Total Evidence}}$$</div>"""
            },
            {
                "title": "The Monty Hall Problem",
                "content": """<p>There are 3 doors: 1 has a car, 2 have goats. You pick Door 1. Monty Hall, who knows what is behind every door, opens another door (say Door 3) revealing a goat, and offers you the chance to switch to Door 2.</p>
<p><strong>First-Principles Analysis:</strong> At your initial pick, $P(\\text{Car behind Door 1}) = 1/3$, and $P(\\text{Car behind Door 2 or 3}) = 2/3$. Monty's action does not alter where the car was placed; he is constrained to reveal a goat. Because you picked Door 1, all $2/3$ probability of the other two doors is now concentrated on the unopened Door 2. Switching wins with probability $2/3$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "12.1",
                "title": "Rare Disease Screening",
                "statement": "A disease affects 1 in 10,000 people. A test is 99% sensitive and 99% specific. What is the chance that a person who tests positive actually has the disease?",
                "solution": "In a cohort of 1,000,000 people: 100 have the disease, of whom 99 test positive. 999,900 do not have the disease, of whom 1% (9,999) test positive. Total positive tests = 99 + 9,999 = 10,098. Probability of disease given positive = $\\frac{99}{10,098} \\approx 0.98\\%$ (less than 1 percent!)."
            }
        ]
    },
    {
        "id": "ch13",
        "number": 13,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Discrete Random Variables & Standard Distributions",
        "lede": "Random variables are functions mapping outcomes to numbers. We build the core discrete distributions: Bernoulli, Binomial, Hypergeometric, and Poisson.",
        "sections": [
            {
                "title": "The Binomial and Hypergeometric Distributions",
                "content": """<p><strong>Binomial:</strong> Count of successes in $n$ independent trials, each with success probability $p$. $P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}$.</p>
<p><strong>Hypergeometric:</strong> Sampling $n$ items <em>without replacement</em> from a population of $N$ items containing $K$ successes. $P(X = k) = \\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}$.</p>"""
            },
            {
                "title": "The Poisson Distribution (Law of Rare Events)",
                "content": """<p>When $n$ is very large and $p$ is very small such that $\\lambda = np$ is moderate, the Binomial distribution converges to the Poisson distribution:</p>
<div class="formula-box">$$P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}$$</div>"""
            }
        ],
        "activities": [
            {
                "num": "13.1",
                "title": "Card Deal Aces",
                "statement": "In a 5-card poker hand dealt from a standard 52-card deck, what is the probability of getting exactly 2 Aces?",
                "solution": "This is Hypergeometric: $N = 52$ total cards, $K = 4$ Aces, $n = 5$ dealt cards. $P(X = 2) = \\frac{\\binom{4}{2}\\binom{48}{3}}{\\binom{52}{5}} = \\frac{6 \\times 17,296}{2,598,960} \\approx 0.0399$ (about 4%)."
            }
        ]
    },
    {
        "id": "ch14",
        "number": 14,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Expectation & The Magic of Indicator Variables",
        "lede": "Linearity of Expectation holds regardless of dependence. Combined with indicator variables, it solves complex matching, coupon collection, and streak problems in three lines.",
        "sections": [
            {
                "title": "Linearity of Expectation",
                "content": """<p>For any random variables $X_1, X_2, \\dots, X_n$ (whether independent or dependent!):</p>
<div class="formula-box">$$E[X_1 + X_2 + \\dots + X_n] = E[X_1] + E[X_2] + \\dots + E[X_n]$$</div>
<p><strong>The Fundamental Indicator Theorem:</strong> For any event $A$, let $I_A = 1$ if $A$ occurs, $0$ otherwise. Then $E[I_A] = P(A)$.</p>"""
            }
        ],
        "activities": [
            {
                "num": "14.1",
                "title": "The Coupon Collector's Problem",
                "statement": "There are $n$ distinct coupons. Each box of cereal contains one coupon chosen uniformly at random. What is the expected number of boxes you must buy to collect all $n$ coupons?",
                "solution": "Let $T_i$ be the number of additional boxes needed to collect the $i$-th new coupon after having collected $i-1$ distinct coupons. When you have $i-1$ coupons, the probability that the next box has a new coupon is $p_i = \\frac{n - (i-1)}{n}$. Since $T_i$ is Geometric with parameter $p_i$, $E[T_i] = \\frac{1}{p_i} = \\frac{n}{n - i + 1}$. By Linearity of Expectation: $E[T] = \\sum_{i=1}^n E[T_i] = n \\sum_{i=1}^n \\frac{1}{i} = n H_n \\approx n \\ln n + \\gamma n$."
            }
        ]
    },
    {
        "id": "ch15",
        "number": 15,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Variance, Covariance & Correlation",
        "lede": "Variance measures dispersion around the mean. Covariance captures linear co-dependence, explaining why independent variables have additive variances.",
        "sections": [
            {
                "title": "Variance and Covariance Properties",
                "content": """<p>$\\text{Var}(X) = E[(X - E[X])^2] = E[X^2] - (E[X])^2$.</p>
<p>$\\text{Cov}(X, Y) = E[(X - E[X])(Y - E[Y])] = E[XY] - E[X]E[Y]$.</p>
<div class="formula-box">$$\\text{Var}(X + Y) = \\text{Var}(X) + \\text{Var}(Y) + 2\\text{Cov}(X, Y)$$</div>
<p>If $X$ and $Y$ are independent, $\\text{Cov}(X, Y) = 0$, so variances add directly.</p>"""
            }
        ],
        "activities": [
            {
                "num": "15.1",
                "title": "Variance of a Binomial Variable",
                "statement": "Derive the variance of a Binomial variable $X \\sim \\text{Bin}(n, p)$ using indicator variables.",
                "solution": "Write $X = \\sum_{i=1}^n I_i$, where $I_i$ are independent Bernoulli trials. For each trial: $E[I_i] = p$, $E[I_i^2] = p$, so $\\text{Var}(I_i) = p - p^2 = p(1-p)$. Since trials are independent, $\\text{Cov}(I_i, I_j) = 0$ for $i \\neq j$. Thus: $\\text{Var}(X) = \\sum_{i=1}^n \\text{Var}(I_i) = n p(1-p)$."
            }
        ]
    },
    {
        "id": "ch16",
        "number": 16,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Continuous Probability & Fundamental Distributions",
        "lede": "Transitioning from discrete pebbles to continuous density. The Uniform, Exponential, and Normal distributions derived and visualized.",
        "sections": [
            {
                "title": "Probability Density Functions (PDF)",
                "content": """<p>For a continuous random variable $X$, $P(X = x) = 0$ for every individual point. Probability is defined across intervals via integration of the PDF $f(x)$:</p>
<div class="formula-box">$$P(a \\le X \\le b) = \\int_a^b f(x) dx \\quad \\text{with } \\int_{-\\infty}^\\infty f(x) dx = $$</div>"""
            },
            {
                "title": "The Memoryless Property of the Exponential",
                "content": """<p>The Exponential distribution $f(x) = \\lambda e^{-\\lambda x}$ ($x \\ge 0$) models waiting times. It is the unique continuous distribution satisfying the memoryless property:</p>
<div class="formula-box">$$P(X > s + t \\mid X > s) = P(X > t)$$</div>
<p>Given that a component has already survived $s$ hours, its distribution of remaining lifetime is identical to a brand new component.</p>"""
            }
        ],
        "activities": [
            {
                "num": "16.1",
                "title": "Breaking a Stick into Three Pieces",
                "statement": "A stick of unit length is broken at two points chosen uniformly at random. What is the probability that the three resulting segments can form a triangle?",
                "solution": "Let the break points be $x$ and $y$ with $0 < x < y < 1$. The three piece lengths are $a = x$, $b = y - x$, $c = 1 - y$. By the triangle inequality, no piece can have length $\\ge 1/2$. Thus: $x < 1/2$, $y - x < 1/2$, and $1 - y < 1/2$ (so $y > 1/2$). Plotting these constraints inside the triangle $0 < x < y < 1$ (area 1/2) yields an inner triangle of valid points with area 1/8. The probability is $\\frac{1/8}{1/2} = 1/4$."
            }
        ]
    },
    {
        "id": "ch17",
        "number": 17,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Inequalities, Limit Theorems & The Central Limit Theorem",
        "lede": "Markov's and Chebyshev's bounds lead to the Law of Large Numbers and the Central Limit Theorem: why all independent sums converge to the Gaussian bell curve.",
        "sections": [
            {
                "title": "Tail Bounds: Markov and Chebyshev",
                "content": """<p><strong>Markov's Inequality:</strong> For a non-negative random variable $X$ and $a > 0$:</p>
<div class="formula-box">$$P(X \\ge a) \\le \\frac{E[X]}{a}$$</div>
<p><strong>Chebyshev's Inequality:</strong> Applying Markov to $(X - \\mu)^2$:</p>
<div class="formula-box">$$P(|X - \\mu| \\ge k\\sigma) \\le \\frac{1}{k^2}$$</div>"""
            },
            {
                "title": "The Central Limit Theorem (CLT)",
                "content": """<p>Let $X_1, X_2, \\dots, X_n$ be i.i.d. random variables with mean $\\mu$ and finite variance $\\sigma^2$. As $n \\to \\infty$, the sample mean $\\bar{X}_n$ standardized converges in distribution to the Standard Normal:</p>
<div class="formula-box">$$Z_n = \\frac{\\bar{X}_n - \\mu}{\\sigma / \\sqrt{n}} \\xrightarrow{d} \\mathcal{N}(0, 1)$$</div>"""
            }
        ],
        "activities": [
            {
                "num": "17.1",
                "title": "Bounding Flips with Chebyshev",
                "statement": "If a fair coin is tossed 10,000 times, bound the probability that the number of Heads deviates from 5,000 by 500 or more.",
                "solution": "Here $n = 10,000, p = 1/2$. $\\mu = 5,000$. $\\sigma = \\sqrt{n p(1-p)} = \\sqrt{2,500} = 50$. Deviation $500 = 10\\sigma$. By Chebyshev's inequality: $P(|X - 5000| \\ge 500) \\le \\frac{1}{10^2} = \\frac{1}{100} = 1\\%$. (By CLT, the actual probability is under $10^{-20}$)."
            }
        ]
    },
    {
        "id": "ch18",
        "number": 18,
        "part": "Part II: Probability from First Principles (Joseph K. Blitzstein)",
        "title": "Markov Chains, Random Walks & Stochastic Reasoning",
        "lede": "Modeling sequential systems where the future depends only on the present. Transition matrices, stationary distributions, and random walks on networks.",
        "sections": [
            {
                "title": "The Markov Property and Stationary Distributions",
                "content": """<p>A sequence of random variables $X_0, X_1, X_2, \\dots$ is a Markov chain if:</p>
<div class="formula-box">$$P(X_{n+1} = j \\mid X_n = i, X_{n-1} = i_{n-1}, \\dots, X_0 = i_0) = P(X_{n+1} = j \\mid X_n = i) = P_{ij}$$</div>
<p>A probability distribution $\\boldsymbol{\\pi}$ is stationary if $\\boldsymbol{\\pi} \\mathbf{P} = \\boldsymbol{\\pi}$. If the chain is irreducible and aperiodic, the distribution of $X_n$ converges to $\\boldsymbol{\\pi}$ as $n \\to \\infty$, regardless of the starting state.</p>"""
            }
        ],
        "activities": [
            {
                "num": "18.1",
                "title": "Two-State Weather Chain",
                "statement": "Suppose tomorrow is Sunny with probability 0.8 if today is Sunny, and Rainy with probability 0.6 if today is Rainy. Find the long-run fraction of Sunny days.",
                "solution": "Transition matrix $P = \\begin{pmatrix} 0.8 & 0.2 \\\\ 0.4 & 0.6 \\end{pmatrix}$. Solve $\\pi P = \\pi$ with $\\pi_S + \\pi_R = 1$. $\\pi_S = 0.8 \\pi_S + 0.4 \\pi_R \\implies 0.2 \\pi_S = 0.4 \\pi_R \\implies \\pi_S = 2 \\pi_R$. Since $\\pi_S + \\pi_R = 1$, we get $\\pi_S = 2/3$ and $\\pi_R = 1/3$. In the long run, 2/3 of all days are sunny."
            }
        ]
    }
]

def generate_chapter_html(ch):
    sec_html = ""
    for sec in ch["sections"]:
        sec_html += f"""
        <section class="ch-section">
          <h3>{sec['title']}</h3>
          {sec['content']}
        </section>
        """

    act_html = ""
    for act in ch["activities"]:
        act_html += f"""
        <div class="quiz-card" id="act-{ch['id']}-{act['num'].replace('.', '-')}">
          <div class="quiz-title">Guided Discovery Activity {act['num']} &bull; {act['title']}</div>
          <p class="quiz-prompt">{act['statement']}</p>
          <details>
            <summary>Reveal First-Principles Derivation &amp; Solution</summary>
            <div class="solution-box">
              <p>{act['solution']}</p>
            </div>
          </details>
        </div>
        """

    return f"""
    <article class="chapter" id="{ch['id']}">
      <header class="ch-hero">
        <p class="eyebrow">{ch['part']}</p>
        <h2>Chapter {ch['number']}: {ch['title']}</h2>
        <p class="lede">{ch['lede']}</p>
      </header>

      {sec_html}

      <div class="activities-wrapper">
        <h4 style="margin: 28px 0 16px; font-family: var(--reading-font); font-size: 1.35rem;">Guided Activities &amp; Solutions</h4>
        {act_html}
      </div>
    </article>
    """

def build_epub_and_html():
    print("Building full digital book...")

    # Write individual chapter files for Pandoc EPUB
    ch_files = []
    for ch in CHAPTERS:
        fn = os.path.join(BUILD_DIR, f"{ch['id']}.html")
        content = f"""<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Chapter {ch['number']}: {ch['title']}</title>
</head>
<body>
<h1>Chapter {ch['number']}: {ch['title']}</h1>
<p><em>{ch['part']}</em></p>
<p><strong>{ch['lede']}</strong></p>
"""
        for sec in ch["sections"]:
            content += f"<h2>{sec['title']}</h2>\n{sec['content']}\n"
        content += "<h2>Guided Activities &amp; Solutions</h2>\n"
        for act in ch["activities"]:
            content += f"<h3>Activity {act['num']}: {act['title']}</h3>\n<p><strong>Problem:</strong> {act['statement']}</p>\n<p><strong>Solution:</strong> {act['solution']}</p>\n"
        content += "</body></html>"
        with open(fn, "w", encoding="utf-8") as f:
            f.write(content)
        ch_files.append(fn)

    # 1. Compile EPUB with Pandoc
    epub_out = "counting_probability.epub"
    print("Compiling EPUB with pandoc...")
    cmd = [
        "pandoc", "-f", "html+tex_math_dollars+tex_math_single_backslash",
        *ch_files, "-o", epub_out,
        "--mathml",
        "--metadata", "title=Counting & Probability from First Principles",
        "--metadata", "author=Kenneth P. Bogart & Joseph K. Blitzstein (Synthesised)",
        "--metadata", "publisher=Deductive Problem Solver",
        "--metadata", "language=en",
        "--toc", "--toc-depth=2"
    ]
    subprocess.run(cmd, check=True)
    print(f"Generated {epub_out} ({os.path.getsize(epub_out) // 1024} KB)")

    # 2. Compile Master HTML Book
    print("Compiling Master HTML Book...")
    all_chapters_html = "\n<hr class='chapter-divider'>\n".join([generate_chapter_html(ch) for ch in CHAPTERS])

    # Sidebar TOC links
    sidebar_links = ""
    current_part = ""
    for ch in CHAPTERS:
        if ch["part"] != current_part:
            current_part = ch["part"]
            part_name = "Part I: Counting" if "Part I" in current_part else "Part II: Probability"
            sidebar_links += f"<div class='toc-part-header'>{part_name}</div>"
        sidebar_links += f"<a class='toc-link' href='#{ch['id']}'>Ch {ch['number']}: {ch['title']}</a>"

    html_book = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Counting &amp; Probability from First Principles — The Complete Book</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&display=swap">
  <link rel="stylesheet" href="katex/katex.min.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
  <script defer src="katex/katex.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
  <script defer src="katex/auto-render.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>
  <style>
    :root {{
      color-scheme: light;
      --bg: #F6F1E7;
      --surface: #FCF8F0;
      --inset: #EDE6DA;
      --fg: #302C26;
      --muted: #6C6458;
      --line: #D8CFC0;
      --accent: #284B9F;
      --accent-soft: rgba(40, 75, 159, 0.08);
      --trap: #95472D;
      --trap-soft: rgba(149, 71, 45, 0.08);
      --drill: #32634B;
      --drill-soft: rgba(50, 99, 75, 0.08);
      --reading-font: "Newsreader", "Iowan Old Style", Georgia, serif;
      --ui-font: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --mono-font: "Geist Mono", ui-monospace, Menlo, Consolas, monospace;
      --radius-sm: 4px;
      --radius-md: 6px;
      --radius-lg: 8px;
    }}
    :root[data-theme="dark"] {{
      color-scheme: dark;
      --bg: #24211D;
      --surface: #2C2823;
      --inset: #343029;
      --fg: #E7DFD1;
      --muted: #B8AD9D;
      --line: #51493F;
      --accent: #A9BCF2;
      --accent-soft: rgba(169, 188, 242, 0.12);
      --trap: #E4B09A;
      --trap-soft: rgba(228, 176, 154, 0.12);
      --drill: #A3CCB0;
      --drill-soft: rgba(163, 204, 176, 0.12);
    }}
    @media (prefers-color-scheme: dark) {{
      :root:not([data-theme="light"]) {{
        color-scheme: dark;
        --bg: #24211D;
        --surface: #2C2823;
        --inset: #343029;
        --fg: #E7DFD1;
        --muted: #B8AD9D;
        --line: #51493F;
        --accent: #A9BCF2;
        --accent-soft: rgba(169, 188, 242, 0.12);
      }}
    }}

    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background: var(--bg);
      color: var(--fg);
      font-family: var(--ui-font);
      height: 100vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }}

    /* Top utility bar */
    .top-bar {{
      height: 48px;
      border-bottom: 1px solid var(--line);
      background: var(--surface);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 20px;
      flex-shrink: 0;
      z-index: 100;
    }}
    .top-left, .top-right {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}
    .book-title {{
      font-family: var(--reading-font);
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }}
    .book-authors {{
      font-size: 12px;
      color: var(--muted);
      font-family: var(--ui-font);
    }}
    button, select, input {{
      font: inherit;
      background: var(--surface);
      color: var(--fg);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      padding: 4px 10px;
      cursor: pointer;
    }}
    button:hover, select:hover {{
      background: var(--inset);
    }}

    /* Workspace */
    .workspace {{
      flex: 1;
      display: flex;
      overflow: hidden;
    }}

    /* Sidebar TOC */
    aside.sidebar {{
      width: 320px;
      background: var(--surface);
      border-right: 1px solid var(--line);
      overflow-y: auto;
      padding: 16px 0;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }}
    .toc-search {{
      padding: 0 16px 12px;
      border-bottom: 1px solid var(--line);
      margin-bottom: 8px;
    }}
    .search-input {{
      width: 100%;
      height: 30px;
      font-size: 13px;
      padding: 4px 8px;
    }}
    .toc-part-header {{
      font-family: var(--mono-font);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
      padding: 12px 16px 4px;
      font-weight: 600;
    }}
    .toc-link {{
      display: block;
      padding: 6px 16px;
      font-size: 13px;
      color: var(--fg);
      text-decoration: none;
      line-height: 1.4;
      border-left: 2px solid transparent;
      transition: background 0.1s ease;
    }}
    .toc-link:hover {{
      background: var(--inset);
    }}
    .toc-link.active {{
      border-left-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 500;
    }}

    /* Reader Main Stage */
    main.reader-stage {{
      flex: 1;
      overflow-y: auto;
      padding: 48px 32px 120px;
      display: flex;
      justify-content: center;
    }}
    .reading-content {{
      max-width: 44rem;
      width: 100%;
    }}

    .book-header {{
      margin-bottom: 48px;
      border-bottom: 2px solid var(--line);
      padding-bottom: 32px;
    }}
    .book-eyebrow {{
      font-family: var(--mono-font);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
      margin-bottom: 8px;
    }}
    .book-h1 {{
      font-family: var(--reading-font);
      font-size: clamp(2.2rem, 4vw, 3.2rem);
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.15;
      margin-bottom: 16px;
    }}
    .book-intro {{
      font-family: var(--reading-font);
      font-size: 1.25rem;
      color: var(--muted);
      line-height: 1.6;
    }}

    article.chapter {{
      margin-bottom: 80px;
      scroll-margin-top: 30px;
    }}
    .chapter-divider {{
      border: 0;
      border-top: 1px solid var(--line);
      margin: 60px 0;
    }}
    .ch-hero {{
      margin-bottom: 28px;
    }}
    .eyebrow {{
      font-family: var(--mono-font);
      font-size: 11px;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 6px;
    }}
    article.chapter h2 {{
      font-family: var(--reading-font);
      font-size: 2rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      margin-bottom: 12px;
    }}
    article.chapter p.lede {{
      font-family: var(--reading-font);
      font-size: 1.15rem;
      color: var(--muted);
      line-height: 1.6;
      margin-bottom: 24px;
    }}
    section.ch-section h3 {{
      font-family: var(--reading-font);
      font-size: 1.45rem;
      font-weight: 600;
      margin: 32px 0 12px;
    }}
    p {{
      font-family: var(--reading-font);
      font-size: 1.12rem;
      line-height: 1.7;
      margin-bottom: 18px;
    }}
    ul, ol {{
      font-family: var(--reading-font);
      font-size: 1.1rem;
      line-height: 1.7;
      margin: 0 0 20px 28px;
    }}
    li {{ margin-bottom: 8px; }}

    .formula-box {{
      font-size: 1.25rem;
      text-align: center;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      padding: 16px 20px;
      margin: 22px 0;
      overflow-x: auto;
    }}
    .katex-display {{
      margin: 0.5em 0 !important;
    }}
    .katex {{
      font-size: 1.1em;
    }}

    /* Guided Activity Card */
    .quiz-card {{
      background: var(--surface);
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: var(--radius-sm);
      padding: 20px 22px;
      margin: 24px 0;
    }}
    .quiz-title {{
      font-family: var(--mono-font);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
      margin-bottom: 8px;
      font-weight: 600;
    }}
    .quiz-prompt {{
      font-family: var(--reading-font);
      font-size: 1.15rem;
      font-weight: 500;
      margin-bottom: 14px;
    }}
    details summary {{
      cursor: pointer;
      font-family: var(--mono-font);
      font-size: 12px;
      color: var(--accent);
      user-select: none;
      padding: 6px 0;
    }}
    details[open] summary {{
      margin-bottom: 12px;
      border-bottom: 1px dashed var(--line);
    }}
    .solution-box {{
      font-family: var(--reading-font);
      font-size: 1.05rem;
      line-height: 1.6;
      background: var(--inset);
      padding: 14px 18px;
      border-radius: var(--radius-sm);
    }}
  </style>
</head>
<body>
  <header class="top-bar">
    <div class="top-left">
      <button id="toggle-sidebar" title="Toggle Table of Contents">TOC</button>
      <div class="book-title">Counting &amp; Probability from First Principles</div>
      <div class="book-authors">— Bogart &amp; Blitzstein</div>
    </div>
    <div class="top-right">
      <select id="theme-select" onchange="setTheme(this.value)">
        <option value="system">System Theme</option>
        <option value="light">Light Paper</option>
        <option value="dark">Dark Charcoal</option>
      </select>
      <a href="counting_probability.epub" download style="color:var(--accent);font-size:12px;text-decoration:none;font-family:var(--mono-font);border:1px solid var(--line);padding:4px 8px;border-radius:4px;">Download EPUB</a>
    </div>
  </header>

  <div class="workspace">
    <aside id="sidebar" class="sidebar">
      <div class="toc-search">
        <input type="search" id="search-input" class="search-input" placeholder="Filter chapters...">
      </div>
      <div id="toc-links">
        {sidebar_links}
      </div>
    </aside>

    <main id="reader-stage" class="reader-stage">
      <div class="reading-content">
        <div class="book-header">
          <div class="book-eyebrow">Complete Synthesised Course &bull; 18 Comprehensive Chapters</div>
          <h1 class="book-h1">Counting &amp; Probability from First Principles</h1>
          <p class="book-intro">Synthesised directly from Kenneth P. Bogart's <em>Combinatorics Through Guided Discovery</em> and Joseph K. Blitzstein's <em>Introduction to Probability</em>. Covering constructive counting, overcounting quotients, stars and bars, generating functions, story proofs, natural-frequency conditioning, indicator variables, and Markov chains.</p>
        </div>

        {all_chapters_html}
      </div>
    </main>
  </div>

  <script>
    function setTheme(t) {{
      if (t === 'system') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', t);
      localStorage.setItem('user_theme', t);
    }}
    const saved = localStorage.getItem('user_theme');
    if (saved) {{
      setTheme(saved);
      document.getElementById('theme-select').value = saved;
    }}

    document.getElementById('toggle-sidebar').onclick = () => {{
      const sb = document.getElementById('sidebar');
      sb.style.display = sb.style.display === 'none' ? 'flex' : 'none';
    }};

    // Filter TOC
    document.getElementById('search-input').oninput = e => {{
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.toc-link').forEach(el => {{
        el.style.display = el.textContent.toLowerCase().includes(q) ? 'block' : 'none';
      }});
    }};

    // Active Chapter Highlighting
    const observer = new IntersectionObserver((entries) => {{
      entries.forEach(entry => {{
        if (entry.isIntersecting) {{
          const id = entry.target.id;
          document.querySelectorAll('.toc-link').forEach(a => {{
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          }});
        }}
      }});
    }}, {{ root: document.getElementById('reader-stage'), threshold: 0.2 }});

    document.querySelectorAll('article.chapter').forEach(ch => observer.observe(ch));

    // KaTeX Math Rendering
    function initMath() {{
      if (typeof renderMathInElement === 'function') {{
        renderMathInElement(document.body, {{
          delimiters: [
            {{left: '$$', right: '$$', display: true}},
            {{left: '$', right: '$', display: false}},
            {{left: '\\\\[', right: '\\\\]', display: true}},
            {{left: '\\\\(', right: '\\\\)', display: false}}
          ],
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
          throwOnError: false
        }});
      }} else {{
        setTimeout(initMath, 40);
      }}
    }}
    if (document.readyState === 'loading') {{
      document.addEventListener('DOMContentLoaded', initMath);
    }} else {{
      initMath();
    }}
    window.addEventListener('load', initMath);
  </script>
</body>
</html>"""

    html_out = "counting_probability.html"
    with open(html_out, "w", encoding="utf-8") as f:
        f.write(html_book)
    print(f"Generated {html_out} ({os.path.getsize(html_out) // 1024} KB)")

    # Clean build dir
    shutil.rmtree(BUILD_DIR)
    print("Complete book generation finished successfully!")

if __name__ == "__main__":
    build_epub_and_html()
