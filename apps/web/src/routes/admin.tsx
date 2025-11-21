import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
	useLocation,
} from "@tanstack/react-router";
import {
	BarChart3,
	FileCheck,
	FolderTree,
	LayoutDashboard,
	Settings,
	Shield,
	Users,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { getUser } from "@/functions/get-user";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
	component: AdminLayout,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
	loader: async ({ context }) => {
		if (!context.session) {
			throw redirect({ to: "/login" });
		}
		// Check if user has ADMIN role
		if (context.session.user.role !== "ADMIN") {
			throw redirect({ to: "/dashboard" });
		}
		return {};
	},
});

const adminNavItems = [
	{
		title: "Overview",
		href: "/admin",
		icon: LayoutDashboard,
	},
	{
		title: "Agent Moderation",
		href: "/admin/agents",
		icon: FileCheck,
	},
	{
		title: "User Management",
		href: "/admin/users",
		icon: Users,
	},
	{
		title: "Categories",
		href: "/admin/categories",
		icon: FolderTree,
	},
	{
		title: "Analytics",
		href: "/admin/analytics",
		icon: BarChart3,
	},
	{
		title: "Audit Logs",
		href: "/admin/audit",
		icon: Shield,
	},
	{
		title: "Settings",
		href: "/admin/settings",
		icon: Settings,
	},
];

function AdminLayout() {
	const { session } = Route.useRouteContext();
	const location = useLocation();

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant="authenticated"
				user={{
					name: session.user.name,
					email: session.user.email,
					role: "ADMIN",
				}}
			/>

			<div className="flex pt-16">
				{/* Sidebar */}
				<aside className="fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 border-border border-r bg-card">
					<div className="p-6">
						<div className="mb-6">
							<h2 className="flex items-center gap-2 font-semibold text-lg">
								<Shield className="h-5 w-5 text-primary" />
								Admin Panel
							</h2>
							<p className="mt-1 text-muted-foreground text-sm">
								Platform management
							</p>
						</div>

						<nav className="space-y-1">
							{adminNavItems.map((item) => {
								const Icon = item.icon;
								const isActive = location.pathname === item.href;

								return (
									<Link
										key={item.href}
										to={item.href}
										className={cn(
											"flex items-center gap-3 rounded-lg px-3 py-2 font-medium text-sm transition-colors",
											isActive
												? "bg-primary text-primary-foreground"
												: "text-muted-foreground hover:bg-accent hover:text-foreground",
										)}
									>
										<Icon className="h-4 w-4" />
										{item.title}
									</Link>
								);
							})}
						</nav>
					</div>
				</aside>

				{/* Main Content */}
				<main className="ml-64 flex-1 p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
