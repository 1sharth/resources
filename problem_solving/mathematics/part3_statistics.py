# -*- coding: utf-8 -*-
"""
Part III: Essential Statistics for Data Science, Research & Computer Science
Chapters 19 to 27 of 'Combinatorics, Probability & Statistics from First Principles'
"""

STATISTICS_CHAPTERS = [
    {
        "id": "ch19",
        "number": 19,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Exploratory Data Analysis & Descriptive Statistics",
        "lede": "Before you infer or predict, you must describe what you hold without deceiving yourself. Center, spread, and shape are not arbitrary summaries—they are the solutions to foundational optimization problems with distinct engineering consequences.",
        "sections": [
            {
                "title": "Measures of Center & The Loss Function Duality",
                "content": """<p>Suppose we hold a dataset of real-valued observations $x_1, x_2, \\dots, x_n$ and wish to summarize them with a single representative value $c$. Which value should we choose? The answer depends entirely on how we penalize estimation error:</p>
<ul>
  <li><strong>Squared Error Loss ($L_2$ Loss):</strong> If we minimize the sum of squared deviations $\\mathcal{L}_2(c) = \\sum_{i=1}^n (x_i - c)^2$, differentiating with respect to $c$ yields:
  <div class="formula-box">$$\\frac{d}{dc} \\sum_{i=1}^n (x_i - c)^2 = -2 \\sum_{i=1}^n (x_i - c) = 0 \\implies c = \\frac{1}{n} \\sum_{i=1}^n x_i = \\bar{x}$$</div>
  The sample <strong>mean</strong> is the unique global minimizer of $L_2$ error. It acts as the physical center of mass (the balance point of the data).</li>
  <li><strong>Absolute Error Loss ($L_1$ Loss):</strong> If we penalize errors linearly $\\mathcal{L}_1(c) = \\sum_{i=1}^n |x_i - c|$, moving $c$ to the right of the median moves further from more than half the points and closer to fewer than half. The loss is strictly minimized when half the points lie below and half above:
  <div class="formula-box">$$c^* = \\operatorname{median}(x_1, x_2, \\dots, x_n)$$</div>
  The sample <strong>median</strong> is the minimizer of $L_1$ error.</li>
</ul>
<p><strong>Breakdown Point and Robustness:</strong> The <em>breakdown point</em> is the proportion of arbitrary corrupted values a metric can endure before being dragged to infinity. For the mean, a single infinite outlier drags $\\bar{x} \\to \\infty$, giving a breakdown point of $\\frac{1}{n} \\to 0$. For the median, one must corrupt over $50\\%$ of the data, giving a breakdown point of $0.50$. A common compromise is the <em>$k\\%$ trimmed mean</em> (discarding the highest and lowest $k\\%$ before averaging).</p>
<p><strong>Multiplicative and Rate Means:</strong></p>
<ul>
  <li><strong>Geometric Mean:</strong> $\\text{GM} = \\left(\\prod_{i=1}^n x_i\\right)^{1/n} = \\exp\\left(\\frac{1}{n} \\sum \\ln x_i\\right)$. Mandatory for multiplicative processes, compounding returns, and benchmark speedup ratios (e.g. SPEC CPU benchmarks).</li>
  <li><strong>Harmonic Mean:</strong> $\\text{HM} = \\frac{n}{\\sum_{i=1}^n \\frac{1}{x_i}}$. Mandatory for averaging rates across fixed quantities (e.g. travel speeds across fixed distances, or precision and recall in the $F_1$-score). By Jensen's Inequality, for positive data: $\\text{HM} \\le \\text{GM} \\le \\bar{x}$.</li>
</ul>"""
            },
            {
                "title": "Measures of Spread: Variance, Bessel's Correction & MAD",
                "content": """<p>Center without spread is meaningless. The classical measure is the sample variance $s^2$. When estimating the population variance $\\sigma^2 = \\mathbb{E}[(X - \\mu)^2]$ from a sample without knowing the true mean $\\mu$, we replace $\\mu$ with $\\bar{x}$:</p>
<div class="formula-box">$$s^2 = \\frac{1}{n - 1} \\sum_{i=1}^n (x_i - \\bar{x})^2$$</div>
<p><strong>Why divide by $n - 1$ (Degrees of Freedom)?</strong> Because the sample mean $\\bar{x}$ is computed from the sample itself, the deviations $(x_i - \\bar{x})$ are constrained to sum to zero: $\\sum_{i=1}^n (x_i - \\bar{x}) = 0$. Once any $n-1$ deviations are known, the last one is fixed. Dividing by $n-1$ exactly removes this bias (proved formally in Chapter 21).</p>
<p><strong>Robust Measures of Dispersion:</strong> Just as the mean is sensitive to outliers, the variance squares extreme deviations, making it hyper-sensitive. Robust alternatives include:</p>
<ul>
  <li><strong>Interquartile Range (IQR):</strong> $\\text{IQR} = Q_3 - Q_1$, the width of the middle $50\\%$ of data. Resistant to up to $25\\%$ corruption at either tail. Tukey's outlier fences define values outside $[Q_1 - 1.5\\times\\text{IQR}, Q_3 + 1.5\\times\\text{IQR}]$ as outliers.</li>
  <li><strong>Median Absolute Deviation (MAD):</strong>
  <div class="formula-box">$$\\text{MAD} = \\operatorname{median}\\left(|x_i - \\operatorname{median}(x)|\\right)$$</div>
  To calibrate MAD to match the standard deviation $\\sigma$ for a Gaussian distribution, we multiply by the scaling factor $1 / \\Phi^{-1}(0.75) \\approx 1.4826$: $\\hat{\\sigma}_{\\text{MAD}} = 1.4826 \\times \\text{MAD}$.</li>
</ul>"""
            },
            {
                "title": "Shape & The Web Service Latency Trap",
                "content": """<p>Two distributions with identical mean and variance can possess wildly different behaviors governed by higher moments:</p>
<ul>
  <li><strong>Skewness:</strong> $\\tilde{\\mu}_3 = \\mathbb{E}\\left[\\left(\\frac{X - \\mu}{\\sigma}\\right)^3\\right]$. Measures asymmetry. Positive (right) skew indicates a long tail of rare, extreme high values.</li>
  <li><strong>Kurtosis:</strong> $\\tilde{\\mu}_4 = \\mathbb{E}\\left[\\left(\\frac{X - \\mu}{\\sigma}\\right)^4\\right] - 3$. Excess kurtosis measures tail weight relative to a Gaussian (leptokurtic vs platykurtic). Heavy-tailed systems exhibit catastrophic black swan events.</li>
</ul>
<div class="callout unknown">
  <p class="callout-title">The Engineering Latency Trap: Why Averaging Percentiles is Invalid</p>
  <p>In distributed microservices, engineers often average the 99th percentile (p99) latencies reported by different servers: $\\frac{\\text{p99}_A + \\text{p99}_B}{2}$. <strong>This is mathematically invalid.</strong></p>
  <p>Percentiles are order statistics, not linear operators. The p99 of the merged traffic depends on the joint tail distribution and traffic weights. If Server A handles 90% of requests at low latency while Server B handles 10% of requests experiencing severe garbage collection pauses, the true p99 of the cluster can be as high as Server B's p90, completely differing from the arithmetic mean of the two numbers.</p>
</div>"""
            }
        ],
        "activities": [
            {
                "num": "19.1",
                "title": "Proving the Loss Minimizers",
                "statement": "Prove analytically that the sample mean $\\bar{x} = \\frac{1}{n}\\sum x_i$ minimizes the $L_2$ objective $f(c) = \\sum_{i=1}^n (x_i - c)^2$, and verify the second-order condition.",
                "solution": "Differentiating $f(c)$ with respect to $c$: $f'(c) = \\sum_{i=1}^n 2(x_i - c)(-1) = -2 \\sum_{i=1}^n (x_i - c) = -2 \\left( \\sum x_i - n c \\right)$. Setting $f'(c) = 0$ gives $n c = \\sum x_i \\implies c^* = \\frac{1}{n}\\sum_{i=1}^n x_i = \\bar{x}$. The second derivative is $f''(c) = -2(-n) = 2n > 0$ for all $n \\ge 1$. Since $f''(c) > 0$, the function is strictly convex and $c^* = \\bar{x}$ is the unique global minimum."
            },
            {
                "num": "19.2",
                "title": "The Merged Service Latency Trap",
                "statement": "Server A processes 9,000 queries with a p99 latency of 20 ms. Server B processes 1,000 queries with a p99 latency of 250 ms. An engineer claims the overall system p99 is $\\frac{9000(20) + 1000(250)}{10000} = 43\\text{ ms}$. Show why this claim is fallacious, and find the true range of the system p99.",
                "solution": "The system processes $10,000$ total queries. A p99 corresponds to the 100th slowest query (the top $1\\%$). On Server B alone, $1\\%$ of its 1,000 queries = 10 queries exceed 250 ms, but up to 1,000 queries could exceed 20 ms! If Server B's slowest 100 queries all take $\\ge 100$ ms, then in the merged pool of 10,000 queries, those 100 queries already constitute the top $1\\%$, meaning the true merged p99 is $\\ge 100$ ms. Averaging percentiles confuses counts with threshold values; percentiles can only be combined using histogram sketches (like t-digest or HdrHistogram)."
            }
        ]
    },
    {
        "id": "ch20",
        "number": 20,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Sampling Theory, Survey Methodology & The Taxonomy of Bias",
        "lede": "Probability runs forward from a known generative process to expected data. Statistics runs backward from a sample to an unseen population. If your sampling mechanism is corrupted, no amount of machine learning or compute can rescue your conclusions.",
        "sections": [
            {
                "title": "Probability Sampling Designs",
                "content": """<p>A sample allows inference about a population only if every member of the population has a known, non-zero inclusion probability $\\pi_i$ (the Horvitz-Thompson principle). Common designs include:</p>
<ul>
  <li><strong>Simple Random Sampling (SRS):</strong> Every subset of size $n$ has equal probability $\\binom{N}{n}^{-1}$. In SRS without replacement (SRSWOR), the variance of the sample mean is:
  <div class="formula-box">$$\\operatorname{Var}(\\bar{X}) = \\frac{\\sigma^2}{n} \\left( \\frac{N - n}{N - 1} \\right)$$</div>
  where $\\text{FPC} = \\sqrt{\\frac{N - n}{N - 1}}$ is the <em>Finite Population Correction</em>. If the sample size $n$ is a negligible fraction of $N$ ($n/N < 0.05$), $\\text{FPC} \\approx 1$.</li>
  <li><strong>Stratified Random Sampling:</strong> Partition the heterogeneous population into $H$ mutually exclusive, internally homogeneous strata of sizes $N_1, \\dots, N_H$. Sample $n_h$ independently from stratum $h$.
  <br><strong>Neyman Optimal Allocation:</strong> To minimize sample variance for a fixed sample size $n$, allocate samples proportionally to stratum size and stratum standard deviation:
  <div class="formula-box">$$n_h = n \\frac{N_h \\sigma_h}{\\sum_{j=1}^H N_j \\sigma_j}$$</div>
  Stratification eliminates between-strata variance from the estimation error.</li>
  <li><strong>Cluster Sampling:</strong> When individual listings are unavailable but groups (schools, server racks, geographic blocks) exist, sample entire clusters. Economical, but inflates variance if clusters are internally homogeneous (measured by the intraclass correlation coefficient $\\rho$).</li>
</ul>"""
            },
            {
                "title": "The Taxonomy of Biases in Research & Industry",
                "content": """<p>Bias is a systematic deviation between the expected value of an estimator and the truth. Unlike random variance, bias does not shrink with larger sample sizes:</p>
<div class="cards">
  <div class="card">
    <div class="kicker">Selection Bias</div>
    <h4>The Literary Digest Disaster</h4>
    <p>In 1936, <em>The Literary Digest</em> polled 2.4 million people and predicted Alf Landon would win the presidency in a landslide. Franklin D. Roosevelt won with 62% of the vote. The sample was drawn from telephone directories and automobile registries—luxuries skewed heavily toward wealthy voters during the Great Depression. Big data with selection bias produces confident falsehoods.</p>
  </div>
  <div class="card">
    <div class="kicker">Survivorship Bias</div>
    <h4>Abraham Wald's Armor</h4>
    <p>In WWII, the Statistical Research Group analyzed returning bombers to optimize armor. Returning planes had bullet holes concentrated in the fuselage and wings, but few in the engines. The military proposed armoring the wings. Abraham Wald recognized that bombers shot in the engine didn't survive to be counted. Armor belongs where the returning planes have <em>no</em> holes.</p>
  </div>
  <div class="card">
    <div class="kicker">Non-Response Bias</div>
    <h4>Systematic Dropouts</h4>
    <p>When subjects who decline to respond differ systematically on the metric from those who respond (e.g. churn surveys where frustrated customers simply uninstall). Corrected using post-stratification reweighting or Heckman correction models.</p>
  </div>
</div>"""
            },
            {
                "title": "Warner's Randomized Response Technique",
                "content": """<p>When studying stigmatized, sensitive, or illegal behaviors (e.g. employee fraud, piracy, substance abuse), direct questioning yields severe social desirability bias. In 1965, Stanley Warner proposed a brilliant randomized protocol:</p>
<ol>
  <li>The respondent secretly flips an unbiased coin.</li>
  <li>If <strong>Heads</strong>, they must answer the sensitive question truthfully ("Have you ever committed insider trading?").</li>
  <li>If <strong>Tails</strong>, they flip a second coin and answer mechanically: <strong>Heads $\\implies$ answer 'Yes'</strong>, <strong>Tails $\\implies$ answer 'No'</strong>.</li>
</ol>
<p>The interviewer only records 'Yes' or 'No' and cannot tell whether a 'Yes' came from the confession or the coin flip. Privacy is mathematically guaranteed (plausible deniability). By the Law of Total Probability, letting $p$ be the true prevalence and $\\lambda$ be the observed proportion of 'Yes' responses:</p>
<div class="formula-box">$$\\lambda = P(\\text{Yes}) = P(\\text{Yes} \\mid H_1) P(H_1) + P(\\text{Yes} \\mid T_1) P(T_1) = p \\cdot \\frac{1}{2} + \\frac{1}{2} \\cdot \\frac{1}{2} = \\frac{p}{2} + \\frac{1}{4}$$</div>
<p>Inverting for $p$: $\\hat{p} = 2\\lambda - \\frac{1}{2}$. We obtain an unbiased estimate of sensitive prevalence without compromising any individual's privacy—the mathematical precursor to modern Differential Privacy.</p>"""
            }
        ],
        "activities": [
            {
                "num": "20.1",
                "title": "Warner's Randomized Response Estimator",
                "statement": "In a survey of 1,200 software engineers conducted with Warner's 2-coin protocol, 420 respond 'Yes' to having secretly bypassed production security checks. Estimate the true proportion $p$ of engineers who have bypassed security, and construct a 95% confidence interval for $p$.",
                "solution": "The observed proportion is $\\hat{\\lambda} = \\frac{420}{1200} = 0.35$. Using the inverted formula: $\\hat{p} = 2\\hat{\\lambda} - 0.5 = 2(0.35) - 0.5 = 0.20$ (20% true prevalence). The variance of the estimator is $\\operatorname{Var}(\\hat{p}) = \\operatorname{Var}(2\\hat{\\lambda} - 0.5) = 4 \\operatorname{Var}(\\hat{\\lambda}) = 4 \\frac{\\lambda(1 - \\lambda)}{n} = 4 \\frac{0.35(0.65)}{1200} = \\frac{0.91}{1200} \\approx 0.0007583$. The standard error is $\\text{SE} = \\sqrt{0.0007583} \\approx 0.0275$. The 95% CI is $0.20 \\pm 1.96(0.0275) = 0.20 \\pm 0.054$, or $[14.6\\%, 25.4\\%]$."
            },
            {
                "num": "20.2",
                "title": "Wald's Armor Allocation",
                "statement": "Explain why survivorship bias in customer satisfaction surveys leads product teams to build features for the wrong users, and specify how a telemetry logging system can guard against it.",
                "solution": "Users who struggle most with a product frequently abandon it (churn) and never reach the in-app feedback survey. Survey respondents are 'survivors' who found enough value to remain. Optimizing features based only on respondent feedback polishes the experience for existing power users while ignoring the fatal obstacles that cause churn. Telemetry must log drop-off funnels automatically for all users, treating abandonment as an explicit signal rather than relying on active feedback."
            }
        ]
    },
    {
        "id": "ch21",
        "number": 21,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Statistical Estimation & Properties of Estimators",
        "lede": "An estimator is a rule that transforms empirical data into a statement about an unknown reality. We formalize the four virtues of estimators—unbiasedness, consistency, efficiency, and robustness—culminating in Maximum Likelihood Estimation.",
        "sections": [
            {
                "title": "The Four Pillars of Estimation",
                "content": """<p>Let $X_1, \\dots, X_n \\sim F_\\theta$ be an i.i.d. sample parameterized by an unknown $\\theta$. An estimator $\\hat{\\theta}_n = g(X_1, \\dots, X_n)$ is a statistic evaluated on four criteria:</p>
<ol>
  <li><strong>Unbiasedness:</strong> $\\operatorname{Bias}(\\hat{\\theta}) = \\mathbb{E}[\\hat{\\theta}] - \\theta = 0$. On average across repeated samples, the estimator hits the true bullseye.</li>
  <li><strong>Consistency:</strong> $\\hat{\\theta}_n \\xrightarrow{P} \\theta$ as $n \\to \\infty$. As the sample size grows, the probability that $\\hat{\\theta}_n$ deviates from $\\theta$ by more than any $\\epsilon > 0$ approaches zero (guaranteed by the Weak Law of Large Numbers).</li>
  <li><strong>Efficiency & The Cramér-Rao Lower Bound:</strong> Among unbiased estimators, which has minimal variance? Under regularity conditions, any unbiased estimator satisfies:
  <div class="formula-box">$$\\operatorname{Var}(\\hat{\\theta}) \\ge \\frac{1}{I_n(\\theta)} = \\frac{1}{n I_1(\\theta)}$$</div>
  where $I_1(\\theta) = \\mathbb{E}\\left[\\left(\\frac{\\partial \\ln f(X; \\theta)}{\\partial \\theta}\\right)^2\\right] = -\\mathbb{E}\\left[\\frac{\\partial^2 \\ln f(X; \\theta)}{\\partial \\theta^2}\\right]$ is the <strong>Fisher Information</strong>. An estimator that achieves this bound is <em>efficient</em>.</li>
  <li><strong>Mean Squared Error (MSE):</strong> Measures total error: $\\text{MSE}(\\hat{\\theta}) = \\mathbb{E}[(\\hat{\\theta} - \\theta)^2] = \\operatorname{Var}(\\hat{\\theta}) + \\operatorname{Bias}(\\hat{\\theta})^2$. A slightly biased estimator with much smaller variance often yields a lower MSE than an unbiased one.</li>
</ol>"""
            },
            {
                "title": "First-Principles Proof of Bessel's Correction",
                "content": """<p>Why does the intuitive variance formula $\\frac{1}{n}\\sum (X_i - \\bar{X})^2$ systematically underestimate $\\sigma^2$? Because the deviations are measured from the sample mean $\\bar{X}$, which is itself fitted to the specific sample points, dragging deviations closer to zero than deviations from the true mean $\\mu$.</p>
<p><strong>Proof:</strong> We expand $\\sum_{i=1}^n (X_i - \\bar{X})^2$ by inserting $\\mu$:</p>
<div class="formula-box">$$\\begin{aligned}
\\sum_{i=1}^n (X_i - \\bar{X})^2 &= \\sum_{i=1}^n ((X_i - \\mu) - (\\bar{X} - \\mu))^2 \\\\
&= \\sum_{i=1}^n (X_i - \\mu)^2 - 2(\\bar{X} - \\mu) \\sum_{i=1}^n (X_i - \\mu) + n(\\bar{X} - \\mu)^2 \\\\
&= \\sum_{i=1}^n (X_i - \\mu)^2 - 2 n (\\bar{X} - \\mu)^2 + n(\\bar{X} - \\mu)^2 \\\\
&= \\sum_{i=1}^n (X_i - \\mu)^2 - n(\\bar{X} - \\mu)^2
\\end{aligned}$$</div>
<p>Taking expectations of both sides:</p>
<div class="formula-box">$$\\mathbb{E}\\left[\\sum_{i=1}^n (X_i - \\bar{X})^2\\right] = \\sum_{i=1}^n \\mathbb{E}[(X_i - \\mu)^2] - n \\mathbb{E}[(\\bar{X} - \\mu)^2] = n \\sigma^2 - n \\operatorname{Var}(\\bar{X})$$</div>
<p>Since the $X_i$ are independent, $\\operatorname{Var}(\\bar{X}) = \\frac{\\sigma^2}{n}$. Substituting:</p>
<div class="formula-box">$$\\mathbb{E}\\left[\\sum_{i=1}^n (X_i - \\bar{X})^2\\right] = n \\sigma^2 - n\\left(\\frac{\\sigma^2}{n}\\right) = (n - 1)\\sigma^2$$</div>
<p>Dividing by $n - 1$ gives $\\mathbb{E}\\left[\\frac{1}{n - 1}\\sum (X_i - \\bar{X})^2\\right] = \\sigma^2$. $\\blacksquare$</p>"""
            },
            {
                "title": "Maximum Likelihood Estimation (MLE)",
                "content": """<p>Maximum Likelihood Estimation finds the parameter value that makes the observed data most probable. For i.i.d. observations $x_1, \\dots, x_n$ with density $f(x; \\theta)$:</p>
<div class="formula-box">$$L(\\theta) = \\prod_{i=1}^n f(x_i; \\theta) \\implies \\ell(\\theta) = \\ln L(\\theta) = \\sum_{i=1}^n \\ln f(x_i; \\theta)$$</div>
<p>We find $\\hat{\\theta}_{\\text{MLE}}$ by setting the score function to zero: $\\frac{d\\ell}{d\\theta} = 0$, verifying that $\\frac{d^2\\ell}{d\\theta^2} < 0$.</p>
<p><strong>Fundamental Properties of MLE:</strong></p>
<ul>
  <li><strong>Asymptotic Normality & Efficiency:</strong> As $n \\to \\infty$, $\\sqrt{n}(\\hat{\\theta}_{\\text{MLE}} - \\theta) \\xrightarrow{d} \\mathcal{N}\\left(0, \\frac{1}{I_1(\\theta)}\\right)$. MLE asymptotically achieves the Cramér-Rao Lower Bound.</li>
  <li><strong>Invariance Principle:</strong> If $\\hat{\\theta}$ is the MLE of $\\theta$, then for any function $g$, the MLE of $g(\\theta)$ is $g(\\hat{\\theta})$.</li>
</ul>"""
            }
        ],
        "activities": [
            {
                "num": "21.1",
                "title": "Deriving Exponential Distribution MLE",
                "statement": "Derive the Maximum Likelihood Estimator $\\hat{\\lambda}$ for an i.i.d. sample $x_1, \\dots, x_n$ from an Exponential distribution with PDF $f(x; \\lambda) = \\lambda e^{-\\lambda x}$ ($x \\ge 0, \\lambda > 0$). Compute the Fisher Information and show that $\\hat{\\lambda}$ achieves the Cramér-Rao Lower Bound asymptotically.",
                "solution": "The likelihood is $L(\\lambda) = \\prod_{i=1}^n \\lambda e^{-\\lambda x_i} = \\lambda^n e^{-\\lambda \\sum x_i}$. The log-likelihood is $\\ell(\\lambda) = n \\ln \\lambda - \\lambda \\sum_{i=1}^n x_i$. Setting the score to zero: $\\frac{d\\ell}{d\\lambda} = \\frac{n}{\\lambda} - \\sum x_i = 0 \\implies \\hat{\\lambda}_{\\text{MLE}} = \\frac{n}{\\sum x_i} = \\frac{1}{\\bar{x}}$. The second derivative is $\\frac{d^2\\ell}{d\\lambda^2} = -\\frac{n}{\\lambda^2} < 0$. The Fisher Information per observation is $I_1(\\lambda) = -\\mathbb{E}\\left[\\frac{d^2\\ln f}{d\\lambda^2}\\right] = -\\mathbb{E}[-1/\\lambda^2] = 1/\\lambda^2$. By the Delta Method, $\\operatorname{Var}(\\hat{\\lambda}) \\approx \\frac{\\lambda^2}{n} = \\frac{1}{n I_1(\\lambda)}$, achieving the CRLB asymptotically."
            },
            {
                "num": "21.2",
                "title": "The German Tank Problem",
                "statement": "Serial numbers of enemy tanks are drawn uniformly from $\\{1, 2, \\dots, N\\}$. You observe $k$ serial numbers with maximum value $M = \\max(X_1, \\dots, X_k)$. Prove that $M$ is a biased estimator of $N$, and derive the Minimum Variance Unbiased Estimator (MVUE).",
                "solution": "Since $M \\le N$, the maximum observed serial number can never exceed $N$, so $\\mathbb{E}[M] < N$ (strictly biased). In a continuous uniform approximation on $[0, N]$, the expected maximum of $k$ uniforms is $\\mathbb{E}[M] = \\frac{k}{k+1}N$. In the discrete domain, $\\mathbb{E}[M] = \\frac{k}{k+1}(N+1) - 1$. Inverting this relationship to make it unbiased yields the famous WWII MVUE: $\\hat{N} = M + \\frac{M}{k} - 1 = M\\left(1 + \\frac{1}{k}\\right) - 1$."
            }
        ]
    },
    {
        "id": "ch22",
        "number": 22,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Confidence Intervals, Resampling & The Measurement of Uncertainty",
        "lede": "A point estimate without uncertainty is half an answer. We deconstruct the frequentist definition of confidence, explore Student's t distribution, fix the dangerous failure modes of proportion intervals, and master Bradley Efron's non-parametric bootstrap.",
        "sections": [
            {
                "title": "The Frequentist Meaning of Confidence & Student's t",
                "content": """<p>What does a 95% Confidence Interval (CI) actually mean?</p>
<div class="callout warning">
  <p class="callout-title">The Inversion Fallacy</p>
  <p>A 95% confidence interval $[L, U]$ does <strong>NOT</strong> mean: \"There is a 95% probability that the true parameter $\\theta$ lies between $L$ and $U$.\"</p>
  <p>In frequentist statistics, $\\theta$ is a fixed, non-random physical constant. Once the data is observed, $L$ and $U$ are fixed numbers; $\\theta$ is either inside $[L, U]$ or outside it (probability 1 or 0). The 95% probability belongs to the <em>random procedure</em>: if you generate 1,000 intervals from 1,000 independent samples, approximately 950 of those intervals will cover $\\theta$.</p>
</div>
<p><strong>When $\\sigma$ is Unknown (Student's $t$ Distribution):</strong> When replacing population $\\sigma$ with sample standard deviation $s$, the standardized statistic no longer follows a Gaussian, because $s$ introduces its own sampling noise. William Sealy Gosset (publishing under the pseudonym \"Student\" while working at Guinness Brewery) proved that:</p>
<div class="formula-box">$$t = \\frac{\\bar{X} - \\mu}{s / \\sqrt{n}} \\sim t_{n - 1}$$</div>
<p>The $t$-distribution has heavier tails than the normal distribution to compensate for the uncertainty in $s$. A $1 - \\alpha$ confidence interval for $\\mu$ is $\\bar{x} \\pm t_{\\alpha/2, n-1} \\frac{s}{\\sqrt{n}}$. As $n \\to \\infty$, $t_{n-1} \\to \\mathcal{N}(0, 1)$.</p>"""
            },
            {
                "title": "Estimating Proportions: The Wald Breakdown & Modern Fixes",
                "content": """<p>For a binary proportion $p$ (e.g. click-through rate, bug occurrence), introductory courses teach the <em>Wald Interval</em>: $\\hat{p} \\pm z_{\\alpha/2} \\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}$.</p>
<p><strong>The Wald Disaster:</strong> When $p$ is close to 0 or 1, or when $n$ is small, the Wald interval is catastrophic. If a safety test of $n = 100$ runs sees 0 crashes ($\\hat{p} = 0$), the Wald formula outputs $[0, 0]$ with zero margin of error—implying certainty that the crash probability is exactly zero! Even when $n = 100$ and $p = 0.05$, the true coverage probability can dip below $80\\%$ for nominal $95\\%$ intervals.</p>
<p><strong>The Solutions:</strong></p>
<ul>
  <li><strong>Wilson Score Interval:</strong> Derived by inverting the score test without substituting $\\hat{p}$ into the standard error:
  <div class="formula-box">$$\\tilde{p} = \\frac{\\hat{p} + \\frac{z^2}{2n}}{1 + \\frac{z^2}{n}} \\pm \\frac{z}{1 + \\frac{z^2}{n}} \\sqrt{\\frac{\\hat{p}(1 - \\hat{p})}{n} + \\frac{z^2}{4n^2}}$$</div></li>
  <li><strong>Agresti-Coull (\"Add 2 Successes & 2 Failures\") Rule:</strong> For a 95% interval ($z \\approx 2$), simply add 2 successes and 2 failures to the data before applying the standard formula:
  <div class="formula-box">$$\\tilde{n} = n + 4, \\quad \\tilde{X} = X + 2, \\quad \\tilde{p} = \\frac{\\tilde{X}}{\\tilde{n}}, \\quad \\text{CI} = \\tilde{p} \\pm 1.96 \\sqrt{\\frac{\\tilde{p}(1 - \\tilde{p})}{\\tilde{n}}}$$</div>
  This simple adjustment matches the performance of the complex Wilson score interval across almost all parameter regimes.</li>
</ul>"""
            },
            {
                "title": "Bradley Efron's Non-Parametric Bootstrap",
                "content": """<p>What if you need a confidence interval for a metric whose sampling distribution has no known closed formula—such as a 99th percentile, a median, an $F_1$ score, or a complex ratio metric?</p>
<p>In 1979, Bradley Efron formulated the <strong>Bootstrap</strong> based on the <em>Plug-In Principle</em>: replace the unknown population distribution $F$ with the empirical distribution $\\hat{F}_n$ (putting probability $1/n$ on each observed data point).</p>
<div class="cards">
  <div class="card">
    <div class="kicker">Step 1: Resample</div>
    <h4>Sample with Replacement</h4>
    <p>From your original sample of size $n$, draw $n$ observations <em>with replacement</em> to create a bootstrap replicate $\\mathbf{x}^{*(b)}$.</p>
  </div>
  <div class="card">
    <div class="kicker">Step 2: Compute</div>
    <h4>Evaluate the Statistic</h4>
    <p>Calculate your target statistic on the replicate: $\\hat{\\theta}^{*(b)} = g(\\mathbf{x}^{*(b)})$.</p>
  </div>
  <div class="card">
    <div class="kicker">Step 3: Repeat & Percentile</div>
    <h4>Empirical Distribution</h4>
    <p>Repeat $B = 2,000$ to $10,000$ times. The 95% <em>Percentile Bootstrap CI</em> is simply $[\\hat{\\theta}^*_{0.025}, \\hat{\\theta}^*_{0.975}]$, the 2.5th and 97.5th percentiles of the bootstrap distribution.</p>
  </div>
</div>"""
            }
        ],
        "activities": [
            {
                "num": "22.1",
                "title": "Comparing Wald vs Wilson Confidence Intervals",
                "statement": "An automated compiler testing tool runs 50 benchmarks on a new optimization flag. 1 benchmark crashes ($X = 1, n = 50$). Compute the 95% Wald CI, Wilson Score CI, and Agresti-Coull CI. Compare their lower bounds.",
                "solution": "Here $\\hat{p} = 1/50 = 0.02, z = 1.96$. Wald CI: $0.02 \\pm 1.96 \\sqrt{\\frac{0.02(0.98)}{50}} = 0.02 \\pm 0.0388 = [-0.0188, 0.0588]$. The Wald lower bound is negative (-1.88%), an impossible probability! Agresti-Coull: $\\tilde{n} = 54, \\tilde{X} = 3, \\tilde{p} = 3/54 \\approx 0.0556$. $\\text{Margin} = 1.96 \\sqrt{\\frac{0.0556(0.9444)}{54}} \\approx 0.0611 \\implies [0, 0.1167]$ (bounded at 0). Wilson score yields $[0.0035, 0.1051]$, correctly proving that the true crash rate could reasonably be as high as 10.5%."
            },
            {
                "num": "22.2",
                "title": "Bootstrap Median Latency",
                "statement": "Write out the algorithmic pseudo-code to compute a 95% BCa (bias-corrected and accelerated) or percentile bootstrap confidence interval for the median query latency of a database engine from an array `latencies` of length $N$.",
                "solution": "1. Initialize empty list `boot_medians = []`. 2. Loop $b = 1$ to $B = 2000$: draw a sample `resample` of size $N$ from `latencies` with replacement; calculate `m_b = median(resample)`; append `m_b` to `boot_medians`. 3. Sort `boot_medians` in ascending order. 4. Return `[boot_medians[floor(0.025 * B)], boot_medians[ceil(0.975 * B)]]`. This non-parametric interval requires zero distributional assumptions."
            }
        ]
    },
    {
        "id": "ch23",
        "number": 23,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Hypothesis Testing, Decision Theory & A/B Testing in CS",
        "lede": "Hypothesis testing is proof by contradiction in the presence of noise. In software and data science, it forms the mathematical foundation of online experiments, feature flags, and continuous deployment canaries.",
        "sections": [
            {
                "title": "Proof by Contradiction in Noise: The p-Value Defined",
                "content": """<p>In mathematics, proof by contradiction assumes $\\neg P$ and derives an impossibility ($0 = 1$). In empirical science, random variation makes absolute impossibility impossible. Instead, we compute how unlikely the observed data would be under the assumption of no effect:</p>
<ul>
  <li><strong>Null Hypothesis ($H_0$):</strong> The default state (e.g. \"The new recommendation algorithm has the same conversion rate as the existing one\").</li>
  <li><strong>Alternative Hypothesis ($H_1$):</strong> The claim to be demonstrated (\"The new algorithm improves conversion\").</li>
  <li><strong>The $p$-value:</strong> The probability, <em>assuming $H_0$ is true</em>, of observing a test statistic at least as extreme as the one actually computed:
  <div class="formula-box">$$p = P(T(X) \\ge t_{\\text{obs}} \\mid H_0)$$</div></li>
</ul>
<div class="callout unknown">
  <p class="callout-title">The ASA Statement: What the p-Value is NOT</p>
  <ul>
    <li>The $p$-value is <strong>NOT</strong> the probability that the null hypothesis is true: $p \\neq P(H_0 \\mid \\text{data})$.</li>
    <li>$1 - p$ is <strong>NOT</strong> the probability that the alternative hypothesis is true.</li>
    <li>A non-significant $p$-value ($p > 0.05$) does <strong>NOT</strong> mean the effect is zero (\"Absence of evidence is not evidence of absence\"). It simply means the sample size lacked power to distinguish the effect from noise.</li>
  </ul>
</div>"""
            },
            {
                "title": "The Decision Matrix: Type I Error, Type II Error & Power",
                "content": """<p>Statistical decisions map onto a $2 \\times 2$ truth table:</p>
<table style="width:100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="border-bottom: 2px solid var(--border);">
      <th style="text-align:left; padding:8px;">Decision</th>
      <th style="text-align:left; padding:8px;">$H_0$ is Actually True</th>
      <th style="text-align:left; padding:8px;">$H_0$ is Actually False ($H_1$ True)</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding:8px;"><strong>Reject $H_0$ (Positive)</strong></td>
      <td style="padding:8px; color:#c53030;"><strong>Type I Error ($\\alpha$)</strong><br>False Alarm (False Positive)</td>
      <td style="padding:8px; color:#2f855a;"><strong>Correct Decision ($1 - \\beta$)</strong><br>Statistical Power (True Positive)</td>
    </tr>
    <tr>
      <td style="padding:8px;"><strong>Fail to Reject $H_0$ (Negative)</strong></td>
      <td style="padding:8px; color:#2f855a;"><strong>Correct Decision ($1 - \\alpha$)</strong><br>Specificity (True Negative)</td>
      <td style="padding:8px; color:#c53030;"><strong>Type II Error ($\\beta$)</strong><br>Missed Opportunity (False Negative)</td>
    </tr>
  </tbody>
</table>
<p><strong>Effect Size:</strong> A test can be statistically significant ($p < 0.001$) while being practically trivial if $n$ is massive (e.g. improving click-through rate by $0.00001\\%$ with 10 million users). <em>Cohen's $d = \\frac{\\mu_1 - \\mu_2}{\\sigma}$</em> measures the standardized difference independent of sample size.</p>"""
            },
            {
                "title": "Rigorous A/B Testing: Sizing & The Peeking Problem",
                "content": """<p><strong>1. Sample Size Determination:</strong> Before running an experiment, you must calculate the sample size per variant required to detect a Minimum Detectable Effect (MDE) $\\delta$ with significance level $\\alpha$ and power $1 - \\beta$:</p>
<div class="formula-box">$$n \\approx 2 \\left( \\frac{z_{\\alpha/2} + z_\\beta}{\\delta / \\sigma} \\right)^2$$</div>
<p>For standard thresholds $\\alpha = 0.05$ ($z_{\\alpha/2} = 1.96$) and power $80\\%$ ($z_\\beta = 0.84$), $(1.96 + 0.84)^2 = 7.84 \\approx 8$, giving the rule-of-thumb: $n \\approx \\frac{16 \\sigma^2}{\\delta^2}$.</p>
<p><strong>2. The Peeking Problem (Continuous Monitoring Inflation):</strong></p>
<div class="callout warning">
  <p class="callout-title">Why Checking Dashboards Daily Destroys A/B Tests</p>
  <p>Engineers often deploy an A/B test and check the dashboard daily: \"If $p < 0.05$, ship the feature immediately! Otherwise, keep running.\"</p>
  <p>Under $H_0$, the test statistic performs a random walk. By the Law of the Iterated Logarithm, an unconstrained random walk will cross any fixed threshold with probability 1 if monitored long enough. Continuously checking an unadjusted test across 10 checkpoints inflates the true false positive rate from $5\\%$ to over $22\\%$; checking continuously inflates it to over $40\\%$!</p>
  <p><strong>Remedies:</strong> Pre-commit to fixed sample size $n$; use sequential testing methods (Wald's Sequential Probability Ratio Test, SPRT); or apply group sequential boundaries (O'Brien-Fleming or alpha-spending functions).</p>
</div>"""
            }
        ],
        "activities": [
            {
                "num": "23.1",
                "title": "A/B Test Sizing for E-Commerce Checkout",
                "statement": "An e-commerce site has a baseline checkout conversion rate of $p = 10\\%$. The team wants to detect an absolute lift of $0.5\\%$ (from $10\\%$ to $10.5\\%$, so $\\delta = 0.005$) with $80\\%$ power at $\\alpha = 0.05$. How many users are needed per variant?",
                "solution": "Here $p_1 = 0.10, p_2 = 0.105$, pooled variance $\\sigma^2 \\approx p(1-p) = 0.10(0.90) = 0.09$. Using the formula $n = 2\\left(\\frac{z_{0.025} + z_{0.20}}{\\delta}\\right)^2 \\sigma^2$: $z_{0.025} = 1.96, z_{0.20} = 0.8416$, $(1.96 + 0.8416)^2 = (2.8016)^2 \\approx 7.849$. $n \\approx 2 \\times 7.849 \\times \\frac{0.09}{(0.005)^2} = 15.698 \\times \\frac{0.09}{0.000025} = 15.698 \\times 3,600 \\approx 56,513$ users per variant (over 113,000 users total)."
            },
            {
                "num": "23.2",
                "title": "The Peeking Inflation Proof",
                "statement": "Suppose an experiment is checked at $K = 2$ independent interim stages with equal sample sizes under $H_0$, rejecting if either $|Z_1| > 1.96$ or $|Z_2| > 1.96$. Calculate the actual Type I error rate if the two tests were uncorrelated, and explain why interim tests are positively correlated.",
                "solution": "If the tests were independent, $P(\\text{Type I}) = 1 - (1 - 0.05)^2 = 1 - 0.9025 = 9.75\\%$ (nearly double $\\alpha$). In reality, $Z_1$ and $Z_2$ share data: $Z_2 = \\frac{1}{\\sqrt{2}}Z_1 + \\frac{1}{\\sqrt{2}}Z_{\\text{new}}$, so $\\operatorname{Corr}(Z_1, Z_2) = 1/\\sqrt{2} \\approx 0.707$. Integrating the bivariate Gaussian shows the actual false positive rate is approximately $8.3\\%$—still a 66% relative inflation over nominal $\\alpha = 5\\%$. Proper sequential testing requires tighter interim thresholds (e.g. $Z_1 > 2.79, Z_2 > 1.98$ via O'Brien-Fleming)."
            }
        ]
    },
    {
        "id": "ch24",
        "number": 24,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Multiple Testing, P-Hacking & The Crisis of Replication",
        "lede": "When you test one hypothesis at alpha = 0.05, the false alarm risk is 5%. When you test 100 microservice metrics or run 10,000 gene expression scans, a false alarm is mathematically guaranteed unless you control for multiplicity.",
        "sections": [
            {
                "title": "The Multiplicity Curse & Family-Wise Error Rate (FWER)",
                "content": """<p>Suppose an automated monitoring system tests $m$ independent metrics between a canary deploy and production baseline. If the deploy has zero true effect ($H_0$ is true for all $m$ metrics) and each test is run at $\\alpha = 0.05$:</p>
<div class="formula-box">$$P(\\ge 1 \\text{ False Alarm}) = 1 - (1 - \\alpha)^m$$</div>
<ul>
  <li>For $m = 10$: $P(\\ge 1 \\text{ False Alarm}) = 1 - (0.95)^{10} = 40.1\\%$.</li>
  <li>For $m = 50$: $P(\\ge 1 \\text{ False Alarm}) = 1 - (0.95)^{50} = 92.3\\%$.</li>
  <li>For $m = 100$: $P(\\ge 1 \\text{ False Alarm}) = 1 - (0.95)^{100} = 99.4\\%$.</li>
</ul>
<p>The <strong>Family-Wise Error Rate (FWER)</strong> is the probability of committing at least one Type I error among the entire family of $m$ tests: $\\text{FWER} = P(V \\ge 1)$.</p>"""
            },
            {
                "title": "Controlling FWER: Bonferroni & Holm's Step-Down",
                "content": """<p><strong>1. The Bonferroni Correction:</strong> To guarantee $\\text{FWER} \\le \\alpha$, test each individual hypothesis at significance level $\\alpha' = \\frac{\\alpha}{m}$.</p>
<p><strong>Proof from Boole's Inequality:</strong> Let $E_i$ be the event of a Type I error on test $i$. Then:
<div class="formula-box">$$\\text{FWER} = P\\left(\\bigcup_{i=1}^m E_i\\right) \\le \\sum_{i=1}^m P(E_i) = m \\left(\\frac{\\alpha}{m}\\right) = \\alpha. \\quad \\blacksquare$$</div>
<p>While mathematically bulletproof, Bonferroni is savagely conservative when $m$ is large, destroying statistical power.</p>
<p><strong>2. Holm-Bonferroni Step-Down Procedure:</strong> A strictly more powerful method that controls FWER at level $\\alpha$ without any independence assumptions:</p>
<ol>
  <li>Sort all $m$ $p$-values in ascending order: $p_{(1)} \\le p_{(2)} \\le \\dots \\le p_{(m)}$.</li>
  <li>For $k = 1, 2, \\dots, m$, compare $p_{(k)}$ to the threshold $\\frac{\\alpha}{m - k + 1}$.</li>
  <li>Stop at the first $k$ where $p_{(k)} > \\frac{\\alpha}{m - k + 1}$. Reject all $H_{(1)}, \\dots, H_{(k-1)}$; fail to reject the remainder.</li>
</ol>"""
            },
            {
                "title": "False Discovery Rate (FDR) & Benjamini-Hochberg",
                "content": """<p>In high-throughput fields (genomics, search ranking, feature importance across thousands of signals), controlling FWER is too strict. We are willing to tolerate a few false positives if we discover hundreds of real effects.</p>
<p>In 1995, Yoav Benjamini and Yosef Hochberg introduced the <strong>False Discovery Rate (FDR)</strong>: the expected proportion of false discoveries among all rejected hypotheses:</p>
<div class="formula-box">$$\\text{FDR} = \\mathbb{E}[Q] = \\mathbb{E}\\left[\\frac{V}{\\max(R, 1)}\\right]$$</div>
<p>where $V$ is the number of false rejections and $R$ is total rejections.</p>
<p><strong>The Benjamini-Hochberg (BH) Algorithm:</strong> To control FDR at target level $q^*$ (e.g. $10\\%$):</p>
<ol>
  <li>Sort the $m$ $p$-values: $p_{(1)} \\le p_{(2)} \\le \\dots \\le p_{(m)}$.</li>
  <li>Find the largest index $k$ such that:
  <div class="formula-box">$$p_{(k)} \\le \\frac{k}{m} q^*$$</div></li>
  <li>Reject all hypotheses $H_{(1)}, H_{(2)}, \\dots, H_{(k)}$.</li>
</ol>
<p>BH adapts to the data: the threshold grows linearly with rank $k$, providing dramatically greater power than Bonferroni while bounding the proportion of bogus discoveries.</p>"""
            }
        ],
        "activities": [
            {
                "num": "24.1",
                "title": "Microservice Alert Canaries with FDR",
                "statement": "A deployment canary evaluates $m = 500$ performance metrics. 5 metrics yield raw $p$-values: 0.0001, 0.0008, 0.003, 0.008, 0.02. All other 495 metrics have $p > 0.10$. Determine which metrics are flagged under: (a) Unadjusted $\\alpha = 0.05$; (b) Bonferroni at $\\alpha = 0.05$; (c) Benjamini-Hochberg at $q^* = 0.05$.",
                "solution": "(a) Unadjusted: All 5 have $p < 0.05$ (high false alarm risk across 500 tests). (b) Bonferroni threshold: $\\alpha/m = 0.05/500 = 0.0001$. Only metric 1 ($0.0001 \\le 0.0001$) is rejected. Metric 2 is discarded! (c) Benjamini-Hochberg thresholds $\\frac{k}{500}(0.05) = k \\times 0.0001$: for $k=1$: $0.0001 \\le 0.0001$ (pass); for $k=2$: $0.0008 > 0.0002$ (fail); for $k=3$: $0.003 > 0.0003$. Largest passing $k = 1$. BH rejects metric 1 at $q^* = 0.05$."
            },
            {
                "num": "24.2",
                "title": "Dissecting P-Hacking & HARKing",
                "statement": "Define 'HARKing' (Hypothesizing After Results are Known) and 'Researcher Degrees of Freedom', and state two architectural defenses in modern machine learning pipelines.",
                "solution": "Researcher degrees of freedom refer to post-hoc decisions made during data analysis: trying multiple outlier exclusion rules, transforming variables, slicing demographic sub-populations, or trying multiple evaluation windows until $p < 0.05$ appears. HARKing occurs when this post-hoc exploratory finding is retroactively framed as a prior hypothesis. Architectural defenses: 1. Strict train/validation/test holdout sets where the test set is locked and evaluated only once; 2. Pre-registration of analysis plans (specifying metrics, transformations, and sample sizes prior to data collection)."
            }
        ]
    },
    {
        "id": "ch25",
        "number": 25,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Correlation, Regression & Modeling Continuous Relationships",
        "lede": "Linear regression is not merely fitting a line through dots; it is an orthogonal projection in Hilbert space that reveals how continuous variables co-vary, when models mislead, and why extreme values regress toward mediocrity.",
        "sections": [
            {
                "title": "Pearson Correlation as the Cosine of Centered Vectors",
                "content": """<p>The sample covariance measures joint linear variability: $s_{xy} = \\frac{1}{n-1}\\sum (x_i - \\bar{x})(y_i - \\bar{y})$. The Pearson correlation coefficient standardizes covariance into a scale-invariant number in $[-1, 1]$:</p>
<div class="formula-box">$$r = \\frac{\\sum_{i=1}^n (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2} \\sqrt{\\sum (y_i - \\bar{y})^2}}$$</div>
<p><strong>The Geometric Meaning:</strong> Center the vectors $\\tilde{\\mathbf{x}} = \\mathbf{x} - \\bar{x}\\mathbf{1}$ and $\\tilde{\\mathbf{y}} = \\mathbf{y} - \\bar{y}\\mathbf{1}$ in $\\mathbb{R}^n$. The dot product is $\\tilde{\\mathbf{x}} \\cdot \\tilde{\\mathbf{y}} = \\|\\tilde{\\mathbf{x}}\\| \\|\\tilde{\\mathbf{y}}\\| \\cos \\theta$. Therefore:</p>
<div class="formula-box">$$r = \\cos \\theta$$</div>
<p>Correlation is literally the cosine of the angle between centered data vectors in high-dimensional space! When vectors are parallel, $\\theta = 0^\\circ \\implies r = 1$. When orthogonal, $\\theta = 90^\\circ \\implies r = 0$.</p>
<div class="callout warning">
  <p class="callout-title">Anscombe's Quartet & The Datasaurus Dozen</p>
  <p>In 1973, Francis Anscombe constructed four synthetic datasets with identical summary statistics: mean of $X = 9.0$, variance of $X = 11.0$, mean of $Y = 7.5$, variance of $Y = 4.12$, correlation $r = 0.816$, and regression line $y = 3.0 + 0.5x$. Yet plotting them reveals: Dataset 1 is linear; Dataset 2 is a smooth parabola ($y = ax^2$); Dataset 3 is a line with one outlier; Dataset 4 is a vertical cluster with one extreme leverage point. <strong>Always visualize data before trusting summary metrics.</strong></p>
</div>"""
            },
            {
                "title": "Ordinary Least Squares (OLS) Calculus Derivation",
                "content": """<p>Consider the model $y_i = \\beta_0 + \\beta_1 x_i + \\epsilon_i$. We seek $\\hat{\\beta}_0, \\hat{\\beta}_1$ that minimize the Sum of Squared Residuals (SSR):</p>
<div class="formula-box">$$S(\\beta_0, \\beta_1) = \\sum_{i=1}^n (y_i - \\beta_0 - \\beta_1 x_i)^2$$</div>
<p>Taking partial derivatives and setting to zero:</p>
<div class="formula-box">$$\\frac{\\partial S}{\\partial \\beta_0} = -2 \\sum_{i=1}^n (y_i - \\beta_0 - \\beta_1 x_i) = 0 \\implies n \\beta_0 + \\beta_1 \\sum x_i = \\sum y_i \\implies \\hat{\\beta}_0 = \\bar{y} - \\hat{\\beta}_1 \\bar{x}$$</div>
<p>Substituting $\\beta_0$ into $\\frac{\\partial S}{\\partial \\beta_1} = -2 \\sum x_i (y_i - \\beta_0 - \\beta_1 x_i) = 0$ yields the Normal Equations:</p>
<div class="formula-box">$$\\hat{\\beta}_1 = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2} = \\frac{s_{xy}}{s_x^2} = r \\frac{s_y}{s_x}$$</div>
<p><strong>Regression to the Mean:</strong> Standardize variables: $z_y = \\frac{y - \\bar{y}}{s_y}$ and $z_x = \\frac{x - \\bar{x}}{s_x}$. The regression equation simplifies to $\\hat{z}_y = r z_x$. Because $|r| \\le 1$, the predicted outcome $\\hat{z}_y$ is always closer to zero (the mean) than $z_x$. Sir Francis Galton discovered this studying tall parents whose children were on average shorter than their parents.</p>"""
            },
            {
                "title": "The Gauss-Markov Theorem & Residual Diagnostics",
                "content": """<p><strong>The Gauss-Markov Theorem:</strong> Under the conditions that errors have zero mean ($\\mathbb{E}[\\epsilon] = 0$), constant variance (homoscedasticity $\\operatorname{Var}(\\epsilon_i) = \\sigma^2$), and are uncorrelated ($\\operatorname{Cov}(\\epsilon_i, \\epsilon_j) = 0$), the OLS estimator is <strong>BLUE</strong> (Best Linear Unbiased Estimator): it has the lowest variance among all possible linear unbiased estimators.</p>
<p><strong>Evaluating Model Quality:</strong></p>
<ul>
  <li><strong>Coefficient of Determination ($R^2$):</strong> $R^2 = 1 - \\frac{\\text{SS}_{\\text{res}}}{\\text{SS}_{\\text{tot}}}$, the proportion of variance explained by the model. In simple linear regression, $R^2 = r^2$.</li>
  <li><strong>Residual Diagnostics:</strong> Never declare a model valid from $R^2$ alone. Inspect:
    <ul>
      <li><em>Residuals vs Fitted:</em> Must look like a featureless horizontal cloud. Curved bands indicate missed non-linearity; funnel shapes indicate heteroscedasticity (expanding variance).</li>
      <li><em>Normal Q-Q Plot:</em> Checks if standardized residuals follow the diagonal, revealing heavy tails.</li>
    </ul>
  </li>
</ul>"""
            }
        ],
        "activities": [
            {
                "num": "25.1",
                "title": "Deriving OLS Slope and Intercept",
                "statement": "Given 5 pairs of data points: $(1, 2), (2, 3), (3, 5), (4, 4), (5, 6)$. Compute $\\bar{x}, \\bar{y}, s_{xx}, s_{xy}$, the regression line $\\hat{y} = \\hat{\\beta}_0 + \\hat{\\beta}_1 x$, and the coefficient of determination $R^2$.",
                "solution": "$\\sum x = 15 \\implies \\bar{x} = 3$. $\\sum y = 20 \\implies \\bar{y} = 4$. Deviations $(x - 3)$: $-2, -1, 0, 1, 2 \\implies \\sum (x-\\bar{x})^2 = 4 + 1 + 0 + 1 + 4 = 10$. Deviations $(y - 4)$: $-2, -1, 1, 0, 2 \\implies \\sum (y-\\bar{y})^2 = 4 + 1 + 1 + 0 + 4 = 10$. Cross-products $(x-\\bar{x})(y-\\bar{y})$: $(-2)(-2) + (-1)(-1) + (0)(1) + (1)(0) + (2)(2) = 4 + 1 + 0 + 0 + 4 = 9$. $\\hat{\\beta}_1 = \\frac{s_{xy}}{s_{xx}} = \\frac{9}{10} = 0.9$. $\\hat{\\beta}_0 = \\bar{y} - \\hat{\\beta}_1 \\bar{x} = 4 - 0.9(3) = 1.3$. The regression equation is $\\hat{y} = 1.3 + 0.9x$. $r = \\frac{s_{xy}}{\\sqrt{s_{xx}s_{yy}}} = \\frac{9}{\\sqrt{10 \\times 10}} = 0.9 \\implies R^2 = r^2 = 0.81$ (81% of variance explained)."
            },
            {
                "num": "25.2",
                "title": "Regression to the Mean in Competitive Gaming",
                "statement": "In an esports tournament, Season 1 score $X$ and Season 2 score $Y$ each follow a distribution with mean 100 and standard deviation 15, with correlation $r = 0.60$. A rookie scores 130 in Season 1. What is their expected score in Season 2?",
                "solution": "Convert Season 1 score to a standard $z$-score: $z_x = \\frac{130 - 100}{15} = +2.0$ (2 standard deviations above average). By regression to the mean: $\\hat{z}_y = r z_x = 0.60(2.0) = +1.20$. Converting back to raw units: $\\hat{y} = \\bar{y} + \\hat{z}_y s_y = 100 + 1.20(15) = 118$. The player is expected to score 118—still above average, but lower than Season 1. This drop is a purely statistical consequence of noise rather than fatigue or complacency."
            }
        ]
    },
    {
        "id": "ch26",
        "number": 26,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Causal Inference, Confounding & Simpson's Paradox",
        "lede": "Correlation does not imply causation, but neither does it imply ignorance. With Judea Pearl's causal directed acyclic graphs (DAGs), potential outcomes, and quasi-experimental techniques, we can rigorously determine when an association reflects reality.",
        "sections": [
            {
                "title": "The Three Sources of Association",
                "content": """<p>Observing a statistical association between variables $X$ and $Y$ can arise from exactly three structural mechanisms:</p>
<ol>
  <li><strong>Causation ($X \\to Y$):</strong> Changing $X$ physically alters $Y$ through a causal mechanism.</li>
  <li><strong>Reverse Causality ($Y \\to X$):</strong> $Y$ causes $X$ (e.g. users who spend more time in an app buy more items, but buying items also causes them to spend time in the app).</li>
  <li><strong>Confounding ($X \\leftarrow Z \\to Y$):</strong> A third variable $Z$ (the confounder) causes both $X$ and $Y$, inducing a spurious correlation between them even if no direct causal link exists.</li>
</ol>
<p><strong>The Gold Standard: Randomized Controlled Trials (RCTs):</strong> Randomly assigning $X$ severs all incoming arrows into $X$ ($do(X=x)$ in Pearl's notation), eliminating all confounding paths and guaranteeing that any remaining association is causal.</p>"""
            },
            {
                "title": "Simpson's Paradox & The Berkeley Admissions Study",
                "content": """<p><strong>Simpson's Paradox</strong> occurs when a statistical trend appears in multiple subgroups, but reverses or disappears when the groups are aggregated.</p>
<div class="callout warning">
  <p class="callout-title">The UC Berkeley Admissions Study (1973)</p>
  <p>UC Berkeley was sued for gender bias after graduate admissions showed men were accepted at a significantly higher rate than women (44% vs 35%).</p>
  <p>Statisticians Peter Bickel et al. examined the department-level data. In almost every individual department, women had an <em>equal or higher</em> acceptance rate than men! How could both facts be true simultaneously?</p>
  <p><strong>The Confounder:</strong> Women applied disproportionately to competitive departments (e.g. English, Humanities) with very low acceptance rates for both genders. Men applied disproportionately to engineering and chemistry, which had high acceptance rates and large quotas. Choice of department was a massive confounder that inverted the aggregate slope.</p>
</div>"""
            },
            {
                "title": "Judea Pearl's Causal DAGs & The Three Junctions",
                "content": """<p>In a Causal Directed Acyclic Graph (DAG), nodes represent variables and directed arrows represent direct causal influences. Every path between $X$ and $Y$ is composed of three elementary junctions:</p>
<ul>
  <li><strong>The Chain ($X \\to M \\to Y$):</strong> $M$ is a mediator. $X$ and $Y$ are correlated. <em>Conditioning on $M$ blocks the path.</em></li>
  <li><strong>The Fork ($X \\leftarrow Z \\to Y$):</strong> $Z$ is a confounder. Induces a non-causal backdoor path. <em>Conditioning on $Z$ blocks the backdoor path and removes the spurious correlation.</em></li>
  <li><strong>The Collider ($X \\to C \\leftarrow Y$):</strong> Two independent causes point into a common effect $C$. $X$ and $Y$ are naturally uncorrelated. <strong>Conditioning on a collider OPENS the path and induces spurious correlation!</strong></li>
</ul>
<p><strong>Berkson's Fallacy (Collider Stratification Bias):</strong> Why does it seem that \"handsome men are rude\" or \"fast algorithms have bad memory usage\"? If you sample only candidates hired at a company that requires either high talent OR high sociability, conditioning on the collider (Hired = 1) induces a strong negative correlation between talent and sociability among employees.</p>"""
            }
        ],
        "activities": [
            {
                "num": "26.1",
                "title": "Resolving Simpson's Paradox with Stratification",
                "statement": "Hospital A treats 100 severe patients (10 survive) and 900 mild patients (810 survive). Hospital B treats 900 severe patients (180 survive) and 100 mild patients (95 survive). Calculate the survival rate in each hospital overall and within each severity stratum, and determine which hospital provides superior medical care.",
                "solution": "Stratum 1 (Severe): Hospital A survival = 10/100 = 10%; Hospital B survival = 180/900 = 20% (Hospital B is twice as good). Stratum 2 (Mild): Hospital A survival = 810/900 = 90%; Hospital B survival = 95/100 = 95% (Hospital B is superior). Overall: Hospital A = (10 + 810)/1000 = 820/1000 = 82%. Hospital B = (180 + 95)/1000 = 275/1000 = 27.5%. In the aggregate, Hospital A looks vastly superior (82% vs 27.5%), but Hospital B is superior for both patient types! The aggregate number is inverted because Hospital B is a regional trauma center handling 90% severe cases."
            },
            {
                "num": "26.2",
                "title": "Collider Bias in Software Bug Tracking",
                "statement": "In a software codebase, a bug's Complexity ($X$) and Security Impact ($Y$) are independent. However, bugs are escalated to emergency status ($C = 1$) if either $X = 1$ or $Y = 1$. Prove using conditional probability that conditioning on $C = 1$ induces a negative correlation between Complexity and Security Impact.",
                "solution": "Let $X, Y \\in \\{0, 1\\}$ be independent fair Bernoulli(0.5) variables: $P(X=1) = P(Y=1) = 0.5$, so $P(X=1, Y=1) = 0.25$. Escalation condition: $C = X \\lor Y$. The sample space for $C = 1$ has 3 equally likely outcomes: $(1, 0), (0, 1), (1, 1)$, each with probability $1/3$. In this conditioned space: $P(X=1 \\mid C=1) = 2/3$. However, $P(X=1 \\mid Y=1, C=1) = 1/2$. Because $1/2 < 2/3$, knowing a bug has high security impact makes it less likely to be complex given that it was escalated ($P(X \\mid Y, C) \\neq P(X \\mid C)$). Conditioning on the collider induces negative correlation."
            }
        ]
    },
    {
        "id": "ch27",
        "number": 27,
        "part": "Part III: Essential Statistics for Data Science, Research & CS",
        "title": "Statistical Machine Learning & Streaming Algorithms in Computer Science",
        "lede": "Modern data infrastructure processes billions of events per second under strict memory constraints. Statistical machine learning and streaming sketches marry probability theory with algorithmic design to solve massive-scale prediction and cardinality estimation.",
        "sections": [
            {
                "title": "The Bias-Variance Tradeoff Decomposition",
                "content": """<p>Suppose our true data-generating process is $Y = f(X) + \\epsilon$ with $\\mathbb{E}[\\epsilon] = 0$ and $\\operatorname{Var}(\\epsilon) = \\sigma^2$. Given a training set $\\mathcal{D}$, our learning algorithm fits $\\hat{f}(X)$. For a test point $x_0$, the expected prediction error decomposes algebraically:</p>
<div class="formula-box">$$\\mathbb{E}\\left[(Y - \\hat{f}(x_0))^2\\right] = \\underbrace{\\left(f(x_0) - \\mathbb{E}[\\hat{f}(x_0)]\\right)^2}_{\\operatorname{Bias}^2(\\hat{f})} + \\underbrace{\\mathbb{E}\\left[(\\hat{f}(x_0) - \\mathbb{E}[\\hat{f}(x_0)])^2\\right]}_{\\operatorname{Variance}(\\hat{f})} + \\underbrace{\\sigma^2}_{\\text{Irreducible Noise}}$$</div>
<ul>
  <li><strong>Bias:</strong> Error from erroneous assumptions in the model (underfitting, e.g. fitting a straight line to a sine wave).</li>
  <li><strong>Variance:</strong> Error from sensitivity to small fluctuations in the training set (overfitting, e.g. fitting a 20th-degree polynomial).</li>
  <li><strong>Irreducible Noise:</strong> The inherent randomness $\\sigma^2$ in the system that no model can eliminate.</li>
</ul>"""
            },
            {
                "title": "Regularization as Bayesian Priors",
                "content": """<p>In machine learning, we control model variance by adding a penalty on weight magnitudes to the loss function $\\min_w \\mathcal{L}(w) + \\lambda \\Omega(w)$:</p>
<ul>
  <li><strong>$L_2$ Regularization (Ridge / Weight Decay):</strong> $\\Omega(w) = \\sum_{j=1}^p w_j^2$. Corresponds exactly to placing a Gaussian prior on the weights: $w_j \\sim \\mathcal{N}(0, \\tau^2)$. Shrinks all coefficients toward zero smoothly.</li>
  <li><strong>$L_1$ Regularization (Lasso):</strong> $\\Omega(w) = \\sum_{j=1}^p |w_j|$. Corresponds exactly to placing a Laplace prior on the weights: $w_j \\sim \\operatorname{Laplace}(0, b)$. Because the $L_1$ constraint has sharp corners on coordinate axes, it drives coefficients to exactly zero, performing automatic feature selection.</li>
</ul>"""
            },
            {
                "title": "Classification Metrics Beyond Accuracy & ROC-AUC",
                "content": """<p><strong>The Accuracy Paradox:</strong> If a cybersecurity detector sees $99.99\\%$ benign traffic and $0.01\\%$ malicious packets, a trivial model that always predicts \"Benign\" achieves $99.99\\%$ accuracy while being utterly useless.</p>
<p><strong>Confusion Matrix & Metrics:</strong></p>
<ul>
  <li><strong>Precision:</strong> $\\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$ (When we alert, how often are we right?).</li>
  <li><strong>Recall (Sensitivity):</strong> $\\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$ (What fraction of actual attacks did we catch?).</li>
  <li><strong>$F_1$-Score:</strong> Harmonic mean of Precision and Recall: $F_1 = 2 \\frac{P \\cdot R}{P + R}$.</li>
  <li><strong>ROC-AUC (Area Under the ROC Curve):</strong> The ROC curve plots True Positive Rate vs False Positive Rate across all classification thresholds.
  <br><strong>The Probabilistic Interpretation:</strong> The AUC is mathematically equal to the probability that the classifier ranks a randomly chosen positive example higher than a randomly chosen negative example:
  <div class="formula-box">$$\\text{AUC} = P\\left(\\hat{s}(X^+) > \\hat{s}(X^-)\\right)$$</div></li>
</ul>"""
            },
            {
                "title": "Big Data Streaming Sketches: Reservoir Sampling & HyperLogLog",
                "content": """<p>When processing massive streams with billions of items, retaining the full dataset in memory is impossible. CS sketches solve this using randomized streaming algorithms:</p>
<div class="cards">
  <div class="card">
    <div class="kicker">Reservoir Sampling</div>
    <h4>Algorithm R (Alan G. Waterman)</h4>
    <p>Sample $k$ uniform items from a stream of unknown, unbounded length $N$ in a single pass with $O(k)$ memory:</p>
    <ol>
      <li>Fill reservoir with the first $k$ items.</li>
      <li>For each subsequent item $t > k$, generate a random integer $r \\in \\{1, 2, \\dots, t\\}$.</li>
      <li>If $r \\le k$, replace reservoir item $r$ with item $t$.</li>
    </ol>
    <p>At every step $N$, every item seen so far has an exact, uniform inclusion probability of $\\frac{k}{N}$.</p>
  </div>
  <div class="card">
    <div class="kicker">HyperLogLog</div>
    <h4>Philippe Flajolet's Cardinality Sketch</h4>
    <p>Estimate the number of distinct elements (cardinality) in a stream of billions of events using only 1.5 KB of memory:</p>
    <p>Hash items uniformly to 64-bit integers. The probability that a hash value ends in $k$ consecutive zeros is $2^{-(k+1)}$. Observing a hash with $k$ trailing zeros implies approximately $2^k$ distinct items have been seen. HyperLogLog partitions the stream into $m = 2^p$ registers, records the maximum trailing zeros per register, and combines them using the harmonic mean to neutralize outlier hash values, achieving a standard error of $\\frac{1.04}{\\sqrt{m}}$.</p>
  </div>
</div>"""
            }
        ],
        "activities": [
            {
                "num": "27.1",
                "title": "Induction Proof of Reservoir Sampling",
                "statement": "Prove by mathematical induction that in Reservoir Sampling (Algorithm R), after processing $n$ items ($n \\ge k$), the probability that any specific item $i \\in \\{1, \\dots, n\\}$ is in the reservoir is exactly $\\frac{k}{n}$.",
                "solution": "Base Case ($n = k$): The first $k$ items are placed into the reservoir with probability 1 = $k/k$. Induction Hypothesis: Assume that after processing $n$ items, every item has probability $P(\\text{in reservoir}) = \\frac{k}{n}$. Induction Step: When item $n + 1$ arrives, it is selected with probability $\\frac{k}{n + 1}$. For any previously selected item $i$, it remains in the reservoir if either: (a) item $n+1$ was not selected (prob $1 - \\frac{k}{n+1}$); or (b) item $n+1$ was selected, but item $i$ was not the one replaced (prob $\\frac{k}{n+1} \\times \\left(1 - \\frac{1}{k}\\right) = \\frac{k-1}{n+1}$). Thus, $P(i \\text{ retained} \\mid i \\text{ was in}) = \\left(1 - \\frac{k}{n+1}\\right) + \\frac{k-1}{n+1} = \\frac{n+1 - k + k - 1}{n+1} = \\frac{n}{n+1}$. By the multiplication rule, $P(i \\text{ in reservoir at step } n+1) = \\frac{k}{n} \\times \\frac{n}{n+1} = \\frac{k}{n+1}$. The induction holds for all $n \\ge k$."
            },
            {
                "num": "27.2",
                "title": "The ROC-AUC Ranking Identity Proof",
                "statement": "Prove mathematically that the Area Under the Receiver Operating Characteristic Curve (ROC-AUC) is identical to the Mann-Whitney $U$ statistic: $\\text{AUC} = \\frac{1}{n_+ n_-} \\sum_{i=1}^{n_+} \\sum_{j=1}^{n_-} \\mathbf{1}(s_i^+ > s_j^-)$.",
                "solution": "The ROC curve is parameterized by the classification threshold $\\theta \\in (-\\infty, \\infty)$. At any threshold $\\theta$, True Positive Rate is $\\text{TPR}(\\theta) = P(s^+ > \\theta)$ and False Positive Rate is $\\text{FPR}(\\theta) = P(s^- > \\theta)$. Letting $u = \\text{FPR}(\\theta)$, we have $du = -f_{s^-}(\\theta)d\\theta$. The area under the curve is $\\int_0^1 \\text{TPR}(u) du = \\int_{-\\infty}^\\infty P(s^+ > \\theta) f_{s^-}(\\theta) d\\theta = \\mathbb{E}_{s^-}\\left[P(s^+ > s^- \\mid s^-)\\right] = P(s^+ > s^-)$. Replacing expectations with sample averages across all $n_+$ positive scores and $n_-$ negative scores yields the Mann-Whitney $U$ statistic $\\frac{1}{n_+ n_-} \\sum_{i=1}^{n_+} \\sum_{j=1}^{n_-} \\mathbf{1}(s_i^+ > s_j^-)$."
            }
        ]
    }
]
