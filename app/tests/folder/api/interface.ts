interface CreateFeatureData {
  title: string;
  description?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "DRAFT" | "IN PROGRESS" | "READY" | "RELEASED";
}
