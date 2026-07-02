// ═══════════════════════════════════════════════════════════════
// DAY 52 — Project 22: GitOps Deployment Stack with ArgoCD & Kubernetes
// Phase 4, Week 11 | Tuesday | 6 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 52,
  date: "2026-01-01",
  phase: 4,
  week: 11,
  weekday: "Tuesday",
  type: "project",
  title: "PROJECT 22: GitOps Deployment Stack with ArgoCD & Kubernetes",
  shortTitle: "GitOps Stack",
  description: "Deploy a multi-environment GitOps stack: configure ArgoCD applications, write Kubernetes manifests, implement automated rollback policies, and progressive delivery with Argo Rollouts.",
  topics: ["argocd-setup", "kubernetes-manifests", "sync-policies", "automated-rollback", "multi-env", "progressive-delivery"],
  estimatedTime: "6 hours",
  difficulty: "advanced",
  techPills: ["docker", "python", "gcp"],

  objectives: [
    "Design and implement a GitOps repository layout with environments/dev/ and environments/prod/ using Kustomize overlays",
    "Install ArgoCD on a local Kubernetes cluster (kind or minikube) and expose the UI via port-forward or LoadBalancer",
    "Write production-ready Kubernetes manifests (Deployment, Service, Ingress, ConfigMap, HorizontalPodAutoscaler) for the FastAPI ML service",
    "Configure an ArgoCD ApplicationSet that templates deployments across dev and prod environments from a single source of truth",
    "Implement a three-step Argo Rollouts canary delivery (20% → 50% → 100%) with Prometheus-based AnalysisTemplate for automated rollback",
    "Seal database credentials with Sealed Secrets so encrypted secrets can be safely committed to Git"
  ],

  theory: `<h3>1. Git Repository Structure for GitOps: Monorepo vs Polyrepo</h3>
<p>The structure of your GitOps repository determines how easy it is to understand environment differences, promote changes, and audit deployments. There are two dominant patterns:</p>

<p><strong>Monorepo (App code + manifests in one repo):</strong> Easier to correlate code changes with manifest changes. PRs that touch both code and deployment config are atomic. Downside: CI pipelines become complex; permissions to deploy are not separate from permissions to code.</p>

<p><strong>Polyrepo (Separate manifests repo):</strong> Stronger separation of concerns. Platform teams own the manifests repo; app teams own the code repo. CI pushes a new image tag to the manifests repo via a bot commit or image-updater. This is the production-recommended pattern.</p>

<p>Recommended directory layout for the manifests repo:</p>

<pre><code class="language-yaml"># k8s-manifests/ — the GitOps repository
k8s-manifests/
├── apps/
│   └── fastapi-ml-service/
│       ├── base/                    # Shared Kustomize base
│       │   ├── kustomization.yaml
│       │   ├── deployment.yaml
│       │   ├── service.yaml
│       │   ├── ingress.yaml
│       │   ├── hpa.yaml
│       │   └── configmap.yaml
│       └── overlays/
│           ├── dev/                 # Dev-specific patches
│           │   ├── kustomization.yaml
│           │   ├── replica-patch.yaml   # replicas: 1
│           │   └── resource-limits.yaml # small CPU/mem
│           └── prod/                # Prod-specific patches
│               ├── kustomization.yaml
│               ├── replica-patch.yaml   # replicas: 5
│               └── resource-limits.yaml # production CPU/mem
├── argocd/
│   ├── app-dev.yaml
│   ├── app-prod.yaml
│   └── appset-all-envs.yaml        # ApplicationSet
├── rollouts/
│   ├── canary-rollout.yaml
│   └── analysis-template.yaml
└── sealed-secrets/
    ├── db-credentials-dev.yaml     # SealedSecret (safe to commit)
    └── db-credentials-prod.yaml</code></pre>

<h3>2. Kubernetes Manifests: Production-Ready YAML</h3>
<p>Real production manifests need resource limits, liveness/readiness probes, pod disruption budgets, and security contexts. Here are the core manifests for the FastAPI ML service:</p>

<pre><code class="language-yaml"># apps/fastapi-ml-service/base/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fastapi-ml-service
  labels:
    app: fastapi-ml-service
    version: "1.0.0"
spec:
  replicas: 3
  selector:
    matchLabels:
      app: fastapi-ml-service
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0          # Zero-downtime rollout
  template:
    metadata:
      labels:
        app: fastapi-ml-service
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8000"
        prometheus.io/path: "/metrics"
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 2000
      containers:
        - name: fastapi
          image: myrepo/fastapi-ml-service:1.0.0
          ports:
            - containerPort: 8000
              name: http
          envFrom:
            - configMapRef:
                name: fastapi-ml-config
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-credentials
                  key: password
          resources:
            requests:
              cpu: "500m"
              memory: "512Mi"
            limits:
              cpu: "2000m"
              memory: "2Gi"
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 30
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /ready
              port: 8000
            initialDelaySeconds: 10
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: fastapi-ml-service
spec:
  selector:
    app: fastapi-ml-service
  ports:
    - name: http
      port: 80
      targetPort: 8000
  type: ClusterIP
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: fastapi-ml-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - api.mycompany.com
      secretName: fastapi-tls
  rules:
    - host: api.mycompany.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: fastapi-ml-service
                port:
                  number: 80</code></pre>

<h3>3. ArgoCD Installation and Initial Setup</h3>

<pre><code class="language-bash"># Step 1: Create a local kind cluster
kind create cluster --name gitops-demo --config kind-config.yaml

# kind-config.yaml
cat &lt;&lt;EOF &gt; kind-config.yaml
apiVersion: kind.x-k8s.io/v1alpha4
kind: Cluster
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 80
      - containerPort: 443
        hostPort: 443
EOF

# Step 2: Install ArgoCD
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Step 3: Wait for ArgoCD pods to be ready
kubectl wait --for=condition=Ready pods --all -n argocd --timeout=300s

# Step 4: Get the initial admin password
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d && echo

# Step 5: Port-forward the UI
kubectl port-forward svc/argocd-server -n argocd 8080:443 &amp;

# Step 6: Login with CLI
argocd login localhost:8080 --username admin --password &lt;PASSWORD&gt; --insecure

# Step 7: Install Argo Rollouts
kubectl create namespace argo-rollouts
kubectl apply -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/latest/download/install.yaml</code></pre>

<h3>4. ApplicationSet: Deploying to Multiple Environments from One Template</h3>
<p>An ApplicationSet is an ArgoCD CRD that uses generators to create multiple Application objects from a single template. The List generator is the simplest: you enumerate environments and the template is instantiated for each.</p>

<pre><code class="language-yaml"># argocd/appset-all-envs.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: fastapi-ml-service-envs
  namespace: argocd
spec:
  generators:
    - list:
        elements:
          - env: dev
            cluster: https://kubernetes.default.svc
            namespace: development
            syncPolicy: automated
            replicas: "1"
          - env: prod
            cluster: https://prod-cluster.mycompany.com
            namespace: production
            syncPolicy: manual
            replicas: "5"
  template:
    metadata:
      name: fastapi-ml-service-{{env}}
    spec:
      project: default
      source:
        repoURL: https://github.com/myorg/k8s-manifests.git
        targetRevision: HEAD
        path: apps/fastapi-ml-service/overlays/{{env}}
      destination:
        server: "{{cluster}}"
        namespace: "{{namespace}}"
      syncPolicy:
        syncOptions:
          - CreateNamespace=true
        automated:
          prune: true
          selfHeal: true</code></pre>

<h3>5. Argo Rollouts Canary with Prometheus Analysis</h3>
<p>A three-step canary uses weighted traffic splitting. Argo Rollouts integrates with NGINX Ingress or Istio VirtualService to route a precise percentage of real traffic to the canary pods:</p>

<pre><code class="language-yaml"># rollouts/canary-rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: fastapi-ml-service
  namespace: production
spec:
  replicas: 10
  selector:
    matchLabels:
      app: fastapi-ml-service
  template:
    metadata:
      labels:
        app: fastapi-ml-service
    spec:
      containers:
        - name: fastapi
          image: myrepo/fastapi-ml-service:2.0.0
          ports: [{containerPort: 8000}]
  strategy:
    canary:
      canaryService: fastapi-ml-canary-svc
      stableService: fastapi-ml-stable-svc
      trafficRouting:
        nginx:
          stableIngress: fastapi-ml-ingress
      steps:
        - setWeight: 20
        - pause: {duration: 5m}
        - analysis:
            templates:
              - templateName: error-rate-analysis
        - setWeight: 50
        - pause: {}            # Manual promotion gate
        - setWeight: 100
---
# rollouts/analysis-template.yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: error-rate-analysis
  namespace: production
spec:
  metrics:
    - name: http-5xx-rate
      interval: 2m
      failureLimit: 2          # Abort after 2 consecutive failures
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring:9090
          query: |
            sum(rate(http_requests_total{
              app="fastapi-ml-service",
              status=~"5..",
              pod=~".*canary.*"
            }[5m]))
            /
            sum(rate(http_requests_total{
              app="fastapi-ml-service",
              pod=~".*canary.*"
            }[5m]))
      successCondition: result[0] < 0.05
      failureCondition: result[0] >= 0.05
    - name: p99-latency
      interval: 2m
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring:9090
          query: |
            histogram_quantile(0.99,
              rate(http_request_duration_seconds_bucket{
                app="fastapi-ml-service",
                pod=~".*canary.*"
              }[5m])
            )
      successCondition: result[0] < 0.5     # p99 < 500ms</code></pre>

<h3>6. Secrets Management in GitOps: Sealed Secrets vs External Secrets vs SOPS</h3>
<p>The hardest problem in GitOps is secrets: you cannot commit plaintext secrets to Git, but you want everything in Git. Three approaches are widely used:</p>

<table class="comparison-table">
  <tr><th>Approach</th><th>How it works</th><th>Key benefit</th><th>Key limitation</th></tr>
  <tr><td><strong>Sealed Secrets</strong></td><td>kubeseal CLI encrypts a Secret with the cluster's public key; only the in-cluster controller can decrypt</td><td>Simple; no external dependency</td><td>Tied to one cluster; rotation requires re-sealing</td></tr>
  <tr><td><strong>External Secrets Operator</strong></td><td>Syncs secrets from AWS Secrets Manager, GCP Secret Manager, or HashiCorp Vault into Kubernetes Secrets</td><td>Single source of truth outside Git; easy rotation</td><td>External dependency; slightly more complex setup</td></tr>
  <tr><td><strong>SOPS + age/KMS</strong></td><td>Encrypts secret files in Git using age keys or cloud KMS; Flux decrypts at sync time</td><td>Flux-native; works with any file format</td><td>Key management overhead; CI needs KMS access</td></tr>
</table>

<pre><code class="language-bash"># Sealed Secrets workflow
# 1. Install the controller
helm install sealed-secrets sealed-secrets/sealed-secrets -n kube-system

# 2. Create a plain Kubernetes Secret (never commit this)
kubectl create secret generic db-credentials \
  --from-literal=password=s3cr3t_db_p4ss \
  --dry-run=client -o yaml &gt; /tmp/db-secret.yaml

# 3. Seal it (uses the cluster's public key)
kubeseal --format yaml &lt; /tmp/db-secret.yaml &gt; sealed-secrets/db-credentials-prod.yaml

# 4. Commit the SealedSecret — safe to push to Git
git add sealed-secrets/db-credentials-prod.yaml
git commit -m "feat: add sealed database credentials for prod"

# The controller in-cluster will decrypt and create the real Secret automatically</code></pre>`,

  project: {
    icon: "🔱",
    num: 22,
    title: "GitOps Deployment Stack with ArgoCD & Kubernetes",
    requirements: [
      "Local Kubernetes cluster using kind (Kubernetes-in-Docker) or minikube",
      "ArgoCD installed in the argocd namespace with UI accessible via port-forward on 8080",
      "Argo Rollouts controller installed in argo-rollouts namespace",
      "Sealed Secrets controller installed in kube-system namespace",
      "Git repository with environments/dev/ and environments/prod/ Kustomize overlays",
      "Prometheus installed (via kube-prometheus-stack Helm chart) for AnalysisTemplate metrics",
      "ArgoCD Application syncing the FastAPI ML service from Day 46 to the dev namespace",
      "Argo Rollouts canary with 3 steps (20% → 50% → 100%) and Prometheus AnalysisTemplate"
    ],
    deliverables: [
      "k8s/base/ — Kubernetes manifests (Deployment, Service, Ingress, ConfigMap, HPA, PodDisruptionBudget)",
      "k8s/overlays/dev/ and k8s/overlays/prod/ — Kustomize overlays with environment-specific patches",
      "argocd/app-dev.yaml and argocd/app-prod.yaml — ArgoCD Application manifests",
      "argocd/appset-all-envs.yaml — ApplicationSet templating both environments",
      "rollouts/canary-rollout.yaml — Argo Rollouts canary with 3 steps and manual promotion gate at 50%",
      "rollouts/analysis-template.yaml — Prometheus AnalysisTemplate checking 5xx rate < 5% and p99 < 500ms",
      "sealed-secrets/db-credentials-dev.yaml — SealedSecret for dev database password",
      "README.md — Step-by-step deploy instructions including cluster setup, ArgoCD install, and demo commands"
    ],
    steps: [
      "Create the kind cluster using kind create cluster --name gitops-demo, verify with kubectl cluster-info, then install ArgoCD and Argo Rollouts using kubectl apply",
      "Install Prometheus via Helm: helm install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n monitoring --create-namespace, wait for pods to be ready",
      "Scaffold the Git repository structure: create apps/fastapi-ml-service/base/ with all Kubernetes manifests, then create overlays/dev/ and overlays/prod/ with Kustomize patches for replica count and resource limits",
      "Install Sealed Secrets controller, retrieve the cluster public key with kubeseal --fetch-cert, then seal a test database credential secret and commit it to the repo",
      "Apply the ArgoCD Application manifest for the dev environment: kubectl apply -f argocd/app-dev.yaml, then watch ArgoCD sync the application in the UI at localhost:8080",
      "Write the Argo Rollouts canary manifest and AnalysisTemplate, apply them: kubectl apply -f rollouts/, verify the Rollout object is created with kubectl argo rollouts get rollout fastapi-ml-service",
      "Trigger a canary release by updating the image tag in kustomization.yaml, commit and push, watch ArgoCD sync the change and Argo Rollouts begin the canary steps",
      "Demonstrate automated rollback: inject errors into the canary deployment using kubectl exec to return HTTP 500s, watch the AnalysisTemplate fail and the rollout abort back to the stable version"
    ]
  },

  exercises: [
    {
      title: "Add an ArgoCD PostSync Health Check Hook",
      description: "Add a Kubernetes Job resource to your manifests that runs as an ArgoCD PostSync hook. The Job should use curl to hit the /health endpoint of the deployed FastAPI service and exit with code 1 if the response is not HTTP 200. Annotate the Job with argocd.argoproj.io/hook: PostSync and argocd.argoproj.io/hook-delete-policy: HookSucceeded. Test it by syncing the ArgoCD Application and verifying in the ArgoCD UI that the hook job runs and completes successfully. Then break the /health endpoint and verify that ArgoCD marks the sync as Failed.",
      hint: "PostSync hooks run after all resources are synced and healthy. Use argocd.argoproj.io/hook-delete-policy: HookFailed to keep the Job around for debugging when it fails. The Job spec should use restartPolicy: Never and set backoffLimit: 0 so one failure immediately surfaces. Use kubectl logs job/health-check-hook -n production to debug failures."
    },
    {
      title: "Configure Multi-Cluster ArgoCD Deployment",
      description: "Create a second kind cluster (kind create cluster --name prod-cluster), add it to ArgoCD with argocd cluster add prod-cluster, then modify the ApplicationSet to deploy the FastAPI ML service simultaneously to both clusters. Verify that both clusters show the application as Healthy and Synced in ArgoCD. Then update the image tag in Git and verify that ArgoCD syncs the change to both clusters within the automated sync interval. Measure the time from Git push to successful deployment on both clusters.",
      hint: "Use argocd cluster list to see registered clusters. Each cluster is identified by its API server URL in the ApplicationSet destination.server field. For kind, get the URL with kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}' after switching context to the target cluster. Make sure ArgoCD has RBAC permissions in the target cluster by checking the argocd-manager ServiceAccount."
    },
    {
      title: "Implement GitOps Drift Detection Alert",
      description: "Write a Python script that queries the ArgoCD API every 5 minutes and sends a Slack notification when any Application's sync status is OutOfSync for more than 10 minutes. Use the ArgoCD REST API endpoint GET /api/v1/applications to retrieve all apps, check syncStatus.status field. For the Slack notification, use the Slack Incoming Webhooks API. Store the ArgoCD admin token in a Kubernetes Secret and mount it into a CronJob that runs your Python script. The CronJob should itself be managed by ArgoCD.",
      hint: "Get an ArgoCD API token with: argocd account generate-token. The REST API base URL is http://argocd-server.argocd.svc.cluster.local/api/v1. Use Python requests library: response = requests.get(f'{base_url}/applications', headers={'Authorization': f'Bearer {token}'}, verify=False). Track first-seen-OutOfSync time in a ConfigMap to implement the 10-minute threshold before alerting."
    }
  ],

  resources: [
    { title: "ArgoCD Getting Started Guide", url: "https://argo-cd.readthedocs.io/en/stable/getting_started/", type: "official" },
    { title: "kind — Kubernetes-in-Docker Documentation", url: "https://kind.sigs.k8s.io/docs/user/quick-start/", type: "official" },
    { title: "Sealed Secrets GitHub Repository", url: "https://github.com/bitnami-labs/sealed-secrets", type: "tool" },
    { title: "Argo Rollouts — Getting Started", url: "https://argoproj.github.io/rollouts/getting-started/", type: "official" },
    { title: "GitOps Working Group — CNCF", url: "https://github.com/cncf/tag-app-delivery/tree/main/gitops-wg", type: "article" },
    { title: "Flux Multi-Tenancy Guide", url: "https://fluxcd.io/flux/guides/repository-structure/", type: "official" },
    { title: "Argo Rollouts — Canary Deployment Strategy", url: "https://argoproj.github.io/rollouts/features/canary/", type: "official" },
    { title: "cert-manager Documentation", url: "https://cert-manager.io/docs/", type: "official" },
    { title: "Ingress-NGINX Controller Documentation", url: "https://kubernetes.github.io/ingress-nginx/", type: "official" },
    { title: "ArgoCD — ApplicationSet Controller Documentation", url: "https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/", type: "official" }
  ],

  quiz: [
    {
      question: "An ArgoCD ApplicationSet uses a List generator. If you add a third element to the list, what happens automatically?",
      options: [
        "You must manually create a new ArgoCD Application for the new element",
        "ArgoCD creates a new Application object from the template with the new element's values substituted in",
        "The ApplicationSet controller validates the new element but does not create an Application until you run argocd app sync",
        "ArgoCD sends a webhook notification and waits for manual approval before creating the Application"
      ],
      answer: 1,
      explanation: "The ApplicationSet controller continuously watches the ApplicationSet resource. When the List generator produces a new element (e.g., a new environment), the controller automatically creates a new ArgoCD Application using the template with the element's values substituted. This is the core value of ApplicationSet — one template, many Applications, managed declaratively."
    },
    {
      question: "What is the fundamental security advantage of Sealed Secrets over storing secrets in a HashiCorp Vault and using the External Secrets Operator?",
      options: [
        "Sealed Secrets are encrypted with AES-256 while Vault uses AES-128",
        "Sealed Secrets can be committed to Git because they can only be decrypted by the specific cluster controller that has the private key",
        "Sealed Secrets support automatic rotation while External Secrets Operator does not",
        "Sealed Secrets require no RBAC configuration while Vault requires extensive policy setup"
      ],
      answer: 1,
      explanation: "Sealed Secrets use asymmetric encryption: the public key is used by kubeseal to encrypt, and only the in-cluster controller holds the private key to decrypt. This means the SealedSecret YAML is safe to commit to public Git repositories — even if an attacker reads it, they cannot decrypt it without the cluster's private key. External Secrets Operator is architecturally superior (centralized management, easier rotation) but secrets are NOT in Git — they live in Vault/AWS/GCP."
    },
    {
      question: "In an Argo Rollouts canary analysis, what happens when the AnalysisTemplate's failureCondition is met before the canary reaches 100% traffic?",
      options: [
        "The rollout pauses and waits for manual intervention to decide whether to continue or abort",
        "The canary continues to the next step but logs a warning",
        "The rollout is automatically aborted and traffic is shifted back 100% to the stable version",
        "The rollout is paused and the canary is scaled to zero while the stable version continues serving traffic"
      ],
      answer: 2,
      explanation: "When an AnalysisRun fails (the failureCondition is met and the failureLimit is exceeded), Argo Rollouts automatically aborts the rollout and performs a full rollback: all traffic is shifted back to the stable version and the canary pods are scaled down. This is the key automation benefit — no on-call engineer needs to be paged to abort a bad canary if Prometheus can detect the error rate spike."
    },
    {
      question: "What does 'drift detection' mean in the context of GitOps, and how does ArgoCD respond to it?",
      options: [
        "Drift detection identifies when a Git commit diverges from the main branch and requires a pull request",
        "Drift detection identifies when the live cluster state differs from the desired state in Git; ArgoCD marks the app as OutOfSync and can automatically reconcile if selfHeal is enabled",
        "Drift detection identifies when Docker image digests differ between environments and triggers a redeployment",
        "Drift detection identifies when Kubernetes node versions drift from the desired version and triggers node pool upgrades"
      ],
      answer: 1,
      explanation: "In GitOps, drift is the divergence between the declared desired state (Git) and the actual observed state (live cluster). ArgoCD's Application Controller continuously compares these states using a three-way diff (similar to kubectl apply). When drift is detected, the app is marked OutOfSync. With selfHeal: true, ArgoCD automatically triggers a sync to restore the desired state. Without selfHeal, it waits for manual action and can send notifications via argocd-notifications."
    }
  ]
};
