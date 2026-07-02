// ═══════════════════════════════════════════════════════════════
// DAY 54 — Project 23: DevSecOps Pipeline — Trivy, Snyk & OWASP ZAP
// Phase 4, Week 11 | Thursday | 6 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 54,
  date: "2026-01-01",
  phase: 4,
  week: 11,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 23: DevSecOps Pipeline — Trivy, Snyk & OWASP ZAP Integration",
  shortTitle: "DevSecOps Pipeline",
  description: "Build a complete DevSecOps pipeline integrating Trivy container scanning, Snyk dependency auditing, OWASP ZAP API scanning, image signing with Cosign, and SBOM generation — all automated in GitHub Actions.",
  topics: ["trivy-scanning", "snyk-audit", "owasp-zap", "secrets-detection", "cosign-signing", "sbom-syft"],
  estimatedTime: "6 hours",
  difficulty: "advanced",
  techPills: ["docker", "python", "rust"],

  objectives: [
    "Design a 7-stage DevSecOps pipeline integrating SAST, SCA, image scanning, DAST, image signing, SBOM generation, and secrets detection",
    "Configure Trivy to scan a Docker image and fail the pipeline on any CRITICAL severity CVE with a structured JSON report uploaded as a GitHub Actions artifact",
    "Run Snyk CLI to audit Python dependencies and a Rust Cargo.lock, interpreting the output to distinguish transitive from direct vulnerability sources",
    "Execute an OWASP ZAP API scan in CI against a deployed FastAPI service using its OpenAPI spec, failing on HIGH findings",
    "Sign a container image with Cosign using keyless OIDC signing in GitHub Actions and verify the signature using cosign verify",
    "Generate a CycloneDX SBOM with Syft and attach it as a GitHub Release asset and GitHub Actions artifact"
  ],

  theory: `<h3>1. DevSecOps Pipeline Architecture: Shift Left Security</h3>
<p>DevSecOps integrates security at every stage of the development lifecycle rather than treating it as a final gate before deployment. The cost of fixing a vulnerability grows exponentially as it moves right: a bug caught by a developer's IDE costs minutes; the same bug found in production costs days plus incident response. "Shift left" means moving security checks earlier in the pipeline.</p>

<p>A mature DevSecOps pipeline has 7 stages, each with a specific tool and failure policy:</p>

<ol>
  <li><strong>Code → SAST:</strong> semgrep, cargo audit, bandit run on every commit. Block on CRITICAL findings.</li>
  <li><strong>Secrets Detection:</strong> truffleHog, gitleaks scan the commit diff and history. Block on any detected secret.</li>
  <li><strong>Build:</strong> Docker image built with a pinned base image digest (not :latest).</li>
  <li><strong>Image Scan (SCA):</strong> Trivy scans the built image for OS package and application dependency CVEs. Block on CRITICAL.</li>
  <li><strong>DAST:</strong> OWASP ZAP API scan runs against a freshly deployed test environment. Block on HIGH.</li>
  <li><strong>Image Sign:</strong> Cosign signs the image with keyless OIDC. Unsigned images are rejected by admission controllers (Sigstore Policy Controller).</li>
  <li><strong>SBOM Generate:</strong> Syft generates CycloneDX SBOM, attached as artifact. Enables future CVE impact analysis.</li>
</ol>

<div class="info-box note"><strong>Fail-open vs fail-closed:</strong> In CI, always fail-closed (exit code 1 blocks the pipeline) for CRITICAL severity. Use fail-open (report only) for LOW/MEDIUM to avoid developer friction while you build your security baseline. Tighten thresholds incrementally.</div>

<h3>2. Trivy: Container Image and Filesystem Scanning</h3>
<p>Trivy (by Aqua Security) is the most widely adopted open-source vulnerability scanner. It scans OS packages (debian, alpine, centos), language packages (pip, cargo, npm, maven), and IaC files (Dockerfile, Kubernetes YAML, Terraform). It's zero-configuration: <code>trivy image myrepo/myimage:tag</code> just works.</p>

<pre><code class="language-bash"># Basic image scan
trivy image myrepo/fastapi-ml-service:1.0.0

# Fail the pipeline on CRITICAL vulnerabilities (exit code 1)
trivy image \
  --exit-code 1 \
  --severity CRITICAL,HIGH \
  --format json \
  --output trivy-results.json \
  myrepo/fastapi-ml-service:1.0.0

# Scan a local filesystem (useful in CI before building the image)
trivy fs --exit-code 1 --severity CRITICAL ./

# Scan a Kubernetes YAML manifest for misconfigurations
trivy config ./k8s/base/ --exit-code 1

# Scan a git repo (detects secrets too)
trivy repo --exit-code 1 https://github.com/myorg/myrepo

# Generate SARIF output for GitHub Security tab integration
trivy image \
  --format sarif \
  --output trivy-sarif.json \
  myrepo/fastapi-ml-service:1.0.0</code></pre>

<p>Understanding Trivy's JSON output structure:</p>

<pre><code class="language-json">{
  "SchemaVersion": 2,
  "ArtifactName": "myrepo/fastapi-ml-service:1.0.0",
  "Results": [
    {
      "Target": "myrepo/fastapi-ml-service:1.0.0 (debian 12.0)",
      "Class": "os-pkgs",
      "Type": "debian",
      "Vulnerabilities": [
        {
          "VulnerabilityID": "CVE-2023-38545",
          "PkgName": "curl",
          "InstalledVersion": "7.88.1-10",
          "FixedVersion": "7.88.1-10+deb12u4",
          "Severity": "CRITICAL",
          "Title": "curl: SOCKS5 heap buffer overflow",
          "CVSS": {
            "nvd": {"V3Score": 9.8}
          }
        }
      ]
    }
  ]
}</code></pre>

<h3>3. Snyk: Developer-First Dependency Security</h3>
<p>Snyk extends beyond CVE scanning to provide actionable remediation: it understands dependency trees, prioritizes vulnerabilities by exploitability, and can automatically open PRs to upgrade affected packages.</p>

<pre><code class="language-bash"># Authenticate (one-time setup)
snyk auth                           # Opens browser for OAuth login

# Scan Python project
cd fastapi-ml-service/
snyk test --file=requirements.txt --severity-threshold=high

# Scan Python with all transitive dependencies
snyk test --all-projects --severity-threshold=high

# Scan Docker image
snyk container test myrepo/fastapi-ml-service:1.0.0 \
  --file=Dockerfile \
  --severity-threshold=critical

# Output JSON for parsing in CI
snyk test --json --json-file-output=snyk-results.json

# Monitor project (uploads to Snyk dashboard, enables ongoing monitoring)
snyk monitor --project-name=fastapi-ml-service

# Snyk for Rust (reads Cargo.lock)
snyk test --file=Cargo.lock --package-manager=cargo</code></pre>

<p>Snyk vs cargo-audit comparison:</p>
<table class="comparison-table">
  <tr><th>Feature</th><th>Snyk</th><th>cargo-audit</th></tr>
  <tr><td>Data source</td><td>Snyk proprietary DB + NVD + GitHub Advisories</td><td>RustSec Advisory Database</td></tr>
  <tr><td>Auto PR fix</td><td>Yes — Snyk Fix PRs</td><td>No</td></tr>
  <tr><td>Exploitability data</td><td>Yes (EPSS + Snyk exploit data)</td><td>No</td></tr>
  <tr><td>License scanning</td><td>Yes (Commercial)</td><td>No</td></tr>
  <tr><td>Cost</td><td>Free tier (200 tests/month); paid for teams</td><td>Free and open source</td></tr>
  <tr><td>Languages</td><td>25+ languages</td><td>Rust only</td></tr>
</table>

<h3>4. OWASP ZAP API Scan in CI with OpenAPI Integration</h3>
<p>ZAP's API scan mode uses your OpenAPI/Swagger spec to automatically discover and test all endpoints — far more thorough than a crawl-based scan that might miss authenticated endpoints.</p>

<pre><code class="language-yaml"># GitHub Actions job for ZAP API scan
  zap-dast:
    name: OWASP ZAP API Security Scan
    runs-on: ubuntu-latest
    needs: [deploy-test-environment]
    steps:
      - uses: actions/checkout@v4

      - name: Fetch OpenAPI spec from deployed service
        run: |
          curl -f http://\${{ env.TEST_SERVICE_URL }}/openapi.json \
            -o openapi.json

      - name: Run ZAP API Scan
        uses: zaproxy/action-api-scan@v0.7.0
        with:
          token: \${{ secrets.GITHUB_TOKEN }}
          target: http://\${{ env.TEST_SERVICE_URL }}
          format: openapi
          docker_name: ghcr.io/zaproxy/zaproxy:stable
          cmd_options: >
            -z "-config scanner.threadPerHost=5"
            -J zap-report.json
            -r zap-report.html
          fail_action: true           # Fail if any HIGH or CRITICAL alerts
          allow_issue_writing: true   # Write findings as GitHub Issues

      - name: Upload ZAP Report
        uses: actions/upload-artifact@v4
        if: always()                  # Upload even if ZAP scan fails
        with:
          name: zap-security-report
          path: |
            zap-report.json
            zap-report.html</code></pre>

<h3>5. Image Signing with Cosign + Sigstore: Keyless Signing</h3>
<p>Container image signing ensures that the image you deploy is exactly the one built by your CI — no supply chain tampering. Sigstore's keyless signing uses short-lived OIDC tokens (issued by GitHub Actions, Google, etc.) instead of long-lived private keys. There are no keys to manage, rotate, or accidentally expose.</p>

<p>How keyless signing works:</p>
<ol>
  <li>GitHub Actions receives an OIDC token from GitHub's OIDC provider attesting the workflow identity (e.g., <code>repo:myorg/myrepo:ref:refs/heads/main</code>)</li>
  <li>Cosign exchanges this OIDC token with Fulcio (Sigstore's certificate authority) for a short-lived (10-minute) X.509 certificate</li>
  <li>Cosign signs the image digest with the ephemeral key, produces a signature, and pushes it to Rekor (Sigstore's transparency log)</li>
  <li>The Rekor entry creates an immutable audit trail of who signed what image at what time</li>
</ol>

<pre><code class="language-yaml"># GitHub Actions: build, scan, and sign in one workflow
  build-sign:
    name: Build, Scan & Sign Image
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write         # REQUIRED for keyless signing (OIDC token)
    steps:
      - uses: actions/checkout@v4

      - name: Install Cosign
        uses: sigstore/cosign-installer@v3

      - name: Build and push Docker image
        id: build
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: ghcr.io/myorg/fastapi-ml-service:\${{ github.sha }}
          # Capture the image digest for signing
          outputs: type=image,push=true,digest=\${{ steps.build.outputs.digest }}

      - name: Sign image with Cosign (keyless)
        env:
          COSIGN_EXPERIMENTAL: "true"    # Enable keyless mode
        run: |
          cosign sign \
            --yes \
            ghcr.io/myorg/fastapi-ml-service@\${{ steps.build.outputs.digest }}

      - name: Verify signature (sanity check)
        run: |
          cosign verify \
            --certificate-oidc-issuer https://token.actions.githubusercontent.com \
            --certificate-identity-regexp "https://github.com/myorg/myrepo" \
            ghcr.io/myorg/fastapi-ml-service@\${{ steps.build.outputs.digest }}</code></pre>

<h3>6. SBOM Generation with Syft and Attachment as Artifacts</h3>

<pre><code class="language-yaml">  sbom-generate:
    name: Generate SBOM
    runs-on: ubuntu-latest
    needs: [build-sign]
    steps:
      - uses: actions/checkout@v4

      - name: Install Syft
        uses: anchore/sbom-action/download-syft@v0.15.0

      - name: Generate CycloneDX SBOM from image
        run: |
          syft \
            ghcr.io/myorg/fastapi-ml-service:\${{ github.sha }} \
            -o cyclonedx-json=sbom.cdx.json \
            -o spdx-json=sbom.spdx.json

      - name: Attach SBOM to image with Cosign (SBOM attestation)
        env:
          COSIGN_EXPERIMENTAL: "true"
        run: |
          cosign attest \
            --yes \
            --predicate sbom.cdx.json \
            --type cyclonedx \
            ghcr.io/myorg/fastapi-ml-service@\${{ needs.build-sign.outputs.digest }}

      - name: Upload SBOM as artifact
        uses: actions/upload-artifact@v4
        with:
          name: sbom-reports
          path: |
            sbom.cdx.json
            sbom.spdx.json

      - name: Scan SBOM for vulnerabilities with Grype
        run: |
          curl -sSfL https://raw.githubusercontent.com/anchore/grype/main/install.sh | sh -s -- -b /usr/local/bin
          grype sbom:sbom.cdx.json --fail-on critical</code></pre>

<h3>7. Secrets Scanning with truffleHog in CI Pre-Push Hook</h3>

<pre><code class="language-bash"># Install truffleHog v3
pip install trufflehog3
# or
curl -sSfL https://raw.githubusercontent.com/trufflesecurity/trufflehog/main/scripts/install.sh | sh -s -- -b /usr/local/bin

# Scan the last commit's diff (fast — ideal for pre-push hook)
trufflehog git file://. --since-commit HEAD~1 --only-verified --fail

# Scan the entire repo history (slow — run once or in a nightly job)
trufflehog git https://github.com/myorg/myrepo --only-verified

# Pre-push hook: .git/hooks/pre-push
cat &gt; .git/hooks/pre-push &lt;&lt;'EOF'
#!/bin/bash
echo "Running truffleHog secrets scan..."
trufflehog git file://. --since-commit HEAD~1 --only-verified --fail
if [ $? -ne 0 ]; then
  echo "ERROR: truffleHog detected verified secrets. Push blocked."
  echo "Rotate any exposed credentials immediately."
  exit 1
fi
echo "No secrets detected. Push allowed."
EOF
chmod +x .git/hooks/pre-push</code></pre>

<h3>8. Full GitHub Actions DevSecOps Workflow YAML</h3>
<p>Putting it all together — a complete security pipeline that runs on every push to main:</p>

<pre><code class="language-yaml"># .github/workflows/devsecops.yml
name: DevSecOps Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  sast:
    name: "Stage 1: SAST & Secrets"
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0             # Full history for truffleHog

      - name: Run semgrep SAST
        uses: returntocorp/semgrep-action@v1
        with:
          config: p/owasp-top-ten

      - name: Run truffleHog secrets scan
        run: |
          pip install trufflehog3
          trufflehog git file://. --only-verified --fail

      - name: Run cargo audit (Rust)
        run: |
          cargo install cargo-audit --quiet
          cargo audit --deny warnings

  build-and-scan:
    name: "Stage 2-4: Build, Image Scan & Sign"
    runs-on: ubuntu-latest
    needs: sast
    permissions:
      contents: read
      packages: write
      id-token: write
      security-events: write         # Upload SARIF to Security tab
    outputs:
      image-digest: \${{ steps.build.outputs.digest }}
    steps:
      - uses: actions/checkout@v4
      - uses: sigstore/cosign-installer@v3

      - name: Build and push image
        id: build
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}

      - name: Trivy image scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}
          format: sarif
          output: trivy-results.sarif
          exit-code: 1
          severity: CRITICAL

      - name: Upload Trivy results to GitHub Security tab
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: trivy-results.sarif

      - name: Sign image with Cosign
        env:
          COSIGN_EXPERIMENTAL: "true"
        run: |
          cosign sign --yes \
            \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}@\${{ steps.build.outputs.digest }}

  dast:
    name: "Stage 5: DAST — OWASP ZAP"
    runs-on: ubuntu-latest
    needs: build-and-scan
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to test environment
        run: |
          # Deploy image to ephemeral test namespace
          kubectl set image deployment/fastapi-ml-service \
            fastapi=\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }} \
            -n test
          kubectl rollout status deployment/fastapi-ml-service -n test --timeout=120s

      - name: ZAP API Scan
        uses: zaproxy/action-api-scan@v0.7.0
        with:
          target: http://fastapi-test.company.internal
          format: openapi
          fail_action: true

  sbom:
    name: "Stage 6: Generate SBOM"
    runs-on: ubuntu-latest
    needs: build-and-scan
    steps:
      - uses: actions/checkout@v4
      - name: Generate and attest SBOM
        uses: anchore/sbom-action@v0.15.0
        with:
          image: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}
          format: cyclonedx-json
          artifact-name: sbom.cdx.json</code></pre>`,

  project: {
    icon: "🛡️",
    num: 23,
    title: "DevSecOps Pipeline — Trivy, Snyk & OWASP ZAP Integration",
    requirements: [
      "GitHub repository with the FastAPI ML service from Day 46 (Dockerfile, requirements.txt, Python source)",
      "GitHub Actions enabled with GITHUB_TOKEN having packages:write and id-token:write permissions",
      "Snyk account (free tier) with CLI authentication configured via SNYK_TOKEN secret",
      "A running test environment accessible from GitHub Actions (self-hosted runner or public URL) for DAST",
      "Cosign installed in GitHub Actions via the sigstore/cosign-installer action",
      "Syft available in pipeline via anchore/sbom-action",
      "truffleHog v3 installed as a pre-push git hook locally"
    ],
    deliverables: [
      ".github/workflows/devsecops.yml — Complete 7-stage GitHub Actions pipeline with all security tools",
      "trivy-results.json — Trivy scan output showing zero CRITICAL vulnerabilities (or documented mitigations)",
      "snyk-results.json — Snyk test output for Python and Docker image scan",
      "sbom.spdx.json — SPDX-format SBOM listing all components and their licenses",
      "sbom.cdx.json — CycloneDX-format SBOM with VEX annotations for any known CVEs",
      ".pre-commit-config.yaml — Pre-commit hook configuration including truffleHog and semgrep",
      "security/threat-model.md — STRIDE threat model for the FastAPI ML service (from Day 53 analysis)"
    ],
    steps: [
      "Set up the repository: ensure the FastAPI ML service Dockerfile uses a specific base image digest (python:3.11.9-slim@sha256:...) not a floating tag, then build and push to GitHub Container Registry using docker/build-push-action",
      "Add Trivy scanning: insert the aquasecurity/trivy-action step after the build step with --exit-code 1 --severity CRITICAL, configure SARIF output upload to GitHub Security tab, and upload raw JSON as artifact",
      "Configure Snyk: add SNYK_TOKEN to GitHub repository secrets, add snyk test and snyk container test steps, set --severity-threshold=high to fail on high and critical findings only",
      "Set up DAST: deploy the newly built image to a test Kubernetes namespace, wait for readiness with kubectl rollout status, then run zaproxy/action-api-scan against the /openapi.json spec with fail_action: true",
      "Implement keyless image signing: add id-token: write permission to the job, install cosign via sigstore/cosign-installer, run cosign sign --yes with COSIGN_EXPERIMENTAL=true, and verify the signature in the next step",
      "Generate SBOM: use anchore/sbom-action to create both CycloneDX and SPDX SBOMs from the built image, use cosign attest to attach the CycloneDX SBOM as an attestation to the image, and upload both as GitHub Actions artifacts",
      "Install pre-commit hooks: create .pre-commit-config.yaml with hooks for truffleHog (detect secrets), semgrep (SAST), and check for Dockerfile best practices; run pre-commit install to register locally"
    ]
  },

  exercises: [
    {
      title: "Write a semgrep Rule for Hardcoded API Keys",
      description: "Write a custom semgrep rule in YAML format that detects hardcoded API keys in Python code. The rule should catch patterns like: api_key = 'sk-abc123', API_KEY = \"some-secret\", token = 'ghp_xxx', and similar. The pattern should use a metavariable for the variable name and match string literal assignments. Also add a second rule that catches secrets passed directly as function arguments like: requests.get(url, headers={'Authorization': 'Bearer hardcoded-token'}). Test both rules against a Python file containing intentional vulnerabilities. Publish the rules in a rules/ directory and integrate them into the GitHub Actions pipeline using the semgrep --config rules/ command.",
      hint: "In semgrep, use the pattern-either operator to match multiple patterns with one rule. For metavariable-regex, use the regex pattern (api[_-]?key|secret[_-]?key|access[_-]?token|password|bearer[_-]?token) to match common secret variable names case-insensitively. The fix-regex field can suggest a replacement like os.environ.get('VAR_NAME') to guide developers toward the correct pattern."
    },
    {
      title: "Configure Snyk to Auto-Open GitHub Issues",
      description: "Configure Snyk to monitor your Python project continuously and automatically create GitHub Issues when new HIGH or CRITICAL vulnerabilities are discovered in your dependencies. First, authenticate Snyk with snyk auth. Then run snyk monitor --project-name=fastapi-ml-service to register the project for monitoring. In the Snyk dashboard, configure GitHub integration and enable 'Open Fix PRs for new vulnerabilities'. Simulate a new vulnerability being discovered by downgrading a dependency to a known-vulnerable version. Verify that Snyk detects it and opens a GitHub Issue with the CVE details, severity, and a link to the fix PR.",
      hint: "Snyk's GitHub integration requires installing the Snyk GitHub App from github.com/apps/snyk. After installing, link your GitHub organization in the Snyk settings. The --project-name flag helps Snyk correlate the CLI scan with the GitHub repository. Use snyk test --json | python3 -c 'import json,sys; data=json.load(sys.stdin); [print(v[\"id\"]) for v in data.get(\"vulnerabilities\", []) if v[\"severity\"] in (\"high\", \"critical\")]' to parse results in CI scripts."
    },
    {
      title: "Verify a Cosign-Signed Image in a Kubernetes Admission Controller",
      description: "After signing an image with Cosign in the pipeline, configure the Sigstore Policy Controller (formerly Connaisseur) in your local kind cluster to require all images in the production namespace to have a valid Cosign signature. Install the policy controller with Helm. Create a ClusterImagePolicy resource that specifies your OIDC issuer (https://token.actions.githubusercontent.com) and identity pattern (your GitHub repo). Test the policy by trying to deploy an unsigned image to the production namespace — it should be rejected. Then deploy a signed image and verify it succeeds. This demonstrates supply chain integrity enforcement at the infrastructure level.",
      hint: "Install Sigstore Policy Controller: helm install policy-controller sigstore/policy-controller --namespace cosign-system --create-namespace. Create a ClusterImagePolicy with spec.images[].glob matching your registry/image pattern. The policy controller mutates and validates pods via admission webhooks. Use kubectl get clusterimagepolicy to verify the policy is installed, and kubectl describe pod <failing-pod> to see the rejection message when an unsigned image is blocked."
    }
  ],

  resources: [
    { title: "Trivy Documentation — Aqua Security", url: "https://aquasecurity.github.io/trivy/latest/", type: "official" },
    { title: "Snyk CLI Documentation", url: "https://docs.snyk.io/snyk-cli", type: "official" },
    { title: "OWASP ZAP Docker Integration Guide", url: "https://www.zaproxy.org/docs/docker/api-scan/", type: "official" },
    { title: "Cosign & Sigstore Documentation", url: "https://docs.sigstore.dev/cosign/overview/", type: "official" },
    { title: "Syft SBOM Generator — GitHub", url: "https://github.com/anchore/syft", type: "tool" },
    { title: "truffleHog — Secret Scanning", url: "https://github.com/trufflesecurity/trufflehog", type: "tool" },
    { title: "semgrep Registry — Security Rules", url: "https://semgrep.dev/r", type: "tool" },
    { title: "Trivy — GitHub Repository", url: "https://github.com/aquasecurity/trivy", type: "tool" },
    { title: "OWASP ZAP Documentation", url: "https://www.zaproxy.org/docs/", type: "official" },
    { title: "Sigstore Cosign — GitHub Repository", url: "https://github.com/sigstore/cosign", type: "tool" }
  ],

  quiz: [
    {
      question: "You run 'trivy image myapp:latest --exit-code 1 --severity CRITICAL,HIGH'. The image has 3 MEDIUM and 1 HIGH CVE. What is Trivy's exit code?",
      options: [
        "Exit code 0 — no CRITICAL vulnerabilities were found",
        "Exit code 1 — a HIGH vulnerability was found, which matches the --severity flag",
        "Exit code 3 — a partial match (some but not all severity levels found)",
        "Exit code 1 only if --exit-code 1 is used with --severity CRITICAL alone"
      ],
      answer: 1,
      explanation: "The --severity flag specifies which severity levels Trivy should report AND which should trigger the --exit-code. Since HIGH is included in --severity CRITICAL,HIGH, and the image has 1 HIGH CVE, Trivy will exit with code 1 (failure). The --exit-code 1 flag means 'exit 1 if any vulnerabilities matching the severity filter are found'. This is the correct pattern for fail-fast CI pipelines."
    },
    {
      question: "What is the fundamental difference between how Snyk and cargo-audit identify Rust vulnerabilities?",
      options: [
        "Snyk uses static code analysis to detect vulnerabilities in code logic; cargo-audit only checks package versions",
        "Snyk queries its own proprietary vulnerability database plus NVD and GitHub Advisories, providing richer remediation guidance and exploitability data; cargo-audit queries the RustSec Advisory Database specifically curated for the Rust ecosystem",
        "cargo-audit can detect vulnerabilities in binary dependencies; Snyk only works with source code",
        "There is no difference — both tools use the same NVD vulnerability database"
      ],
      answer: 1,
      explanation: "Both tools check Cargo.lock against vulnerability databases, but differ in scope and enrichment. cargo-audit is Rust-specific and uses the RustSec database (https://rustsec.org), which contains Rust-ecosystem-specific advisories maintained by the Rust Security Response WG. Snyk queries multiple databases, adds exploit maturity data (is there public exploit code?), EPSS scores (probability of exploitation), and can auto-open fix PRs. For pure Rust security, RustSec is authoritative; Snyk adds business-level prioritization."
    },
    {
      question: "In Cosign's keyless signing mode, what replaces the traditional long-lived private key?",
      options: [
        "A shared symmetric key stored in a Kubernetes Secret managed by the cluster administrator",
        "A short-lived X.509 certificate issued by Fulcio, bound to an OIDC identity token from the CI system, with the signing record stored in the Rekor transparency log",
        "The GitHub Actions GITHUB_TOKEN, which Cosign uses directly as the signing key",
        "An asymmetric key pair generated fresh for each build and discarded immediately after use without any audit record"
      ],
      answer: 1,
      explanation: "Keyless signing eliminates long-lived private keys entirely. The flow: (1) GitHub Actions gets an OIDC token proving it's running in a specific workflow in a specific repo; (2) Cosign exchanges this with Fulcio (Sigstore CA) for a short-lived (10-minute) certificate bound to that OIDC identity; (3) Cosign uses the ephemeral key to sign the image digest; (4) the signature and certificate are recorded in Rekor (an append-only transparency log). Verification checks both the signature and the Rekor entry — no keys to manage, no secrets to rotate."
    },
    {
      question: "An organization generates a CycloneDX SBOM for every container image they build. A critical CVE is discovered in a popular Python library (e.g., Pillow). How does the SBOM accelerate the response?",
      options: [
        "The SBOM automatically patches the vulnerability in all affected container images",
        "The SBOM enables security teams to query their artifact registry for all images containing the affected Pillow version in minutes, rather than spending days manually inspecting Dockerfiles and requirements.txt files across all repositories",
        "The SBOM triggers automatic redeployment of all affected services with patched images",
        "The SBOM prevents the vulnerable library from being installed in future builds"
      ],
      answer: 1,
      explanation: "SBOMs are a machine-readable inventory of components. When a CVE hits (like the Log4Shell incident, or a PIL/Pillow vulnerability), security teams can query their SBOM repository: 'show me all images containing pillow < 10.3.0'. Without SBOMs, this requires cloning every repo, running grep, and hoping requirements.txt is accurate. With SBOMs stored as image attestations (cosign attest) or in a SBOM database, the query takes seconds and the impact is known immediately, enabling targeted patching rather than a organization-wide panic."
    }
  ]
};
