import { createFileRoute, redirect } from "@tanstack/react-router";
import { AlertCircle, Settings as SettingsIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/admin/settings")({
	component: RouteComponent,
	beforeLoad: async () => {
		const session = await getUser();
		if (!session) {
			throw redirect({
				to: "/login",
			});
		}
		const userRole = (session.user as any).role;
		if (userRole !== "ADMIN") {
			throw redirect({
				to: "/dashboard",
			});
		}
		return { session };
	},
});

function RouteComponent() {
	return (
		<div className="p-8">
			<div className="mx-auto max-w-4xl space-y-6">
				<div className="flex items-center gap-3">
					<SettingsIcon className="h-8 w-8" />
					<div>
						<h1 className="font-bold text-3xl">Admin Settings</h1>
						<p className="mt-1 text-muted-foreground">
							Configure platform-wide settings and preferences
						</p>
					</div>
				</div>

				<Alert>
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>MVP Placeholder</AlertTitle>
					<AlertDescription>
						These settings are UI-only for the MVP. Backend implementation will
						be added in future releases.
					</AlertDescription>
				</Alert>

				{/* Platform Configuration */}
				<Card>
					<CardHeader>
						<CardTitle>Platform Configuration</CardTitle>
						<CardDescription>General platform settings</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Registration Enabled</Label>
								<p className="text-muted-foreground text-sm">
									Allow new users to sign up
								</p>
							</div>
							<Switch defaultChecked disabled />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Agent Approval Required</Label>
								<p className="text-muted-foreground text-sm">
									New agents must be approved before publishing
								</p>
							</div>
							<Switch defaultChecked disabled />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Email Verification Required</Label>
								<p className="text-muted-foreground text-sm">
									Users must verify email before accessing platform
								</p>
							</div>
							<Switch disabled />
						</div>
					</CardContent>
				</Card>

				{/* Feature Flags */}
				<Card>
					<CardHeader>
						<CardTitle>Feature Flags</CardTitle>
						<CardDescription>
							Enable or disable platform features
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Payment Processing</Label>
								<p className="text-muted-foreground text-sm">
									Enable paid agents (Stripe integration)
								</p>
							</div>
							<Switch disabled />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Reviews & Ratings</Label>
								<p className="text-muted-foreground text-sm">
									Allow users to rate and review agents
								</p>
							</div>
							<Switch disabled />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Shopify Integration</Label>
								<p className="text-muted-foreground text-sm">
									Connect to Shopify store (Coming Soon)
								</p>
							</div>
							<Switch disabled />
						</div>
					</CardContent>
				</Card>

				{/* Maintenance Mode */}
				<Card>
					<CardHeader>
						<CardTitle>Maintenance Mode</CardTitle>
						<CardDescription>
							Put the platform into maintenance mode
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Enable Maintenance Mode</Label>
								<p className="text-muted-foreground text-sm">
									Display maintenance page to all non-admin users
								</p>
							</div>
							<Switch disabled />
						</div>
						<Alert
							variant="destructive"
							className="border-destructive/20 bg-destructive/10"
						>
							<AlertCircle className="h-4 w-4" />
							<AlertDescription className="text-sm">
								When enabled, only admins will be able to access the platform
							</AlertDescription>
						</Alert>
					</CardContent>
				</Card>

				{/* Analytics Configuration */}
				<Card>
					<CardHeader>
						<CardTitle>Analytics</CardTitle>
						<CardDescription>Configure analytics and tracking</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Track Downloads</Label>
								<p className="text-muted-foreground text-sm">
									Record agent download statistics
								</p>
							</div>
							<Switch defaultChecked disabled />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<Label>Track Page Views</Label>
								<p className="text-muted-foreground text-sm">
									Record agent page view statistics
								</p>
							</div>
							<Switch defaultChecked disabled />
						</div>
					</CardContent>
				</Card>

				{/* Actions */}
				<Card className="border-dashed">
					<CardHeader>
						<CardTitle className="text-muted-foreground">
							Future Actions
						</CardTitle>
						<CardDescription>
							Additional admin actions coming soon
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						<Button variant="outline" disabled className="w-full justify-start">
							Clear Cache
						</Button>
						<Button variant="outline" disabled className="w-full justify-start">
							Export Analytics Report
						</Button>
						<Button variant="outline" disabled className="w-full justify-start">
							Regenerate Search Index
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
