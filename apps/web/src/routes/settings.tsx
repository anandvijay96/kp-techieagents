import { createFileRoute, redirect } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/settings")({
	component: RouteComponent,
	beforeLoad: async () => {
		const session = await getUser();
		if (!session) {
			throw redirect({
				to: "/login",
				search: {
					redirect: "/settings",
				},
			});
		}
		return { session };
	},
});

function RouteComponent() {
	const { session } = Route.useRouteContext();

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant="authenticated"
				user={{
					name: session.user.name,
					email: session.user.email,
					role: (session.user as any).role as
						| "ENGINEER"
						| "ENTERPRISE"
						| "ADMIN",
				}}
			/>
			<div className="container mx-auto px-4 pt-24 pb-12">
				<div className="mx-auto max-w-4xl space-y-6">
					<div>
						<h1 className="font-bold text-3xl">Settings</h1>
						<p className="mt-2 text-muted-foreground">
							Manage your account settings and preferences
						</p>
					</div>

					{/* Profile Information */}
					<Card>
						<CardHeader>
							<CardTitle>Profile Information</CardTitle>
							<CardDescription>Your basic account information</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="name">Name</Label>
								<Input
									id="name"
									value={session.user.name || ""}
									disabled
									className="bg-muted"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									value={session.user.email || ""}
									disabled
									className="bg-muted"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="role">Role</Label>
								<Input
									id="role"
									value={(session.user as any).role || ""}
									disabled
									className="bg-muted"
								/>
							</div>
						</CardContent>
					</Card>

					{/* Appearance */}
					<Card>
						<CardHeader>
							<CardTitle>Appearance</CardTitle>
							<CardDescription>
								Customize how TechieAgents looks
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center justify-between">
								<div>
									<Label>Theme</Label>
									<p className="text-muted-foreground text-sm">
										Choose your preferred theme
									</p>
								</div>
								<ThemeToggle />
							</div>
						</CardContent>
					</Card>

					{/* Future Settings Placeholder */}
					<Card className="border-dashed">
						<CardHeader>
							<CardTitle className="text-muted-foreground">
								Coming Soon
							</CardTitle>
							<CardDescription>
								Additional settings will be available here:
							</CardDescription>
						</CardHeader>
						<CardContent>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li>• Change Password</li>
								<li>• Email Notifications</li>
								<li>• Two-Factor Authentication</li>
								<li>• API Keys</li>
							</ul>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
