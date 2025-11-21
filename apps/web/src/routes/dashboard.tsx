import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import {
	DollarSign,
	Download,
	Eye,
	Loader2,
	Package,
	TrendingUp,
} from "lucide-react";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { DownloadsChart } from "@/components/dashboard/downloads-chart";
import { PerformanceTable } from "@/components/dashboard/performance-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/dashboard")({
	component: RouteComponent,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
	loader: async ({ context }) => {
		if (!context.session) {
			throw redirect({
				to: "/login",
			});
		}
	},
});

function RouteComponent() {
	const { session } = Route.useRouteContext();
	const trpc = useTRPC();
	const isEngineer = session?.user.role === "ENGINEER";

	// Check if we're on a child route (e.g., /dashboard/agents/new)
	// If so, render only the child route via Outlet
	const isChildRoute =
		typeof window !== "undefined" && window.location.pathname !== "/dashboard";

	// Fetch analytics data for engineers
	const dashboardStats = useQuery({
		...trpc.analytics.getDashboardStats.queryOptions(),
		enabled: isEngineer,
		staleTime: 2 * 60 * 1000, // Cache for 2 minutes
	});

	const downloadTrend = useQuery({
		...trpc.analytics.getDownloadTrend.queryOptions({ days: 30 }),
		enabled: isEngineer,
		staleTime: 5 * 60 * 1000, // Cache for 5 minutes
	});

	const agentPerformance = useQuery({
		...trpc.analytics.getAgentPerformance.queryOptions(),
		enabled: isEngineer,
		staleTime: 2 * 60 * 1000,
	});

	const recentActivity = useQuery({
		...trpc.analytics.getRecentActivity.queryOptions({ limit: 10 }),
		enabled: isEngineer,
		staleTime: 1 * 60 * 1000, // Cache for 1 minute
	});

	const stats = dashboardStats.data;
	const isLoading = dashboardStats.isLoading;

	// If on child route, render only the child
	if (isChildRoute) {
		return <Outlet />;
	}

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant="authenticated"
				user={{
					name: session?.user.name,
					email: session?.user.email,
					role: session?.user.role as "ENGINEER" | "ENTERPRISE",
				}}
			/>
			<div className="container mx-auto px-4 pt-24 pb-12">
				{/* Header */}
				<div className="mb-8 flex items-center justify-between">
					<div>
						<h1 className="mb-2 font-bold text-4xl">Dashboard</h1>
						<p className="text-muted-foreground">
							Welcome back, {session?.user.name || session?.user.email}
						</p>
					</div>
					{isEngineer && (
						<Button
							onClick={() => (window.location.href = "/dashboard/agents")}
						>
							<Package className="mr-2 h-4 w-4" />
							Manage Agents
						</Button>
					)}
				</div>

				{/* Engineer Dashboard with Analytics */}
				{isEngineer && (
					<>
						{/* Loading State */}
						{isLoading && (
							<div className="flex items-center justify-center py-12">
								<Loader2 className="h-8 w-8 animate-spin text-primary" />
								<p className="ml-3 text-muted-foreground">
									Loading analytics...
								</p>
							</div>
						)}

						{/* Stats Grid */}
						{!isLoading && stats && (
							<>
								<div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
									<StatsCard
										title="Total Downloads"
										value={stats.totalDownloads}
										icon={Download}
										trend={stats.downloadsTrend}
										trendLabel="vs last month"
									/>
									<StatsCard
										title="Total Views"
										value={stats.totalViews}
										icon={Eye}
										trend={stats.viewsTrend}
										trendLabel="vs last month"
									/>
									<StatsCard
										title="Total Revenue"
										value={`$${(stats.totalRevenue / 100).toFixed(2)}`}
										icon={DollarSign}
										trend={stats.revenueTrend}
										trendLabel="vs last month"
									/>
									<StatsCard
										title="Published Agents"
										value={stats.publishedAgents}
										icon={Package}
										trend={0}
										trendLabel="active now"
									/>
								</div>

								{/* Charts and Tables Row */}
								<div className="mb-8 grid gap-6 lg:grid-cols-2">
									{/* Downloads Chart */}
									<Card>
										<CardHeader>
											<CardTitle>Downloads Trend (30 Days)</CardTitle>
											<CardDescription>Daily download activity</CardDescription>
										</CardHeader>
										<CardContent>
											{downloadTrend.isLoading ? (
												<div className="flex items-center justify-center py-8">
													<Loader2 className="h-6 w-6 animate-spin text-primary" />
												</div>
											) : (
												<DownloadsChart data={downloadTrend.data || []} />
											)}
										</CardContent>
									</Card>

									{/* Recent Activity */}
									<Card>
										<CardHeader>
											<CardTitle>Recent Activity</CardTitle>
											<CardDescription>
												Latest downloads and purchases
											</CardDescription>
										</CardHeader>
										<CardContent>
											{recentActivity.isLoading ? (
												<div className="flex items-center justify-center py-8">
													<Loader2 className="h-6 w-6 animate-spin text-primary" />
												</div>
											) : (
												<ActivityFeed activities={recentActivity.data || []} />
											)}
										</CardContent>
									</Card>
								</div>

								{/* Performance Table */}
								<Card>
									<CardHeader>
										<CardTitle>Agent Performance</CardTitle>
										<CardDescription>
											Overview of all your published agents
										</CardDescription>
									</CardHeader>
									<CardContent>
										{agentPerformance.isLoading ? (
											<div className="flex items-center justify-center py-8">
												<Loader2 className="h-6 w-6 animate-spin text-primary" />
											</div>
										) : (
											<PerformanceTable data={agentPerformance.data || []} />
										)}
									</CardContent>
								</Card>
							</>
						)}
					</>
				)}

				{/* Enterprise Dashboard (Basic for now) */}
				{!isEngineer && (
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						<Card>
							<CardHeader>
								<CardTitle>Welcome Back</CardTitle>
								<CardDescription>
									Hello, {session?.user.name || session?.user.email}
								</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground text-sm">
									Role:{" "}
									<span className="font-semibold">{session?.user.role}</span>
								</p>
							</CardContent>
						</Card>
						<Card
							className="cursor-pointer transition-shadow hover:shadow-lg"
							onClick={() => (window.location.href = "/agents")}
						>
							<CardHeader>
								<CardTitle>Browse Agents</CardTitle>
								<CardDescription>Discover AI solutions</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground text-sm">
									Find and purchase AI agents
								</p>
							</CardContent>
						</Card>
					</div>
				)}
			</div>
		</div>
	);
}
