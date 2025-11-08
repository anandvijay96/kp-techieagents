import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Users,
	FileCheck,
	Eye,
	Download,
	TrendingUp,
	TrendingDown,
	Activity,
} from "lucide-react";

export const Route = createFileRoute("/admin/")({
	component: AdminOverview,
});

function AdminOverview() {
	const trpc = useTRPC();

	// Fetch platform-wide statistics
	const statsQuery = useQuery({
		...trpc.admin.getPlatformStats.queryOptions(),
		refetchInterval: 30000, // Refetch every 30 seconds
	});

	const stats = statsQuery.data;

	const statCards = [
		{
			title: "Total Users",
			value: stats?.totalUsers || 0,
			change: stats?.userGrowth || 0,
			icon: Users,
			color: "text-blue-500",
		},
		{
			title: "Total Agents",
			value: stats?.totalAgents || 0,
			change: stats?.agentGrowth || 0,
			icon: FileCheck,
			color: "text-green-500",
		},
		{
			title: "Total Views",
			value: stats?.totalViews || 0,
			change: stats?.viewGrowth || 0,
			icon: Eye,
			color: "text-purple-500",
		},
		{
			title: "Total Downloads",
			value: stats?.totalDownloads || 0,
			change: stats?.downloadGrowth || 0,
			icon: Download,
			color: "text-orange-500",
		},
	];

	const pendingAgents = stats?.pendingAgents || 0;
	const publishedAgents = stats?.publishedAgents || 0;

	return (
		<div className="space-y-8">
			{/* Page Header */}
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
				<p className="text-muted-foreground mt-2">
					Platform overview and key metrics
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{statCards.map((stat) => {
					const Icon = stat.icon;
					const isPositive = stat.change >= 0;
					const TrendIcon = isPositive ? TrendingUp : TrendingDown;

					return (
						<Card key={stat.title}>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">
									{stat.title}
								</CardTitle>
								<Icon className={`w-4 h-4 ${stat.color}`} />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{stat.value.toLocaleString()}
								</div>
								<div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
									<TrendIcon
										className={`w-3 h-3 ${
											isPositive ? "text-green-500" : "text-red-500"
										}`}
									/>
									<span className={isPositive ? "text-green-500" : "text-red-500"}>
										{Math.abs(stat.change)}%
									</span>
									<span>from last month</span>
								</div>
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Agent Status Overview */}
			<div className="grid gap-4 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Agent Status</CardTitle>
						<CardDescription>
							Distribution of agent submission status
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<div className="w-3 h-3 rounded-full bg-green-500" />
								<span className="text-sm font-medium">Published</span>
							</div>
							<span className="text-2xl font-bold">{publishedAgents}</span>
						</div>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<div className="w-3 h-3 rounded-full bg-yellow-500" />
								<span className="text-sm font-medium">Pending Review</span>
							</div>
							<span className="text-2xl font-bold">{pendingAgents}</span>
						</div>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<div className="w-3 h-3 rounded-full bg-gray-500" />
								<span className="text-sm font-medium">Total</span>
							</div>
							<span className="text-2xl font-bold">
								{publishedAgents + pendingAgents}
							</span>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Recent Activity</CardTitle>
						<CardDescription>
							Latest platform activities
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="flex items-center justify-center h-40 text-muted-foreground">
							<div className="text-center">
								<Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
								<p className="text-sm">Activity feed coming soon</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Quick Actions */}
			{pendingAgents > 0 && (
				<Card className="border-yellow-500/50 bg-yellow-500/5">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<FileCheck className="w-5 h-5 text-yellow-500" />
							Action Required
						</CardTitle>
						<CardDescription>
							There are {pendingAgents} agent{pendingAgents !== 1 ? "s" : ""} waiting
							for moderation
						</CardDescription>
					</CardHeader>
				</Card>
			)}
		</div>
	);
}
