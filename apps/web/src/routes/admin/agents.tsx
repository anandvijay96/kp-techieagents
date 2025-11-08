import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
	CheckCircle,
	XCircle,
	Eye,
	Calendar,
	User,
	Loader2,
	AlertCircle,
} from "lucide-react";

export const Route = createFileRoute("/admin/agents")({
	component: AgentModerationPage,
});

function AgentModerationPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();

	// Fetch pending agents
	const pendingAgentsQuery = useQuery({
		...trpc.admin.getPendingAgents.queryOptions(),
		refetchInterval: 30000,
	});

	// Approve agent mutation
	const approveAgentMutation = useMutation({
		mutationFn: async (agentId: string) => {
			return await trpc.admin.approveAgent.mutate({ agentId });
		},
		onSuccess: () => {
			toast.success("Agent approved successfully!");
			queryClient.invalidateQueries({ queryKey: ["admin", "getPendingAgents"] });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to approve agent");
		},
	});

	// Reject agent mutation
	const rejectAgentMutation = useMutation({
		mutationFn: async (agentId: string) => {
			return await trpc.admin.rejectAgent.mutate({ agentId });
		},
		onSuccess: () => {
			toast.success("Agent rejected");
			queryClient.invalidateQueries({ queryKey: ["admin", "getPendingAgents"] });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to reject agent");
		},
	});

	const pendingAgents = pendingAgentsQuery.data || [];
	const isLoading = pendingAgentsQuery.isLoading;

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Agent Moderation</h1>
				<p className="text-muted-foreground mt-2">
					Review and approve agent submissions
				</p>
			</div>

			{/* Stats */}
			<div className="grid gap-4 md:grid-cols-3">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Review</CardTitle>
						<AlertCircle className="w-4 h-4 text-yellow-500" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{pendingAgents.length}</div>
					</CardContent>
				</Card>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="flex items-center justify-center py-20">
					<Loader2 className="w-8 h-8 animate-spin text-primary" />
					<p className="ml-3 text-muted-foreground">Loading agents...</p>
				</div>
			)}

			{/* Empty State */}
			{!isLoading && pendingAgents.length === 0 && (
				<Card>
					<CardContent className="pt-6">
						<div className="text-center py-12">
							<CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
							<h3 className="text-lg font-semibold mb-2">All Caught Up!</h3>
							<p className="text-muted-foreground">
								There are no pending agents waiting for review.
							</p>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Agents List */}
			{!isLoading && pendingAgents.length > 0 && (
				<div className="space-y-4">
					{pendingAgents.map((agent: any) => (
						<Card key={agent.id}>
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="space-y-1">
										<CardTitle className="text-xl">{agent.name}</CardTitle>
										<div className="flex items-center gap-4 text-sm text-muted-foreground">
											<div className="flex items-center gap-1">
												<User className="w-4 h-4" />
												<span>Author ID: {agent.authorId?.slice(0, 8)}...</span>
											</div>
											<div className="flex items-center gap-1">
												<Calendar className="w-4 h-4" />
												<span>
													{new Date(agent.createdAt).toLocaleDateString()}
												</span>
											</div>
										</div>
									</div>
									<Badge variant="secondary">Pending</Badge>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								{/* Agent Description */}
								<div>
									<h4 className="font-medium mb-2">Description</h4>
									<p className="text-sm text-muted-foreground">
										{agent.description}
									</p>
								</div>

								{/* Tags */}
								{agent.tags && agent.tags.length > 0 && (
									<div>
										<h4 className="font-medium mb-2">Tags</h4>
										<div className="flex flex-wrap gap-2">
											{JSON.parse(agent.tags).map((tag: string, index: number) => (
												<Badge key={index} variant="outline">
													{tag}
												</Badge>
											))}
										</div>
									</div>
								)}

								{/* Key Features */}
								{agent.keyFeatures && (
									<div>
										<h4 className="font-medium mb-2">Key Features</h4>
										<ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
											{JSON.parse(agent.keyFeatures).slice(0, 3).map((feature: string, index: number) => (
												<li key={index}>{feature}</li>
											))}
										</ul>
									</div>
								)}

								{/* Action Buttons */}
								<div className="flex items-center gap-3 pt-4 border-t">
									<Button
										size="sm"
										variant="default"
										onClick={() => approveAgentMutation.mutate(agent.id)}
										disabled={
											approveAgentMutation.isPending ||
											rejectAgentMutation.isPending
										}
									>
										<CheckCircle className="w-4 h-4 mr-2" />
										Approve
									</Button>
									<Button
										size="sm"
										variant="destructive"
										onClick={() => rejectAgentMutation.mutate(agent.id)}
										disabled={
											approveAgentMutation.isPending ||
											rejectAgentMutation.isPending
										}
									>
										<XCircle className="w-4 h-4 mr-2" />
										Reject
									</Button>
									<Button size="sm" variant="outline" asChild>
										<a
											href={`/agents/${agent.id}`}
											target="_blank"
											rel="noopener noreferrer"
										>
											<Eye className="w-4 h-4 mr-2" />
											View Details
										</a>
									</Button>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
