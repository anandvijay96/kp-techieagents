import { getUser } from "@/functions/get-user";
import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { DownloadsChart } from "@/components/dashboard/downloads-chart";
import { PerformanceTable } from "@/components/dashboard/performance-table";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Download, Eye, DollarSign, Package, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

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
	const isChildRoute = typeof window !== 'undefined' && window.location.pathname !== "/dashboard";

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
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-4xl font-bold mb-2">Dashboard</h1>
						<p className="text-muted-foreground">
							Welcome back, {session?.user.name || session?.user.email}
						</p>
					</div>
					{isEngineer && (
						<Button onClick={() => window.location.href = "/dashboard/agents"}>
							<Package className="w-4 h-4 mr-2" />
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
								<Loader2 className="w-8 h-8 animate-spin text-primary" />
								<p className="ml-3 text-muted-foreground">Loading analytics...</p>
							</div>
						)}

						{/* Stats Grid */}
						{!isLoading && stats && (
							<>
								<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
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
								<div className="grid gap-6 lg:grid-cols-2 mb-8">
									{/* Downloads Chart */}
									<Card>
										<CardHeader>
											<CardTitle>Downloads Trend (30 Days)</CardTitle>
											<CardDescription>Daily download activity</CardDescription>
										</CardHeader>
										<CardContent>
											{downloadTrend.isLoading ? (
												<div className="flex items-center justify-center py-8">
													<Loader2 className="w-6 h-6 animate-spin text-primary" />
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
											<CardDescription>Latest downloads and purchases</CardDescription>
										</CardHeader>
										<CardContent>
											{recentActivity.isLoading ? (
												<div className="flex items-center justify-center py-8">
													<Loader2 className="w-6 h-6 animate-spin text-primary" />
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
										<CardDescription>Overview of all your published agents</CardDescription>
									</CardHeader>
									<CardContent>
										{agentPerformance.isLoading ? (
											<div className="flex items-center justify-center py-8">
												<Loader2 className="w-6 h-6 animate-spin text-primary" />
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
								<CardDescription>Hello, {session?.user.name || session?.user.email}</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-muted-foreground">
									Role: <span className="font-semibold">{session?.user.role}</span>
								</p>
							</CardContent>
						</Card>
						<Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => window.location.href = "/agents"}>
							<CardHeader>
								<CardTitle>Browse Agents</CardTitle>
								<CardDescription>Discover AI solutions</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-muted-foreground">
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
