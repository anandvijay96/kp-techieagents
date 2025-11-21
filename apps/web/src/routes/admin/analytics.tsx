import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/analytics")({
	component: AnalyticsPage,
});

function AnalyticsPage() {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
				<p className="text-muted-foreground mt-2">
					Platform metrics and insights
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Coming Soon</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="text-muted-foreground">
						Analytics dashboard is currently under development.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
