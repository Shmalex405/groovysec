// "Where approvals reach you": a teammate's agent asks, and the approver
// decides from their phone, on their computer mid-task, or in the console.
import { Laptop, LayoutDashboard, Smartphone } from "lucide-react";
import { SurfaceTabs } from "./surface-tabs";
import { IdeApprovalSequence, PhoneApprovalSequence } from "./approval-sequences";
import { AgentApprovalSequence } from "../admin/agent-approval-sequence";

export function ApprovalsShowcase({ initial = "phone" }: { initial?: "phone" | "computer" | "console" }) {
  return (
    <SurfaceTabs
      label="Where approvals reach you"
      initial={initial}
      tabs={[
        { key: "phone", label: "On your phone", sub: "A teammate's Claude Desktop, approved in Slack", icon: Smartphone, render: () => <PhoneApprovalSequence /> },
        { key: "computer", label: "On your computer", sub: "A teammate's Claude Code, approved mid-task", icon: Laptop, render: () => <IdeApprovalSequence /> },
        { key: "console", label: "In the console", sub: "Every hold, one queue", icon: LayoutDashboard, render: () => <AgentApprovalSequence /> },
      ]}
    />
  );
}
