import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/audit")({
	component: AuditLogsPage,
});

function AuditLogsPage() {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
				<p className="text-muted-foreground mt-2">
					System activity tracking
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Coming Soon</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="text-muted-foreground">
						Audit logging system is currently under development.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
