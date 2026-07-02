// ═══════════════════════════════════════════════════════════════
// DAY 45 — Lesson: DevOps & CI/CD: GitHub Actions, Terraform & Infrastructure as Code
// Phase 4, Week 9 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 45,
  date: "2026-01-01",
  phase: 4,
  week: 9,
  weekday: "Friday",
  type: "lesson",
  title: "DevOps & CI/CD: GitHub Actions, Terraform & Infrastructure as Code",
  shortTitle: "DevOps & CI/CD",
  description: "Master DevOps automation: GitHub Actions multi-stage pipelines, Terraform IaC for cloud resources, Helm chart packaging, and blue-green/canary deployment strategies.",
  topics: ["github-actions", "terraform", "iac", "blue-green-deployment", "canary-releases", "helm", "ansible"],
  estimatedTime: "5 hours",
  difficulty: "intermediate",
  techPills: ["docker", "python"],

  objectives: [
    "Write a multi-stage GitHub Actions pipeline that builds, tests, scans, and publishes a Docker image on every push to main",
    "Use GitHub Actions matrix builds to run cargo test across multiple Rust versions and operating systems",
    "Write Terraform HCL to provision a GCS bucket and a Cloud Run service, with state stored in a remote S3-compatible backend",
    "Explain the Terraform plan/apply workflow and why never running apply without plan first is a best practice",
    "Package an application as a Helm chart and perform helm install, upgrade, and rollback operations",
    "Explain the DNS flip mechanism in a blue-green deployment and how it enables zero-downtime rollbacks in under 30 seconds",
    "Distinguish Terraform (infrastructure provisioning) from Ansible (configuration management) and know when to use each"
  ],

  theory: `<h3>1. CI/CD Pipeline Stages: Build → Test → Scan → Push → Deploy</h3>
<p>A mature CI/CD pipeline is the single most important quality gate in production engineering. Every commit to <code>main</code> should automatically go through all stages. If any stage fails, the pipeline stops and the deployment does not happen.</p>

<pre><code class="language-yaml"># .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  # ── Stage 1: Build & Test ─────────────────────────────────────
  test:
    name: Rust Test & Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install Rust toolchain
        uses: dtolnay/rust-toolchain@stable
        with:
          components: clippy, rustfmt

      - name: Cache Cargo registry and build artifacts
        uses: actions/cache@v4
        with:
          path: |
            ~/.cargo/registry
            ~/.cargo/git
            target
          key: \${{ runner.os }}-cargo-\${{ hashFiles('**/Cargo.lock') }}
          restore-keys: \${{ runner.os }}-cargo-

      - name: Check formatting
        run: cargo fmt --all -- --check

      - name: Run Clippy (deny warnings)
        run: cargo clippy --all-targets --all-features -- -D warnings

      - name: Run tests
        run: cargo test --all-features

  # ── Stage 2: Security Scan ────────────────────────────────────
  security-scan:
    name: Security Audit
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - name: Run cargo-audit
        uses: rustsec/audit-check@v1
        with:
          token: \${{ secrets.GITHUB_TOKEN }}

      - name: Trivy vulnerability scan (Docker image)
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: fs
          scan-ref: .
          severity: CRITICAL,HIGH

  # ── Stage 3: Build & Push Docker Image ───────────────────────
  build-push:
    name: Build & Push Image
    runs-on: ubuntu-latest
    needs: [test, security-scan]
    if: github.ref == 'refs/heads/main'  # Only push on main branch
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: \${{ env.REGISTRY }}
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata (tags, labels)
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}
          tags: |
            type=sha,prefix=sha-
            type=raw,value=latest

      - name: Build and push image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: \${{ steps.meta.outputs.tags }}
          labels: \${{ steps.meta.outputs.labels }}
          cache-from: type=gha       # GitHub Actions cache for layer reuse
          cache-to:   type=gha,mode=max

  # ── Stage 4: Deploy to Cloud Run ─────────────────────────────
  deploy:
    name: Deploy to GCP Cloud Run
    runs-on: ubuntu-latest
    needs: build-push
    environment: production       # Requires manual approval in GitHub settings

    steps:
      - uses: google-github-actions/auth@v2
        with:
          credentials_json: \${{ secrets.GCP_SA_KEY }}

      - uses: google-github-actions/deploy-cloudrun@v2
        with:
          service: ml-serving-api
          region:  us-central1
          image:   \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:latest</code></pre>

<h3>2. GitHub Actions: Matrix Builds, Caching, and Secrets</h3>
<p><strong>Matrix builds</strong> let you test across multiple dimensions (OS, language version) in a single job definition:</p>

<pre><code class="language-yaml">jobs:
  test-matrix:
    strategy:
      matrix:
        os:      [ubuntu-latest, macos-latest, windows-latest]
        rust:    [stable, beta]
        exclude:
          - os: windows-latest
            rust: beta   # Skip beta on Windows to reduce CI cost
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@master
        with:
          toolchain: \${{ matrix.rust }}
      - run: cargo test --all-features</code></pre>

<p><strong>Secrets:</strong> Store API keys in GitHub Settings → Secrets → Actions. Access as <code>\${{ secrets.MY_SECRET }}</code>. They are redacted in logs automatically. Never hard-code secrets or commit them to the repository.</p>

<p><strong>Environment protection rules:</strong> In Settings → Environments → production, add required reviewers so production deployments require a manual approval step. This prevents accidental auto-deployment to production on every push.</p>

<h3>3. Terraform: Providers, Resources, Modules, and Remote State</h3>
<p>Terraform is declarative infrastructure as code. You describe the desired end state; Terraform figures out what API calls to make to get there. The core workflow is: write HCL → <code>terraform plan</code> (preview changes) → <code>terraform apply</code> (make changes).</p>

<pre><code class="language-hcl"># main.tf — GCP Cloud Run + GCS bucket

terraform {
  required_version = ">= 1.7.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }

  # Remote state backend: store tfstate in GCS (prevents conflicts)
  backend "gcs" {
    bucket  = "my-company-tfstate"   # Must exist before terraform init
    prefix  = "ml-serving/prod"
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# ── Variables ──────────────────────────────────────────────────
variable "project_id" { type = string }
variable "region"     { type = string  default = "us-central1" }
variable "image_tag"  { type = string }

# ── GCS bucket for model artifacts ────────────────────────────
resource "google_storage_bucket" "model_artifacts" {
  name          = "\${var.project_id}-model-artifacts"
  location      = var.region
  force_destroy = false   # Never auto-delete a non-empty bucket

  versioning { enabled = true }

  lifecycle_rule {
    condition { age = 90 }
    action    { type = "Delete" }  # Auto-delete old model versions after 90 days
  }
}

# ── Cloud Run service ──────────────────────────────────────────
resource "google_cloud_run_v2_service" "ml_api" {
  name     = "ml-serving-api"
  location = var.region

  template {
    containers {
      image = "ghcr.io/myorg/ml-api:\${var.image_tag}"

      resources {
        limits = { memory = "2Gi", cpu = "2" }
      }

      env {
        name  = "MODEL_BUCKET"
        value = google_storage_bucket.model_artifacts.name
      }
    }
    scaling {
      min_instance_count = 1
      max_instance_count = 10
    }
  }
}

# Allow unauthenticated public access to Cloud Run
resource "google_cloud_run_service_iam_member" "public_access" {
  service  = google_cloud_run_v2_service.ml_api.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# ── Outputs ───────────────────────────────────────────────────
output "service_url"    { value = google_cloud_run_v2_service.ml_api.uri }
output "bucket_name"    { value = google_storage_bucket.model_artifacts.name }</code></pre>

<p><strong>Terraform plan/apply workflow:</strong></p>
<pre><code class="language-bash"># Never skip plan — it shows exactly what will change
terraform init                        # Download providers, init backend
terraform plan -var="project_id=my-proj" -var="image_tag=sha-abc123" -out=tfplan
# Review the plan carefully: green = create, yellow = modify, red = destroy
terraform apply tfplan                # Apply the saved plan (no surprises)
terraform output service_url          # Print outputs after apply</code></pre>

<h3>4. Helm Charts: Packaging Kubernetes Applications</h3>
<p>Helm is the package manager for Kubernetes. A Helm chart is a directory of templates that Kubernetes can render from a <code>values.yaml</code> file. This separates configuration from structure.</p>

<pre><code class="language-bash">helm create ml-api-chart   # Scaffold a chart
# Chart structure:
# ml-api-chart/
#   Chart.yaml          — metadata (name, version, appVersion)
#   values.yaml         — default configuration values
#   templates/
#     deployment.yaml   — Kubernetes Deployment template
#     service.yaml      — Kubernetes Service
#     ingress.yaml      — Ingress (optional)
#     _helpers.tpl      — Named templates (DRY helpers)</code></pre>

<pre><code class="language-yaml"># values.yaml
image:
  repository: ghcr.io/myorg/ml-api
  tag:        "latest"
  pullPolicy: IfNotPresent

replicaCount: 2

resources:
  limits:
    cpu:    "2"
    memory: "2Gi"
  requests:
    cpu:    "500m"
    memory: "512Mi"

service:
  type: ClusterIP
  port: 8080

autoscaling:
  enabled:     true
  minReplicas: 2
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70</code></pre>

<pre><code class="language-bash"># Helm lifecycle commands
helm install ml-api ./ml-api-chart --namespace production --create-namespace
helm upgrade ml-api ./ml-api-chart --set image.tag=sha-abc123
helm rollback ml-api 1            # Roll back to revision 1
helm history ml-api               # Show all revisions
helm uninstall ml-api             # Remove all resources</code></pre>

<h3>5. Blue-Green Deployment: Zero-Downtime Rollbacks</h3>
<p>Blue-green deployments maintain two identical production environments. One is live (blue), one is idle (green). To deploy, you bring up the new version on the idle environment, validate it, then flip the load balancer.</p>

<pre><code class="language-bash"># Kubernetes blue-green via Service selector swap
# Current: service selector points to version=blue

# Step 1: Deploy new green Deployment (runs in parallel with blue)
kubectl apply -f deployment-green.yaml

# Step 2: Verify green is healthy
kubectl rollout status deployment/ml-api-green
kubectl run smoke-test --image=curlimages/curl --rm -it --restart=Never \
  -- curl http://ml-api-green-svc:8080/health

# Step 3: Atomic traffic flip — update Service selector
kubectl patch service ml-api-svc \
  -p '{"spec":{"selector":{"version":"green"}}}'

# Step 4: Monitor error rate for 5 minutes. If healthy, delete blue.
# If not healthy: instant rollback in <1 second
kubectl patch service ml-api-svc \
  -p '{"spec":{"selector":{"version":"blue"}}}'</code></pre>

<p><strong>Rollback time:</strong> The selector patch is atomic at the Kubernetes API level — all new requests immediately route to blue. Existing in-flight requests to green complete naturally. Total rollback time is typically under 5 seconds.</p>

<h3>6. Canary Releases: Graduated Traffic Shifting</h3>
<p>A canary release gradually shifts traffic from the stable version to the new version, monitoring error rates at each step. Argo Rollouts automates this with a CRD:</p>

<pre><code class="language-yaml"># Argo Rollouts — automated canary with error rate analysis
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: ml-api-rollout
spec:
  replicas: 10
  strategy:
    canary:
      steps:
        - setWeight: 10    # Send 10% to canary
        - pause: {duration: 5m}
        - setWeight: 30
        - pause: {duration: 5m}
        - setWeight: 60
        - pause: {duration: 5m}
        - setWeight: 100   # Full rollout
      analysis:
        templates:
          - templateName: error-rate-check
        args:
          - name: service-name
            value: ml-api-canary</code></pre>

<h3>7. Terraform vs Ansible: Choosing the Right Tool</h3>
<table class="comparison-table">
  <tr><th></th><th>Terraform</th><th>Ansible</th></tr>
  <tr><td><strong>Purpose</strong></td><td>Infrastructure provisioning (create/modify/destroy cloud resources)</td><td>Configuration management (install packages, configure running servers)</td></tr>
  <tr><td><strong>Paradigm</strong></td><td>Declarative — describe desired state</td><td>Procedural — list tasks to execute in order</td></tr>
  <tr><td><strong>State</strong></td><td>Maintains a state file tracking real resources</td><td>Stateless — re-runs are idempotent (mostly) by design</td></tr>
  <tr><td><strong>Targets</strong></td><td>AWS/GCP/Azure APIs, Kubernetes, DNS, databases</td><td>SSH into servers, run commands, manage files, install software</td></tr>
  <tr><td><strong>When to use</strong></td><td>"Spin up a VPC, 3 VMs, a load balancer, and a database"</td><td>"Configure nginx on all web servers, deploy app config files"</td></tr>
  <tr><td><strong>Used together?</strong></td><td colspan="2">Yes — Terraform provisions the VM; Ansible configures it</td></tr>
</table>`,

  exercises: [
    {
      title: "GitHub Actions: Cargo Test, Clippy, and Docker Build",
      description: "Write a complete GitHub Actions workflow file at .github/workflows/rust-ci.yml. The workflow should trigger on push to main and on all pull requests. It must have three jobs: (1) 'lint': runs `cargo fmt --check` and `cargo clippy -- -D warnings`; (2) 'test': runs `cargo test --all-features` with a cache for ~/.cargo and target/; (3) 'docker': runs only on pushes to main (not PRs), depends on lint and test, logs into GHCR using GITHUB_TOKEN, and builds+pushes a Docker image tagged with the commit SHA. Include dependency caching using actions/cache@v4 with a cache key based on Cargo.lock.",
      hint: "Use `if: github.event_name == 'push' && github.ref == 'refs/heads/main'` on the docker job to skip it for pull requests. The GITHUB_TOKEN secret is automatically available in all Actions workflows — you do not need to create it manually. Use `docker/metadata-action` to auto-generate the image tag from the git SHA."
    },
    {
      title: "Terraform: GCS Bucket and Cloud Run Service",
      description: "Write Terraform code in a single main.tf file that creates: (1) A Google Cloud Storage bucket named '{project_id}-ml-artifacts' in us-central1 with versioning enabled and a lifecycle rule deleting objects older than 90 days; (2) A Cloud Run v2 service named 'rust-api' running the image 'ghcr.io/your-org/rust-api:latest' with 1 min and 5 max instances, 512Mi memory, and a public IAM binding. Use variables for project_id and region with a defaults file (terraform.tfvars). Run `terraform plan` and paste the output showing the resources to be created.",
      hint: "Use the `google_cloud_run_v2_service` resource (not the deprecated `google_cloud_run_service`). The lifecycle rule uses `condition { age = 90 }` and `action { type = 'Delete' }`. For the public IAM binding, use `google_cloud_run_service_iam_member` with `member = 'allUsers'` and `role = 'roles/run.invoker'`."
    },
    {
      title: "Helm Chart for the Rust Axum API",
      description: "Create a Helm chart for the Rust Axum model server from Day 44. Run `helm create rust-model-server`. Customise values.yaml with: image.repository, image.tag, replicaCount=2, service.port=8080, and a custom `modelServer.simulatedLatencyMs=30` value. Update deployment.yaml to pass MODEL_LATENCY_MS as an environment variable sourced from .Values.modelServer.simulatedLatencyMs. Add liveness and readiness probes to the container spec using the /health and /ready endpoints. Verify the chart renders correctly with `helm template rust-model-server ./rust-model-server --debug`.",
      hint: "In the Deployment template, add `env: - name: MODEL_LATENCY_MS value: '{{ .Values.modelServer.simulatedLatencyMs }}'`. The livenessProbe and readinessProbe blocks go under `containers[0]` in the template. Use `httpGet: path: /health port: http` for liveness and `path: /ready port: http` for readiness with `initialDelaySeconds: 10` for readiness to allow model loading time."
    }
  ],

  resources: [
    { title: "GitHub Actions Documentation", url: "https://docs.github.com/en/actions", type: "official" },
    { title: "Terraform GCP Provider Documentation", url: "https://registry.terraform.io/providers/hashicorp/google/latest/docs", type: "official" },
    { title: "Helm Documentation — Getting Started", url: "https://helm.sh/docs/intro/quickstart/", type: "official" },
    { title: "HashiCorp Learn — Terraform Tutorials", url: "https://developer.hashicorp.com/terraform/tutorials", type: "course" },
    { title: "Ansible Documentation", url: "https://docs.ansible.com/ansible/latest/index.html", type: "official" },
    { title: "Argo Rollouts — Canary Deployments", url: "https://argo-rollouts.readthedocs.io/en/stable/", type: "tool" },
    { title: "dtolnay/rust-toolchain GitHub Action", url: "https://github.com/dtolnay/rust-toolchain", type: "tool" },
    { title: "Terraform — Official Documentation", url: "https://developer.hashicorp.com/terraform/docs", type: "official" },
    { title: "GitHub Actions — Workflow Syntax Reference", url: "https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions", type: "official" },
    { title: "Martin Fowler — Blue-Green Deployment", url: "https://martinfowler.com/bliki/BlueGreenDeployment.html", type: "article" }
  ],

  quiz: [
    {
      question: "What is the fundamental difference between Terraform and Ansible?",
      options: [
        "Terraform uses YAML; Ansible uses HCL",
        "Terraform provisions cloud infrastructure declaratively; Ansible configures software on existing servers procedurally",
        "Terraform runs on the target server; Ansible runs from a central control plane",
        "They are equivalent tools that can fully replace each other"
      ],
      answer: 1,
      explanation: "Terraform is declarative infrastructure provisioning — you describe what cloud resources should exist and Terraform reconciles the current state with the desired state via cloud provider APIs. Ansible is procedural configuration management — you write ordered tasks that SSH into existing servers to install packages, write config files, and run commands. They are complementary: Terraform creates the VM, Ansible configures it."
    },
    {
      question: "Your team accidentally deleted the Terraform state file. The real cloud infrastructure still exists. What is the correct recovery procedure?",
      options: [
        "Run `terraform apply` immediately to recreate all resources",
        "Use `terraform import` to import each existing resource back into a new state file",
        "Manually delete all cloud resources and recreate them with Terraform",
        "The state file is just a cache — run `terraform plan` and it will auto-recover"
      ],
      answer: 1,
      explanation: "The Terraform state file is the source of truth about which real resources Terraform manages. Without it, Terraform does not know what exists and will try to create duplicate resources on the next apply. The correct recovery is to use `terraform import <resource_type>.<name> <real_resource_id>` to import each existing resource back into a fresh state file. This is why remote state backends (GCS, S3 with DynamoDB lock) with versioning are critical."
    },
    {
      question: "In a blue-green deployment, when do you delete the old (blue) environment after switching traffic to green?",
      options: [
        "Immediately after flipping the load balancer, since traffic is already on green",
        "Never — always keep both environments running for instant rollback",
        "After a soak period (e.g., 30-60 minutes) confirming green is stable, error rates are normal",
        "Blue is automatically deleted by the deployment system"
      ],
      answer: 2,
      explanation: "You keep blue running for a soak period after the traffic flip — typically 30-60 minutes to at least one full business cycle. During this time, monitor error rates, latency P99, and business metrics. If anything looks wrong, you can instantly roll back by re-flipping the load balancer to blue. Only delete blue after you are confident in green. This is the key advantage of blue-green: zero-downtime rollbacks at the cost of temporarily running double infrastructure."
    },
    {
      question: "A GitHub Actions job is triggered by `push` to any branch. You only want it to run on pull_request events targeting main AND on push to main itself. Which trigger block is correct?",
      options: [
        "`on: [push, pull_request]`",
        "`on: push: branches: [main]` only",
        "`on: push: branches: [main]` AND `pull_request: branches: [main]` in the same `on:` block",
        "`on: workflow_dispatch` with a manual branch selector"
      ],
      answer: 2,
      explanation: "GitHub Actions `on:` accepts multiple event types as keys in a map. To trigger on both push to main and PRs targeting main, use: `on: { push: { branches: [main] }, pull_request: { branches: [main] } }`. The `push: branches: [main]` filter means 'only run when a commit is pushed directly to main'. The `pull_request: branches: [main]` filter means 'only run for PRs that target main as their base branch'."
    }
  ]
};
