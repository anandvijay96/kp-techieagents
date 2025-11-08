import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Eye, EyeOff, BarChart3, FileText, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/agents/")({
	component: AgentsListPage,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
	loader: async ({ context }) => {
		if (!context.session) {
			throw redirect({ to: "/login" });
		}
		if (context.session.user.role !== "ENGINEER") {
			throw redirect({ to: "/dashboard" });
		}
	},
});

function AgentsListPage() {
	const { session } = Route.useRouteContext();
	const trpc = useTRPC();

	// Only run queries on client side
	const myAgents = typeof window !== 'undefined' ? useQuery(trpc.agents.myAgents.queryOptions()) : { data: [], isLoading: true };
	const stats = typeof window !== 'undefined' ? useQuery(trpc.agents.getStats.queryOptions()) : { data: null, isLoading: true };

	const deleteAgent = useMutation({
		mutationFn: async (id: string) => {
			return await trpc.agents.delete.mutate({ id });
		},
		onSuccess: () => {
			toast.success("Agent deleted successfully");
			myAgents.refetch();
			stats.refetch();
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	const togglePublish = useMutation({
		mutationFn: async (id: string) => {
			return await trpc.agents.togglePublish.mutate({ id });
		},
		onSuccess: (data: any) => {
			toast.success(
				data.agent.published ? "Agent published successfully" : "Agent unpublished",
			);
			myAgents.refetch();
			stats.refetch();
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	const handleDelete = (id: string, name: string) => {
		if (confirm(`Are you sure you want to delete "${name}"?`)) {
			deleteAgent.mutate(id);
		}
	};

	const handleTogglePublish = (id: string) => {
		togglePublish.mutate(id);
	};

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
						<h1 className="text-4xl font-bold mb-2">My Agents</h1>
						<p className="text-muted-foreground">
							Manage your AI agents and track performance
						</p>
					</div>
					<Button asChild size="lg" className="gap-2">
						<Link to="/dashboard/agents/new">
							<Plus className="w-4 h-4" />
							Create Agent
						</Link>
					</Button>
				</div>

				{/* Stats Cards */}
				{stats.data && (
					<div className="grid gap-6 md:grid-cols-3 mb-8">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
						>
							<Card>
								<CardHeader className="flex flex-row items-center justify-between pb-2">
									<CardTitle className="text-sm font-medium">Total Agents</CardTitle>
									<BarChart3 className="w-4 h-4 text-muted-foreground" />
								</CardHeader>
								<CardContent>
									<div className="text-3xl font-bold">{stats.data.total}</div>
								</CardContent>
							</Card>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.2 }}
						>
							<Card>
								<CardHeader className="flex flex-row items-center justify-between pb-2">
									<CardTitle className="text-sm font-medium">Published</CardTitle>
									<CheckCircle2 className="w-4 h-4 text-green-500" />
								</CardHeader>
								<CardContent>
									<div className="text-3xl font-bold">{stats.data.published}</div>
								</CardContent>
							</Card>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.3 }}
						>
							<Card>
								<CardHeader className="flex flex-row items-center justify-between pb-2">
									<CardTitle className="text-sm font-medium">Drafts</CardTitle>
									<FileText className="w-4 h-4 text-muted-foreground" />
								</CardHeader>
								<CardContent>
									<div className="text-3xl font-bold">{stats.data.drafts}</div>
								</CardContent>
							</Card>
						</motion.div>
					</div>
				)}

				{/* Agents List */}
				<div className="space-y-4">
					{myAgents.isLoading && (
						<div className="text-center py-12">
							<p className="text-muted-foreground">Loading agents...</p>
						</div>
					)}

					{myAgents.data && myAgents.data.length === 0 && (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<p className="text-muted-foreground mb-4">
									You haven't created any agents yet
								</p>
								<Button asChild>
									<Link to="/dashboard/agents/new">Create Your First Agent</Link>
								</Button>
							</CardContent>
						</Card>
					)}

					{myAgents.data &&
						myAgents.data.map((agent, idx) => (
							<motion.div
								key={agent.id}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: idx * 0.05 }}
							>
								<Card className="hover:shadow-lg transition-shadow">
									<CardHeader>
										<div className="flex items-start justify-between">
											<div className="flex-1">
												<div className="flex items-center gap-2 mb-2">
													<CardTitle className="text-xl">{agent.name}</CardTitle>
													<Badge variant={agent.published ? "default" : "secondary"}>
														{agent.published ? "Published" : "Draft"}
													</Badge>
													{agent.price > 0 && (
														<Badge variant="outline">
															${(agent.price / 100).toFixed(2)}
														</Badge>
													)}
												</div>
												<CardDescription className="mb-2">
													{agent.description}
												</CardDescription>
												<div className="flex flex-wrap gap-2">
													{agent.tags.map((tag) => (
														<Badge key={tag} variant="outline" className="text-xs">
															{tag}
														</Badge>
													))}
												</div>
											</div>
										</div>
									</CardHeader>
									<CardContent>
										<div className="flex items-center gap-2">
											<Button asChild variant="outline" size="sm">
												<Link
													to="/dashboard/agents/edit/$id"
													params={{ id: agent.id }}
												>
													<Edit className="w-4 h-4 mr-2" />
													Edit
												</Link>
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleTogglePublish(agent.id)}
												disabled={togglePublish.isPending}
											>
												{agent.published ? (
													<>
														<EyeOff className="w-4 h-4 mr-2" />
														Unpublish
													</>
												) : (
													<>
														<Eye className="w-4 h-4 mr-2" />
														Publish
													</>
												)}
											</Button>
											<Button
												variant="outline"
												size="sm"
												className="text-destructive hover:bg-destructive/10"
												onClick={() => handleDelete(agent.id, agent.name)}
												disabled={deleteAgent.isPending}
											>
												<Trash2 className="w-4 h-4 mr-2" />
												Delete
											</Button>
										</div>
									</CardContent>
								</Card>
							</motion.div>
						))}
				</div>
			</div>
		</div>
	);
}
