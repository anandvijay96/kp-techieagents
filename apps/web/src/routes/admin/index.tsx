import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	Activity,
	Download,
	Eye,
	FileCheck,
	TrendingDown,
	TrendingUp,
	Users,
} from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useTRPC } from "@/utils/trpc";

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
				<h1 className="font-bold text-3xl tracking-tight">Admin Dashboard</h1>
				<p className="mt-2 text-muted-foreground">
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
								<CardTitle className="font-medium text-sm">
									{stat.title}
								</CardTitle>
								<Icon className={`h-4 w-4 ${stat.color}`} />
							</CardHeader>
							<CardContent>
								<div className="font-bold text-2xl">
									{stat.value.toLocaleString()}
								</div>
								<div className="mt-1 flex items-center gap-1 text-muted-foreground text-xs">
									<TrendIcon
										className={`h-3 w-3 ${
											isPositive ? "text-green-500" : "text-red-500"
										}`}
									/>
									<span
										className={isPositive ? "text-green-500" : "text-red-500"}
									>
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
								<div className="h-3 w-3 rounded-full bg-green-500" />
								<span className="font-medium text-sm">Published</span>
							</div>
							<span className="font-bold text-2xl">{publishedAgents}</span>
						</div>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<div className="h-3 w-3 rounded-full bg-yellow-500" />
								<span className="font-medium text-sm">Pending Review</span>
							</div>
							<span className="font-bold text-2xl">{pendingAgents}</span>
						</div>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<div className="h-3 w-3 rounded-full bg-gray-500" />
								<span className="font-medium text-sm">Total</span>
							</div>
							<span className="font-bold text-2xl">
								{publishedAgents + pendingAgents}
							</span>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Recent Activity</CardTitle>
						<CardDescription>Latest platform activities</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="flex h-40 items-center justify-center text-muted-foreground">
							<div className="text-center">
								<Activity className="mx-auto mb-2 h-12 w-12 opacity-50" />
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
							<FileCheck className="h-5 w-5 text-yellow-500" />
							Action Required
						</CardTitle>
						<CardDescription>
							There are {pendingAgents} agent{pendingAgents !== 1 ? "s" : ""}{" "}
							waiting for moderation
						</CardDescription>
					</CardHeader>
				</Card>
			)}
		</div>
	);
}
