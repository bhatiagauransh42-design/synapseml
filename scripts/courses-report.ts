import fs from "node:fs";
import path from "node:path";
import { buildCourseIndex } from "./courses-index.ts";

const stats = buildCourseIndex();
const report = `# SynapseML Courses v2 — Content & Deduplication Report

Generated: ${new Date().toISOString()}

## Lesson Inventory
- Total lessons under \`content/courses/\`: **${stats.totalLessons}**
- Ready lessons (shown in temple & courses): **${stats.readyLessons}**
- Draft lessons: **${stats.totalLessons - stats.readyLessons}**

## Classified & Deduplicated Knowledge Hub Resources
- Total mapped items: **${stats.mappedResources}**
- Duplicates merged (canonical URL / title similarity): **${stats.duplicatesMerged}**
- Course breakdown:
  - \`ml\` (Advanced ML): **${stats.byCourse.ml}**
  - \`quant\` (Quantitative Finance): **${stats.byCourse.quant}**
  - \`cp\` (Competitive Programming): **${stats.byCourse.cp}**

## Output Artifacts
- \`data/courses/catalog.json\`
- \`data/courses/search-index.json\`
`;

const reportPath = path.join(process.cwd(), "scripts", "reports", "courses-report.md");
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, report, "utf8");
console.log("[content:report] Wrote", reportPath);
