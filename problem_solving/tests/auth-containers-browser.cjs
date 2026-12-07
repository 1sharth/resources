const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  // 1. Test cs-auth-crypto.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/cs-auth-crypto.html');
  const authLabs=page.locator('.concept-lab');
  assert.equal(await authLabs.count(),4,'Expected 4 auth/crypto concept labs');

  // Crypto Lab 0: Six Primitives
  const clab0=authLabs.nth(0);
  assert.match(await clab0.locator('h3').innerText(),/Explore six crypto primitives/);
  // Base64 + Tampered
  await clab0.locator('[data-prim]').selectOption({index:0});
  await clab0.locator('[data-tamper]').selectOption({index:1});
  assert.match(await clab0.locator('[role=status]').innerText(),/Tampered message accepted/);
  // MAC HMAC-SHA256 + Tampered
  await clab0.locator('[data-prim]').selectOption({index:2});
  assert.match(await clab0.locator('[role=status]').innerText(),/Tag verification failed.*Message rejected/);
  // AES-256-GCM + Tampered
  await clab0.locator('[data-prim]').selectOption({index:3});
  assert.match(await clab0.locator('[role=status]').innerText(),/AEAD tag mismatch.*plaintext never exposed/);
  // Ed25519 + Tampered
  await clab0.locator('[data-prim]').selectOption({index:5});
  assert.match(await clab0.locator('[role=status]').innerText(),/FORGERY DETECTED.*Rejected!/);

  // Crypto Lab 1: Envelope Encryption
  const clab1=authLabs.nth(1);
  assert.match(await clab1.locator('h3').innerText(),/Trace AWS KMS envelope encryption/);
  // Step through Write path
  await clab1.locator('[data-step]').click(); // step 2: returns plaintext + encrypted DEK
  assert.match(await clab1.locator('[role=status]').innerText(),/Returns plaintext DEK in memory/);
  await clab1.locator('[data-step]').click(); // step 3: encrypt payload locally
  assert.match(await clab1.locator('[role=status]').innerText(),/AES-GCM/);
  await clab1.locator('[data-step]').click(); // step 4: zero plaintext DEK
  assert.match(await clab1.locator('[role=status]').innerText(),/plaintext DEK is securely zeroed/);
  await clab1.locator('[data-step]').click(); // step 5: store ciphertext + encrypted DEK
  assert.match(await clab1.locator('[role=status]').innerText(),/Only encrypted keys are ever persisted/);
  // Read path
  await clab1.locator('[data-op]').selectOption({index:1});
  await clab1.locator('[data-step]').click(); // step 2: kms:Decrypt
  assert.match(await clab1.locator('[role=status]').innerText(),/KMS verifies IAM caller identity/);
  await clab1.locator('[data-step]').click(); // step 3: unwrap DEK
  assert.match(await clab1.locator('[role=status]').innerText(),/KMS uses CMK inside HSM to unwrap DEK/);
  // Rotation
  await clab1.locator('[data-op]').selectOption({index:2});
  for(let i=0;i<2;i++) await clab1.locator('[data-step]').click();
  assert.match(await clab1.locator('[role=status]').innerText(),/Historical data does NOT need re-encryption/);

  // Crypto Lab 2: OAuth 2.0 PKCE Flow
  const clab2=authLabs.nth(2);
  assert.match(await clab2.locator('h3').innerText(),/Walk through OAuth 2\.0 Authorization Code flow with PKCE/);
  // Happy path
  assert.match(await clab2.locator('[role=status]').innerText(),/code_verifier/);
  for(let i=0;i<6;i++) await clab2.locator('[data-step]').click(); // step 7: PKCE check
  assert.match(await clab2.locator('[role=status]').innerText(),/SHA256\(verifier\) === code_challenge/);
  // Attacker steals code
  await clab2.locator('[data-scen]').selectOption({index:1});
  for(let i=0;i<3;i++) await clab2.locator('[data-step]').click();
  assert.match(await clab2.locator('[role=status]').innerText(),/invalid_grant \(PKCE verification failed\)/);
  // CSRF mismatch
  await clab2.locator('[data-scen]').selectOption({index:2});
  for(let i=0;i<2;i++) await clab2.locator('[data-step]').click();
  assert.match(await clab2.locator('[role=status]').innerText(),/State mismatch detected! Client aborts request/);

  // Crypto Lab 3: AWS IAM Evaluation Logic
  const clab3=authLabs.nth(3);
  assert.match(await clab3.locator('h3').innerText(),/Evaluate AWS IAM authorization decision tree/);
  // Standard Allow
  for(let i=0;i<6;i++) await clab3.locator('[data-step]').click();
  assert.match(await clab3.locator('[role=status]').innerText(),/Decision: ALLOW\. Principal granted access/);
  // Explicit Deny
  await clab3.locator('[data-iam]').selectOption({index:1});
  await clab3.locator('[data-step]').click();
  assert.match(await clab3.locator('[role=status]').innerText(),/EXPLICIT DENY FOUND.*s3:Delete\*/);
  // Org SCP
  await clab3.locator('[data-iam]').selectOption({index:2});
  for(let i=0;i<2;i++) await clab3.locator('[data-step]').click();
  assert.match(await clab3.locator('[role=status]').innerText(),/SCP Guardrail BLOCKS/);

  // Mobile check on cs-auth-crypto
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.concept-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  // 2. Test cs-containers.html
  await page.setViewportSize({width:1280,height:800});
  await page.goto('http://127.0.0.1:8765/problem_solving/book/cs-containers.html');
  const contLabs=page.locator('.concept-lab');
  assert.equal(await contLabs.count(),4,'Expected 4 container concept labs');

  // Container Lab 0: Isolation Boundaries
  const cont0=contLabs.nth(0);
  assert.match(await cont0.locator('h3').innerText(),/Compare five compute isolation boundaries/);
  await cont0.locator('[data-model]').selectOption({index:0});
  assert.match(await cont0.locator('[role=status]').innerText(),/Bare Metal.*compromises all tenants/);
  await cont0.locator('[data-model]').selectOption({index:2});
  assert.match(await cont0.locator('[role=status]').innerText(),/Containers.*Linux Namespaces/);
  await cont0.locator('[data-model]').selectOption({index:3});
  assert.match(await cont0.locator('[role=status]').innerText(),/MicroVMs.*Firecracker/);

  // Container Lab 1: Image Layers & Copy-On-Write
  const cont1=contLabs.nth(1);
  assert.match(await cont1.locator('h3').innerText(),/Inspect container image layers and copy-on-write storage/);
  assert.match(await cont1.locator('[role=status]').innerText(),/Total size = 220 MB/);
  await cont1.locator('[data-build]').selectOption({index:1});
  assert.match(await cont1.locator('[role=status]').innerText(),/reuse Docker cache/);
  await cont1.locator('[data-build]').selectOption({index:2});
  assert.match(await cont1.locator('[role=status]').innerText(),/share 100% of read-only image layers/);

  // Container Lab 2: Linux CFS Quota & Throttling
  const cont2=contLabs.nth(2);
  assert.match(await cont2.locator('h3').innerText(),/Simulate Linux CFS quota and CPU throttling/);
  // 1 CPU limit
  await cont2.locator('[data-step]').click(); // t = 12.5 ms
  assert.match(await cont2.locator('[role=status]').innerText(),/CFS quota exhausted in 12\.5 ms! CFS kernel scheduler throttles/);
  await cont2.locator('[data-step]').click(); // t = 100 ms
  assert.match(await cont2.locator('[role=status]').innerText(),/CFS 100 ms period expires\. Kernel replenishes 100 ms quota/);
  await cont2.locator('[data-step]').click(); // t = 112.5 ms
  assert.match(await cont2.locator('[role=status]').innerText(),/Latency bloated 4\.5×/);
  // 2 CPU limit
  await cont2.locator('[data-cfs]').selectOption({index:1});
  await cont2.locator('[data-step]').click();
  assert.match(await cont2.locator('[role=status]').innerText(),/zero throttling! Finishes in 25 ms/);

  // Container Lab 3: Kubernetes Pod Lifecycle
  const cont3=contLabs.nth(3);
  assert.match(await cont3.locator('h3').innerText(),/Trace Kubernetes Pod lifecycle/);
  // Normal startup
  for(let i=0;i<4;i++) await cont3.locator('[data-step]').click();
  assert.match(await cont3.locator('[role=status]').innerText(),/Pod joins Service Endpoints! Ingress and kube-proxy route live production traffic/);
  // Startup Failure
  await cont3.locator('[data-pod]').selectOption({index:1});
  for(let i=0;i<3;i++) await cont3.locator('[data-step]').click();
  assert.match(await cont3.locator('[role=status]').innerText(),/CrashLoopBackOff with exponential backoff delay/);
  // Graceful Termination
  await cont3.locator('[data-pod]').selectOption({index:2});
  await cont3.locator('[data-step]').click();
  assert.match(await cont3.locator('[role=status]').innerText(),/Pod is immediately removed from Service Endpoints/);
  for(let i=0;i<3;i++) await cont3.locator('[data-step]').click();
  assert.match(await cont3.locator('[role=status]').innerText(),/within terminationGracePeriodSeconds \(no SIGKILL needed!\)/);

  // Mobile check on cs-containers
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.concept-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[],`Unexpected page errors: ${errors.join('; ')}`);
  await browser.close();
  console.log('PASS: all 8 auth, crypto, and container mechanical and mathematical companions verified, mobile responsive, zero page errors.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
