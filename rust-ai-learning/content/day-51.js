// ═══════════════════════════════════════════════════════════════
// DAY 51 — Lesson: GitOps & Platform Engineering
// Phase 4, Week 11 | Monday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 51,
  date: "2026-01-01",
  phase: 4,
  week: 11,
  weekday: "Monday",
  type: "lesson",
  title: "GitOps & Platform Engineering: ArgoCD, Flux & Internal Developer Platforms",
  shortTitle: "GitOps & Platform Eng",
  description: "Master GitOps: declarative deployments with ArgoCD and Flux, automated sync policies, and build an Internal Developer Platform with Backstage golden-path templates.",
  topics: ["gitops", "argocd", "flux", "backstage", "golden-paths", "idp", "kubernetes-operators"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["docker", "python"],

  objectives: [
    "Explain the four core GitOps principles and articulate why Git as the single source of truth improves auditability and disaster recovery",
    "Deploy ArgoCD on a Kubernetes cluster, configure an Application CRD, and demonstrate automated sync with self-heal and prune policies",
    "Compare Flux and ArgoCD across pull vs push architecture, multi-tenancy models, and Kustomize vs Helm support",
    "Implement a canary rollout with Argo Rollouts using a Prometheus AnalysisTemplate for automated rollback on error rate",
    "Configure a Backstage software catalog with Component descriptors and create a Scaffolder golden-path template for a new microservice",
    "Explain the CRD + Controller pattern behind Kubernetes Operators and identify three production use cases where operators eliminate operational toil"
  ],

  theory: `<h3>1. GitOps Principles: Git as the Single Source of Truth</h3>
<p>GitOps, coined by Weaveworks in 2017, encodes four principles that together create a self-healing, auditable delivery system. The key insight is that a Git repository becomes a formal specification of the desired state of your infrastructure and applications — not just a history of changes.</p>

<ol>
  <li><strong>Declarative:</strong> The entire system state is described declaratively (Kubernetes YAML, Helm charts, Kustomize overlays). You describe <em>what</em> you want, not <em>how</em> to get there.</li>
  <li><strong>Versioned and Immutable:</strong> Git provides the audit trail. Every change is a commit with author, timestamp, and message. Rolling back means reverting a commit — no runbooks needed.</li>
  <li><strong>Automatically Applied:</strong> Approved changes are applied automatically. A GitOps operator (ArgoCD, Flux) continuously watches the Git repository and applies changes to the cluster.</li>
  <li><strong>Continuously Reconciled:</strong> The operator continuously compares desired state (Git) with actual state (cluster). Any drift — whether caused by manual kubectl edits or node failures — is automatically corrected.</li>
</ol>

<div class="info-box note"><strong>Why GitOps wins over traditional CI/CD push:</strong> In push-based CD (Jenkins, GitHub Actions deploying directly), your cluster credentials live in the CI system. In GitOps, the cluster pulls from Git — credentials never leave the cluster, dramatically reducing the blast radius of a CI compromise.</div>

<h3>2. ArgoCD Architecture</h3>
<p>ArgoCD is a declarative GitOps continuous delivery tool for Kubernetes. It runs inside your cluster and polls Git for desired state.</p>

<p><strong>Core components:</strong></p>
<ul>
  <li><strong>Application Controller:</strong> Kubernetes controller that watches Application CRDs and compares live cluster state against the desired state in Git. Triggers sync when drift is detected.</li>
  <li><strong>API Server:</strong> gRPC/REST API consumed by the ArgoCD UI and CLI (argocd). Enforces RBAC policies.</li>
  <li><strong>Repo Server:</strong> Clones Git repositories, renders manifests (Helm templates, Kustomize builds, Jsonnet), and caches results. Intentionally stateless — no cluster access.</li>
  <li><strong>Dex:</strong> Embedded OpenID Connect provider for SSO integration with GitHub, Google, LDAP, and SAML.</li>
  <li><strong>Redis:</strong> Caches rendered manifests and Application state to reduce Git API calls and load on the API server.</li>
</ul>

<p>The core resource you interact with is the <code>Application</code> CRD:</p>

<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: rust-axum-service
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io   # Cascade-delete on app removal
spec:
  project: default
  source:
    repoURL: https://github.com/myorg/k8s-manifests.git
    targetRevision: HEAD
    path: apps/rust-axum-service/overlays/prod
  destination:
    server: https://kubernetes.default.svc      # In-cluster target
    namespace: production
  syncPolicy:
    automated:
      prune: true        # Delete resources removed from Git
      selfHeal: true     # Revert manual kubectl changes
    syncOptions:
      - CreateNamespace=true
      - PrunePropagationPolicy=foreground
    retry:
      limit: 3
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m</code></pre>

<h3>3. ArgoCD Sync Policies: Automated, Self-Heal, Prune & Rollback</h3>
<p>Understanding sync policies is critical for production GitOps:</p>
<ul>
  <li><strong>automated.prune: true</strong> — If a Kubernetes resource exists in the cluster but not in Git (e.g., you deleted a Deployment YAML), ArgoCD will delete it from the cluster. Without this, removed resources linger as "orphans".</li>
  <li><strong>automated.selfHeal: true</strong> — If someone runs <code>kubectl edit deployment/my-app</code> and changes the replica count, ArgoCD detects the drift and reverts to the Git-defined count within seconds. Enforces immutability.</li>
  <li><strong>Manual sync with rollback:</strong> For high-risk changes, disable automated sync and use <code>argocd app sync myapp --revision v1.2.3</code>. Roll back with <code>argocd app rollback myapp 42</code> (where 42 is a history ID).</li>
</ul>

<pre><code class="language-bash"># Manually trigger sync to a specific commit
argocd app sync rust-axum-service --revision abc1234

# View sync history
argocd app history rust-axum-service

# Roll back to a previous deployed version (history ID 5)
argocd app rollback rust-axum-service 5

# Check application health and sync status
argocd app get rust-axum-service</code></pre>

<h3>4. Flux vs ArgoCD: Choosing Your GitOps Engine</h3>
<p>Both tools implement GitOps but have fundamentally different designs:</p>

<table class="comparison-table">
  <tr><th>Dimension</th><th>ArgoCD</th><th>Flux v2</th></tr>
  <tr><td>Architecture</td><td>Monolithic controller + UI</td><td>Microcontrollers (source, kustomize, helm, notification)</td></tr>
  <tr><td>UI</td><td>Rich built-in web UI with diff viewer</td><td>No built-in UI (use Weave GitOps or Capacitor)</td></tr>
  <tr><td>Multi-tenancy</td><td>AppProject CRD with RBAC</td><td>Tenant-per-namespace with ServiceAccount binding</td></tr>
  <tr><td>Kustomize</td><td>Native support</td><td>Native via Kustomization CRD</td></tr>
  <tr><td>Helm</td><td>Native via Application source</td><td>HelmRelease CRD with drift detection</td></tr>
  <tr><td>Notification</td><td>argocd-notifications addon</td><td>notification-controller (built-in)</td></tr>
  <tr><td>Image automation</td><td>Requires Argo Image Updater</td><td>image-reflector + image-automation controllers</td></tr>
  <tr><td>CNCF status</td><td>Graduated</td><td>Graduated</td></tr>
</table>

<p>A Flux Kustomization that auto-heals from a Git source:</p>

<pre><code class="language-yaml">---
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: k8s-manifests
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/myorg/k8s-manifests.git
  ref:
    branch: main
  secretRef:
    name: github-deploy-key
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: rust-axum-service
  namespace: flux-system
spec:
  interval: 5m
  path: ./apps/rust-axum-service/overlays/prod
  prune: true              # Delete orphaned resources
  sourceRef:
    kind: GitRepository
    name: k8s-manifests
  targetNamespace: production
  healthChecks:
    - apiVersion: apps/v1
      kind: Deployment
      name: rust-axum-service
      namespace: production
  timeout: 3m</code></pre>

<h3>5. Argo Rollouts: Canary and Blue-Green Progressive Delivery</h3>
<p>Argo Rollouts extends Kubernetes with advanced deployment strategies. It replaces the standard Deployment object with a <code>Rollout</code> CRD that supports weighted traffic splitting via a service mesh (Istio, Linkerd) or ingress controller (NGINX, ALB).</p>

<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rust-axum-service
  namespace: production
spec:
  replicas: 10
  selector:
    matchLabels:
      app: rust-axum-service
  template:
    metadata:
      labels:
        app: rust-axum-service
    spec:
      containers:
        - name: app
          image: myrepo/rust-axum-service:v2.1.0
          ports:
            - containerPort: 8080
  strategy:
    canary:
      steps:
        - setWeight: 20       # 20% of traffic to canary
        - pause: {duration: 5m}
        - setWeight: 50
        - pause: {}           # Pause indefinitely — wait for manual promotion
        - setWeight: 100
      analysis:
        templates:
          - templateName: error-rate-check
        startingStep: 1       # Run analysis from step 1 onwards
      canaryService: rust-axum-canary-svc
      stableService: rust-axum-stable-svc
      trafficRouting:
        nginx:
          stableIngress: rust-axum-ingress
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: error-rate-check
  namespace: production
spec:
  metrics:
    - name: http-error-rate
      interval: 1m
      failureLimit: 3
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{app="rust-axum-service",status=~"5.."}[5m]))
            /
            sum(rate(http_requests_total{app="rust-axum-service"}[5m]))
      successCondition: result[0] < 0.05   # Fail if error rate > 5%</code></pre>

<h3>6. Backstage: Internal Developer Platform Architecture</h3>
<p>Backstage, open-sourced by Spotify in 2020, is a framework for building Internal Developer Platforms (IDPs). Its core value proposition is reducing cognitive load: instead of developers navigating dozens of different tools (Jira, Datadog, PagerDuty, Confluence, GitHub), everything is unified in one portal.</p>

<p><strong>Backstage architecture:</strong></p>
<ul>
  <li><strong>Software Catalog:</strong> A centralized registry of every service, library, website, API, team, and resource. Driven by <code>catalog-info.yaml</code> files in each repo.</li>
  <li><strong>Scaffolder (Software Templates):</strong> Golden-path templates that create new services with opinionated structure, CI/CD wiring, monitoring, and documentation — in one click.</li>
  <li><strong>TechDocs:</strong> Documentation-as-code using MkDocs, rendered inside Backstage from repo markdown.</li>
  <li><strong>Plugins:</strong> First-class extensibility — Kubernetes cluster view, PagerDuty incidents, Datadog dashboards, cost attribution — all embeddable as React plugins.</li>
</ul>

<pre><code class="language-yaml"># catalog-info.yaml — placed at root of every service repo
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: rust-axum-service
  description: ML inference serving API built with Axum
  annotations:
    github.com/project-slug: myorg/rust-axum-service
    backstage.io/techdocs-ref: dir:.
    prometheus.io/alert: "https://alerts.company.com/d/rust-axum"
    pagerduty.com/service-id: P123XYZ
  tags:
    - rust
    - ml-serving
    - production
spec:
  type: service
  lifecycle: production
  owner: team:ml-platform
  system: recommendation-engine
  dependsOn:
    - component:feature-store-service
    - resource:postgres-production
  providesApis:
    - rust-axum-inference-api</code></pre>

<p>A Scaffolder golden-path template creates a new FastAPI service with GitHub repo, CI pipeline, and Kubernetes manifests in under 2 minutes:</p>

<pre><code class="language-yaml">apiVersion: scaffolder.backstage.io/v1beta3
kind: Template
metadata:
  name: fastapi-microservice
  title: FastAPI Microservice
  description: Creates a new FastAPI service with Docker, GitHub Actions CI, and ArgoCD deployment
  tags: [python, fastapi, recommended]
spec:
  owner: team:platform-engineering
  type: service
  parameters:
    - title: Service Info
      required: [name, description, owner]
      properties:
        name:
          title: Service name
          type: string
          pattern: '^[a-z0-9-]+$'
        description:
          title: Description
          type: string
        owner:
          title: Owner team
          type: string
          ui:field: OwnerPicker
  steps:
    - id: fetch-template
      name: Fetch skeleton
      action: fetch:template
      input:
        url: ./skeleton
        values:
          name: \${{ parameters.name }}
          owner: \${{ parameters.owner }}
    - id: create-repo
      name: Create GitHub repo
      action: github:repo:create
      input:
        repoUrl: github.com?owner=myorg&repo=\${{ parameters.name }}
    - id: push-to-repo
      name: Push files
      action: github:repo:push
      input:
        repoUrl: github.com?owner=myorg&repo=\${{ parameters.name }}
    - id: register-catalog
      name: Register in catalog
      action: catalog:register
      input:
        repoContentsUrl: \${{ steps['create-repo'].output.repoContentsUrl }}
        catalogInfoPath: /catalog-info.yaml</code></pre>

<h3>7. Internal Developer Platforms: Why Developer Experience is a Force Multiplier</h3>
<p>An IDP is the paved road your platform team builds so product engineers never have to think about infrastructure. The key metrics are DORA metrics: Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Mean Time to Recovery. A well-built IDP can 10x deployment frequency by eliminating toil.</p>

<div class="info-box important"><strong>The golden path vs paved road distinction:</strong> A golden path is opinionated — it makes one way of doing something the default and easiest. Engineers can deviate (go off-path) but must own that complexity. The platform team owns the golden path. This creates a healthy boundary between platform and product teams.</div>

<h3>8. Kubernetes Operators: CRD + Controller Pattern</h3>
<p>A Kubernetes Operator encodes human operational knowledge into software. It uses the same controller loop that powers Kubernetes itself: watch resources, compare desired vs actual state, act to reconcile. Operators are ideal for stateful applications that require custom operational logic.</p>

<pre><code class="language-yaml"># Example: A custom CRD for managing a PostgreSQL cluster
apiVersion: acid.zalan.do/v1
kind: postgresql
metadata:
  name: ml-feature-store-db
  namespace: production
spec:
  teamId: "ml-platform"
  volume:
    size: 100Gi
    storageClass: fast-nvme
  numberOfInstances: 3
  postgresql:
    version: "16"
    parameters:
      shared_buffers: "512MB"
      max_connections: "200"
  resources:
    requests:
      cpu: 2
      memory: 4Gi
    limits:
      cpu: 4
      memory: 8Gi
  patroni:
    synchronous_mode: true    # Synchronous replication for zero data loss</code></pre>

<p>The operator controller (written with operator-sdk in Go or Rust with kube-rs) watches for this CRD, then automatically: provisions PersistentVolumeClaims, deploys primary + replica pods, configures streaming replication, registers with a connection pooler (PgBouncer), sets up backup schedules (pgBackRest to S3), and handles failover in under 30 seconds.</p>

<p><strong>Production operator use cases:</strong></p>
<ul>
  <li><strong>Database clusters:</strong> Zalando Postgres Operator, MongoDB Atlas Operator, CockroachDB Operator</li>
  <li><strong>ML platforms:</strong> Kubeflow operator, MLflow operator, Feast operator for feature stores</li>
  <li><strong>Certificate management:</strong> cert-manager (one of the most widely deployed operators) automates TLS certificate issuance and renewal from Let's Encrypt</li>
</ul>`,

  exercises: [
    {
      title: "Write an ArgoCD Application YAML for the Rust Axum Service",
      description: "Create a complete ArgoCD Application manifest (argocd/app-prod.yaml) that deploys the Rust Axum ML serving service from Day 44 to a production namespace. Include: repoURL pointing to a manifests repo, targetRevision pinned to a specific tag (v1.0.0), path pointing to overlays/prod, automated sync with selfHeal and prune enabled, retry logic with 3 attempts and exponential backoff, and a health check hook. Also write the argocd/app-dev.yaml variant targeting the dev namespace without automated sync (manual review required). Explain in comments what each syncPolicy option does.",
      hint: "Use CreateNamespace=true in syncOptions so ArgoCD creates the namespace if it doesn't exist. For the health check hook, add an annotation: argocd.argoproj.io/hook: PostSync with a Job that curls your /health endpoint. Set resource.finalizer to resources-finalizer.argocd.argoproj.io to ensure cascade deletion when the Application is removed."
    },
    {
      title: "Create a Flux Kustomization with Auto-Healing",
      description: "Write two Flux manifests: a GitRepository source pointing to a GitHub repo (use an SSH deploy key via secretRef) and a Kustomization that applies the overlays/staging path every 5 minutes. Configure health checks for the Deployment and a HorizontalPodAutoscaler. Enable prune: true so removed manifests are deleted. Add a postBuild substituteFrom to inject environment-specific values from a ConfigMap. Test drift detection by manually scaling a deployment and verifying Flux reverts it within the interval.",
      hint: "The GitRepository interval controls how often Flux polls Git for new commits (can be as low as 30s for dev). The Kustomization interval controls how often reconciliation runs even when there are no new commits — this is what catches drift. Use flux get kustomizations -w to watch reconciliation status in real time."
    },
    {
      title: "Design a Backstage Software Template for a FastAPI Microservice",
      description: "Write a complete Backstage Scaffolder template YAML (templates/fastapi-service/template.yaml) that, when executed, creates: a GitHub repository from a skeleton with pyproject.toml, Dockerfile, GitHub Actions CI, and catalog-info.yaml; registers the new component in the Backstage catalog; and creates an ArgoCD Application for the new service in the dev cluster. The template should have parameters for: service name, description, owner team, initial port, and whether to enable async workers (adds Celery to the skeleton). Validate that the service name matches ^[a-z][a-z0-9-]{2,30}$ using a JSON schema pattern.",
      hint: "Backstage template steps execute in order and can reference outputs from previous steps using \${{ steps['step-id'].output.field }}. For the skeleton, create a skeleton/ subdirectory next to template.yaml containing templated files where \${{ values.name }} is replaced by Nunjucks. The catalog:register action needs the catalogInfoPath relative to the repo root."
    }
  ],

  resources: [
    { title: "ArgoCD Documentation — Official", url: "https://argo-cd.readthedocs.io/en/stable/", type: "official" },
    { title: "Flux Documentation — GitOps Toolkit", url: "https://fluxcd.io/flux/", type: "official" },
    { title: "Backstage.io — Developer Portal Framework", url: "https://backstage.io/docs/overview/what-is-backstage", type: "official" },
    { title: "Argo Rollouts — Progressive Delivery", url: "https://argoproj.github.io/rollouts/", type: "official" },
    { title: "Operator SDK — Building Kubernetes Operators", url: "https://sdk.operatorframework.io/docs/", type: "official" },
    { title: "Weave GitOps — Flux UI and Enterprise GitOps", url: "https://docs.gitops.weave.works/", type: "tool" },
    { title: "CNCF GitOps Working Group — Principles", url: "https://opengitops.dev/", type: "article" },
    { title: "Flux — Get Started Guide", url: "https://fluxcd.io/flux/get-started/", type: "official" },
    { title: "Backstage — Software Templates Documentation", url: "https://backstage.io/docs/features/software-templates/", type: "official" },
    { title: "ArgoCD — ApplicationSet Controller Documentation", url: "https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/", type: "official" }
  ],

  quiz: [
    {
      question: "Which GitOps principle ensures that manual 'kubectl edit' changes are automatically reverted to match the Git repository state?",
      options: [
        "Declarative — the system state is described declaratively",
        "Versioned — all changes are stored in Git with history",
        "Continuously Reconciled — the operator corrects drift between desired and actual state",
        "Automatically Applied — approved changes are applied without manual steps"
      ],
      answer: 2,
      explanation: "Continuous reconciliation is the principle that catches and corrects drift. The GitOps operator (ArgoCD with selfHeal: true, or Flux) continuously compares live cluster state against the Git-defined desired state and acts to converge them. In ArgoCD this is the Application Controller's core function."
    },
    {
      question: "In ArgoCD, what is the effect of setting 'automated.prune: true' in the syncPolicy?",
      options: [
        "ArgoCD will delete and recreate resources that have configuration drift",
        "ArgoCD will delete Kubernetes resources that exist in the cluster but no longer have a corresponding manifest in Git",
        "ArgoCD will prune old deployment history beyond a retention limit",
        "ArgoCD will automatically remove the Application CRD after a successful sync"
      ],
      answer: 1,
      explanation: "prune: true tells ArgoCD to garbage-collect orphaned resources — those that exist in the cluster but are absent from the Git manifests. Without pruning, deleting a YAML file from Git would leave the corresponding Kubernetes resource running forever. This is intentionally opt-in because accidental pruning can cause outages."
    },
    {
      question: "What is the primary architectural difference between Flux v2 and ArgoCD that affects how secrets are handled in the GitOps workflow?",
      options: [
        "ArgoCD supports SOPS-encrypted secrets natively; Flux does not",
        "Flux uses a push model where CI pushes to the cluster; ArgoCD uses a pull model from the cluster side",
        "Both use a pull model from the cluster side, but Flux has dedicated source and kustomize controllers while ArgoCD uses a single application controller",
        "ArgoCD requires cluster credentials to live in the CI system while Flux keeps them inside the cluster"
      ],
      answer: 2,
      explanation: "Both ArgoCD and Flux use a PULL model — the controller runs inside the cluster and pulls from Git, so cluster credentials never need to be in your CI system. The key architectural difference is that Flux v2 decomposes the problem into microcontrollers (source-controller, kustomize-controller, helm-controller, etc.) while ArgoCD uses a more monolithic architecture. Both support SOPS and external secret operators for secrets."
    },
    {
      question: "In Backstage, what is the purpose of the 'catalog-info.yaml' file placed at the root of each service repository?",
      options: [
        "It configures the GitHub Actions CI pipeline for the service",
        "It defines Kubernetes deployment manifests used by ArgoCD",
        "It registers the service as a Component in the Backstage Software Catalog with metadata, ownership, dependencies, and API contracts",
        "It specifies the Backstage Scaffolder template used to create new instances of this service"
      ],
      answer: 2,
      explanation: "catalog-info.yaml is the Backstage entity descriptor file. It registers the repository as a discoverable entity (Component, API, Resource, System, Domain, or Group) in the Software Catalog. Backstage's catalog-backend periodically scans registered locations for these files and indexes them. The 'dependsOn', 'providesApis', and 'consumesApis' fields create the service dependency graph visible in Backstage."
    }
  ]
};
