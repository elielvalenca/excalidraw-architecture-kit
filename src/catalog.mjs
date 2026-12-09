// Library catalog. Colours are Excalidraw's own palette (open-color shade 0 for the
// tile fill, shade 8 for stroke/glyph), so users can recolour from the picker.
export const TONES = {
  blue:   { fill: "#e7f5ff", stroke: "#1971c2" }, // compute
  violet: { fill: "#f3f0ff", stroke: "#6741d9" }, // messaging / integration
  green:  { fill: "#ebfbee", stroke: "#2f9e44" }, // data at rest
  orange: { fill: "#fff4e6", stroke: "#e8590c" }, // edge / network
  red:    { fill: "#fff5f5", stroke: "#e03131" }, // security
  teal:   { fill: "#e6fcf5", stroke: "#0c8599" }, // observability
  gray:   { fill: "#f8f9fa", stroke: "#343a40" }, // actors / external
};

// glyph: "lucide:<name>" or "glyph:<file>" (sources/glyphs)
export const COMPONENTS = [
  ["service", "Service", "lucide:box", "blue"],
  ["microservices", "Microservices", "lucide:boxes", "blue"],
  ["function", "Function", "lucide:square-function", "blue"],
  ["container", "Container", "lucide:container", "blue"],
  ["server", "Server / node", "lucide:server", "blue"],
  ["worker", "Worker / job", "lucide:cog", "blue"],
  ["scheduler", "Scheduler", "lucide:calendar-clock", "blue"],
  ["api-gateway", "API gateway", "lucide:route", "orange"],
  ["load-balancer", "Load balancer", "lucide:split", "orange"],
  ["cdn", "CDN", "lucide:globe", "orange"],
  ["dns", "DNS", "lucide:signpost", "orange"],
  ["firewall", "Firewall", "lucide:brick-wall", "red"],
  ["identity", "Identity / Auth", "lucide:fingerprint", "red"],
  ["secrets", "Secrets", "lucide:key-round", "red"],
  ["web-app", "Web app", "lucide:app-window", "gray"],
  ["mobile-app", "Mobile app", "lucide:smartphone", "gray"],
  ["user", "User", "lucide:user-round", "gray"],
  ["external", "External system", "lucide:cloud", "gray"],
  ["notification", "Notification", "lucide:bell", "violet"],
  ["observability", "Observability", "lucide:activity", "teal"],
];

export const DATA = [
  ["database", "Database", "lucide:database", "green"],
  ["document-db", "Document DB", "lucide:file-json", "green"],
  ["key-value", "Key-value store", "lucide:key", "green"],
  ["cache", "Cache", "lucide:memory-stick", "green"],
  ["object-storage", "Object storage", "lucide:archive", "green"],
  ["warehouse", "Data warehouse", "lucide:warehouse", "green"],
  ["data-lake", "Data lake", "lucide:waves", "green"],
  ["search-index", "Search index", "lucide:scan-search", "green"],
  ["time-series", "Time series DB", "lucide:chart-spline", "green"],
  ["files", "Files / batch", "lucide:files", "green"],
  ["queue", "Queue", "glyph:queue", "violet"],
  ["dlq", "Dead-letter queue", "glyph:dlq", "violet"],
  ["topic", "Topic", "glyph:topic", "violet"],
  ["stream", "Event stream", "glyph:stream", "violet"],
  ["event", "Event", "lucide:zap", "violet"],
  ["event-bus", "Event bus", "lucide:network", "violet"],
  ["webhook", "Webhook", "lucide:webhook", "violet"],
  ["cdc", "Change data capture", "lucide:history", "violet"],
  ["outbox", "Outbox", "lucide:database-arrow-up", "violet"],
  ["outbox-relay", "Outbox relay", "lucide:send-horizontal", "violet"],
  ["pipeline", "ETL / pipeline", "lucide:workflow", "violet"],
  ["schema-registry", "Schema registry", "lucide:book-marked", "violet"],
];

// [file in sources/aws, label]
export const AWS = [
  ["AWS-Lambda", "Lambda"],
  ["Amazon-EC2", "EC2"],
  ["AWS-Fargate", "Fargate"],
  ["Amazon-Elastic-Container-Service", "ECS"],
  ["Amazon-Elastic-Kubernetes-Service", "EKS"],
  ["Amazon-API-Gateway", "API Gateway"],
  ["Amazon-CloudFront", "CloudFront"],
  ["Amazon-Simple-Storage-Service", "S3"],
  ["Amazon-RDS", "RDS"],
  ["Amazon-Aurora", "Aurora"],
  ["Amazon-DynamoDB", "DynamoDB"],
  ["Amazon-ElastiCache", "ElastiCache"],
  ["Amazon-Redshift", "Redshift"],
  ["Amazon-Simple-Queue-Service", "SQS"],
  ["Amazon-Simple-Notification-Service", "SNS"],
  ["Amazon-EventBridge", "EventBridge"],
  ["AWS-Step-Functions", "Step Functions"],
  ["Amazon-Kinesis-Data-Streams", "Kinesis Data Streams"],
  ["Amazon-Managed-Streaming-for-Apache-Kafka", "MSK"],
  ["Amazon-CloudWatch", "CloudWatch"],
];

// [file in sources/gcp, label]. New 2025 product icons where Google published one
// (BigQuery, Cloud Run, GKE, …), the official legacy set for everything else.
export const GCP = [
  ["BigQuery", "BigQuery"],
  ["pubsub", "Pub/Sub"],
  ["dataflow", "Dataflow"],
  ["dataproc", "Dataproc"],
  ["cloud_composer", "Composer"],
  ["datastream", "Datastream"],
  ["Looker", "Looker"],
  ["CloudRun", "Cloud Run"],
  ["cloud_functions", "Cloud Functions"],
  ["GKE", "GKE"],
  ["ComputeEngine", "Compute Engine"],
  ["Cloud_Storage", "Cloud Storage"],
  ["CloudSQL", "Cloud SQL"],
  ["CloudSpanner", "Spanner"],
  ["AlloyDB", "AlloyDB"],
  ["firestore", "Firestore"],
  ["bigtable", "Bigtable"],
  ["memorystore", "Memorystore"],
  ["eventarc", "Eventarc"],
  ["workflows", "Workflows"],
];

// [simple-icons slug, label] — monochrome brand marks
export const OSS_DATA = [
  ["postgresql", "PostgreSQL"],
  ["mysql", "MySQL"],
  ["redis", "Redis"],
  ["mongodb", "MongoDB"],
  ["apachecassandra", "Cassandra"],
  ["elasticsearch", "Elasticsearch"],
  ["clickhouse", "ClickHouse"],
  ["snowflake", "Snowflake"],
  ["databricks", "Databricks"],
  ["apachekafka", "Kafka"],
  ["apachepulsar", "Pulsar"],
  ["rabbitmq", "RabbitMQ"],
  ["natsdotio", "NATS"],
  ["apacheairflow", "Airflow"],
  ["apachespark", "Spark"],
  ["apacheflink", "Flink"],
];

export const OSS_PLATFORM = [
  ["docker", "Docker"],
  ["kubernetes", "Kubernetes"],
  ["helm", "Helm"],
  ["argo", "Argo"],
  ["terraform", "Terraform"],
  ["nginx", "NGINX"],
  ["envoyproxy", "Envoy"],
  ["istio", "Istio"],
  ["grafana", "Grafana"],
  ["prometheus", "Prometheus"],
  ["opentelemetry", "OpenTelemetry"],
  ["jaeger", "Jaeger"],
  ["datadog", "Datadog"],
  ["sentry", "Sentry"],
  ["githubactions", "GitHub Actions"],
  ["gitlab", "GitLab"],
  ["vault", "Vault"],
  ["graphql", "GraphQL"],
];
