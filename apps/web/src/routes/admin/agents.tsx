import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	AlertCircle,
	Calendar,
	CheckCircle,
	Eye,
	Loader2,
	User,
	XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTRPC } from "@/utils/trpc";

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
			queryClient.invalidateQueries({
				queryKey: ["admin", "getPendingAgents"],
			});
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
			queryClient.invalidateQueries({
				queryKey: ["admin", "getPendingAgents"],
			});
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
				<h1 className="font-bold text-3xl tracking-tight">Agent Moderation</h1>
				<p className="mt-2 text-muted-foreground">
					Review and approve agent submissions
				</p>
			</div>

			{/* Stats */}
			<div className="grid gap-4 md:grid-cols-3">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">
							Pending Review
						</CardTitle>
						<AlertCircle className="h-4 w-4 text-yellow-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{pendingAgents.length}</div>
					</CardContent>
				</Card>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="flex items-center justify-center py-20">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
					<p className="ml-3 text-muted-foreground">Loading agents...</p>
				</div>
			)}

			{/* Empty State */}
			{!isLoading && pendingAgents.length === 0 && (
				<Card>
					<CardContent className="pt-6">
						<div className="py-12 text-center">
							<CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
							<h3 className="mb-2 font-semibold text-lg">All Caught Up!</h3>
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
										<div className="flex items-center gap-4 text-muted-foreground text-sm">
											<div className="flex items-center gap-1">
												<User className="h-4 w-4" />
												<span>Author ID: {agent.authorId?.slice(0, 8)}...</span>
											</div>
											<div className="flex items-center gap-1">
												<Calendar className="h-4 w-4" />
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
									<h4 className="mb-2 font-medium">Description</h4>
									<p className="text-muted-foreground text-sm">
										{agent.description}
									</p>
								</div>

								{/* Tags */}
								{agent.tags && agent.tags.length > 0 && (
									<div>
										<h4 className="mb-2 font-medium">Tags</h4>
										<div className="flex flex-wrap gap-2">
											{JSON.parse(agent.tags).map(
												(tag: string, index: number) => (
													<Badge key={index} variant="outline">
														{tag}
													</Badge>
												),
											)}
										</div>
									</div>
								)}

								{/* Key Features */}
								{agent.keyFeatures && (
									<div>
										<h4 className="mb-2 font-medium">Key Features</h4>
										<ul className="list-inside list-disc space-y-1 text-muted-foreground text-sm">
											{JSON.parse(agent.keyFeatures)
												.slice(0, 3)
												.map((feature: string, index: number) => (
													<li key={index}>{feature}</li>
												))}
										</ul>
									</div>
								)}

								{/* Action Buttons */}
								<div className="flex items-center gap-3 border-t pt-4">
									<Button
										size="sm"
										variant="default"
										onClick={() => approveAgentMutation.mutate(agent.id)}
										disabled={
											approveAgentMutation.isPending ||
											rejectAgentMutation.isPending
										}
									>
										<CheckCircle className="mr-2 h-4 w-4" />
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
										<XCircle className="mr-2 h-4 w-4" />
										Reject
									</Button>
									<Button size="sm" variant="outline" asChild>
										<a
											href={`/agents/${agent.id}`}
											target="_blank"
											rel="noopener noreferrer"
										>
											<Eye className="mr-2 h-4 w-4" />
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
