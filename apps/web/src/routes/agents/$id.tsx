import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
	AlertCircle,
	ArrowLeft,
	CheckCircle2,
	Download,
	ExternalLink,
	Eye,
	Loader2,
	Star,
	TrendingUp,
} from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Navigation } from "@/components/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/agents/$id")({
	component: RouteComponent,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
});

function RouteComponent() {
	const { id } = Route.useParams();
	const { session } = Route.useRouteContext();
	const trpc = useTRPC();

	// Fetch agent details
	const agentQuery = useQuery({
		...trpc.agents.getById.queryOptions({ id }),
		retry: 2,
		retryDelay: 1000,
	});

	const agent = agentQuery.data;

	// Download tracking mutation
	const trackDownloadMutation = useMutation({
		mutationFn: async (agentId: string) => {
			const userAgent =
				typeof window !== "undefined" ? window.navigator.userAgent : undefined;
			return await trpc.agents.trackDownload.mutate({
				agentId,
				userAgent,
			});
		},
		onSuccess: () => {
			toast.success("Download tracked successfully!");
		},
		onError: (error: any) => {
			console.error("Failed to track download:", error);
		},
	});

	// View tracking mutation
	const trackViewMutation = useMutation({
		mutationFn: async (agentId: string) => {
			const referrer =
				typeof window !== "undefined" ? document.referrer : undefined;
			return await trpc.agents.trackView.mutate({
				agentId,
				referrer,
			});
		},
	});

	// Track page view on mount
	useEffect(() => {
		if (agent?.id) {
			trackViewMutation.mutate(agent.id);
		}
	}, [agent?.id]);

	// Download handler with tracking and auth check
	const handleDownload = () => {
		if (!agent) return;

		// Check if user is authenticated
		if (!session) {
			toast.error("Please sign up or log in to download this agent");
			// Redirect to login with return URL
			window.location.href = `/login?redirect=/agents/${agent.id}`;
			return;
		}

		trackDownloadMutation.mutate(agent.id);

		// Open download/purchase URL if available
		if (agent.purchaseUrl) {
			window.open(agent.purchaseUrl, "_blank");
		} else if (agent.githubUrl) {
			window.open(agent.githubUrl, "_blank");
		} else {
			toast.info("Download link not available for this agent");
		}
	};

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant={session ? "authenticated" : "landing"}
				user={
					session
						? {
								name: session.user.name,
								email: session.user.email,
								role: (session.user as any).role as "ENGINEER" | "ENTERPRISE",
							}
						: undefined
				}
			/>

			<div className="container mx-auto px-4 pt-24 pb-12">
				{/* Back Button */}
				<Link
					to="/agents"
					className="mb-6 inline-flex items-center text-muted-foreground text-sm hover:text-foreground"
				>
					<ArrowLeft className="mr-2 h-4 w-4" />
					Back to Browse
				</Link>

				{/* Loading State */}
				{agentQuery.isLoading && (
					<div className="flex items-center justify-center py-20">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
						<p className="ml-3 text-muted-foreground">
							Loading agent details...
						</p>
					</div>
				)}

				{/* Error State */}
				{agentQuery.isError && (
					<div className="py-20 text-center">
						<div className="flex flex-col items-center gap-4">
							<AlertCircle className="h-16 w-16 text-destructive" />
							<h2 className="font-bold text-2xl">Failed to Load Agent</h2>
							<p className="text-muted-foreground">
								There was a problem loading this agent.
							</p>
							<Button onClick={() => agentQuery.refetch()} variant="outline">
								Try Again
							</Button>
						</div>
					</div>
				)}

				{/* Agent Not Found */}
				{!agentQuery.isLoading && !agentQuery.isError && !agent && (
					<div className="py-20 text-center">
						<div className="flex flex-col items-center gap-4">
							<AlertCircle className="h-16 w-16 text-muted-foreground" />
							<h2 className="font-bold text-2xl">Agent Not Found</h2>
							<p className="text-muted-foreground">
								The agent you're looking for doesn't exist.
							</p>
							<Link to="/agents">
								<Button variant="outline">Browse All Agents</Button>
							</Link>
						</div>
					</div>
				)}

				{/* Agent Details */}
				{agent && (
					<div className="mx-auto max-w-6xl">
						{/* Hero Section */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							className="mb-12"
						>
							<Card className="overflow-hidden">
								<div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8">
									<div className="flex flex-col items-start gap-6 md:flex-row">
										{/* Agent Avatar */}
										<Avatar className="h-24 w-24 border-4 border-background shadow-lg">
											<AvatarFallback className="bg-primary/20 font-bold text-2xl text-primary">
												{agent.name.substring(0, 2).toUpperCase()}
											</AvatarFallback>
										</Avatar>

										{/* Agent Info */}
										<div className="flex-1">
											<div className="mb-4 flex items-start justify-between">
												<div>
													<h1 className="mb-2 font-bold text-3xl md:text-4xl">
														{agent.name}
													</h1>
													<p className="text-lg text-muted-foreground">
														{agent.description}
													</p>
												</div>
												{agent.published && (
													<Badge variant="default" className="bg-green-500">
														<CheckCircle2 className="mr-1 h-3 w-3" />
														Published
													</Badge>
												)}
											</div>

											{/* Stats */}
											<div className="flex flex-wrap gap-6 text-sm">
												<div className="flex items-center gap-2">
													<Download className="h-4 w-4 text-muted-foreground" />
													<span className="font-medium">0 downloads</span>
												</div>
												<div className="flex items-center gap-2">
													<Eye className="h-4 w-4 text-muted-foreground" />
													<span className="font-medium">0 views</span>
												</div>
												<div className="flex items-center gap-2">
													<Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
													<span className="font-medium">0 reviews</span>
												</div>
											</div>
										</div>

										{/* Price & CTA */}
										<div className="flex flex-col gap-3">
											{agent.price === 0 ? (
												<Badge
													variant="secondary"
													className="bg-green-500/10 px-4 py-2 text-green-600 text-lg"
												>
													FREE
												</Badge>
											) : (
												<div className="text-right">
													<p className="font-bold text-3xl">
														${(agent.price / 100).toFixed(2)}
													</p>
													<p className="text-muted-foreground text-sm">
														one-time
													</p>
												</div>
											)}
											<Button
												size="lg"
												onClick={handleDownload}
												className="min-w-[150px]"
											>
												<Download className="mr-2 h-4 w-4" />
												{session ? "Download" : "Sign Up to Download"}
											</Button>
										</div>
									</div>
								</div>
							</Card>
						</motion.div>

						{/* Tags */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
							className="mb-8"
						>
							<div className="flex flex-wrap gap-2">
								{agent.tags.map((tag) => (
									<Badge key={tag} variant="outline">
										{tag}
									</Badge>
								))}
							</div>
						</motion.div>

						{/* Main Content Grid */}
						<div className="grid gap-8 lg:grid-cols-3">
							{/* Left Column - Details */}
							<div className="space-y-8 lg:col-span-2">
								{/* About */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.2 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h2 className="mb-4 font-bold text-2xl">
												About this Agent
											</h2>
											<p className="text-muted-foreground leading-relaxed">
												{agent.description}
											</p>
											{agent.longDescription && (
												<p className="mt-4 text-muted-foreground leading-relaxed">
													{agent.longDescription}
												</p>
											)}
										</CardContent>
									</Card>
								</motion.div>

								{/* Key Features */}
								{agent.keyFeatures &&
									JSON.parse(agent.keyFeatures).length > 0 && (
										<motion.div
											initial={{ opacity: 0, y: 20 }}
											animate={{ opacity: 1, y: 0 }}
											transition={{ delay: 0.3 }}
										>
											<Card>
												<CardContent className="pt-6">
													<h2 className="mb-4 font-bold text-2xl">
														Key Features
													</h2>
													<ul className="space-y-3">
														{JSON.parse(agent.keyFeatures).map(
															(feature: string, idx: number) => (
																<li
																	key={idx}
																	className="flex items-start gap-3"
																>
																	<CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
																	<span className="text-muted-foreground">
																		{feature}
																	</span>
																</li>
															),
														)}
													</ul>
												</CardContent>
											</Card>
										</motion.div>
									)}

								{/* Use Cases */}
								{agent.useCases && JSON.parse(agent.useCases).length > 0 && (
									<motion.div
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ delay: 0.35 }}
									>
										<Card>
											<CardContent className="pt-6">
												<h2 className="mb-4 font-bold text-2xl">Use Cases</h2>
												<ul className="space-y-3">
													{JSON.parse(agent.useCases).map(
														(useCase: string, idx: number) => (
															<li key={idx} className="flex items-start gap-3">
																<TrendingUp className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
																<span className="text-muted-foreground">
																	{useCase}
																</span>
															</li>
														),
													)}
												</ul>
											</CardContent>
										</Card>
									</motion.div>
								)}

								{/* Screenshots (Placeholder) */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.4 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h2 className="mb-4 font-bold text-2xl">Screenshots</h2>
											<div className="grid gap-4 md:grid-cols-2">
												{[1, 2, 3, 4].map((idx) => (
													<div
														key={idx}
														className="flex aspect-video items-center justify-center rounded-lg border bg-muted"
													>
														<p className="text-muted-foreground text-sm">
															Screenshot {idx}
														</p>
													</div>
												))}
											</div>
											<p className="mt-4 text-muted-foreground text-sm">
												Screenshots will be available once media upload is
												implemented
											</p>
										</CardContent>
									</Card>
								</motion.div>
							</div>

							{/* Right Column - Sidebar */}
							<div className="space-y-6">
								{/* Creator Info */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.2 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h3 className="mb-3 font-semibold">Creator</h3>
											<div className="flex items-center gap-3">
												<Avatar>
													<AvatarFallback className="bg-primary/10 text-primary">
														{agent.creatorId.substring(0, 2).toUpperCase()}
													</AvatarFallback>
												</Avatar>
												<div>
													<p className="font-medium">Engineer</p>
													<p className="text-muted-foreground text-sm">
														ID: {agent.creatorId.substring(0, 8)}...
													</p>
												</div>
											</div>
										</CardContent>
									</Card>
								</motion.div>

								{/* Stats Card */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.3 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h3 className="mb-4 font-semibold">Statistics</h3>
											<div className="space-y-3">
												<div className="flex justify-between">
													<span className="text-muted-foreground text-sm">
														Downloads
													</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-muted-foreground text-sm">
														Views
													</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-muted-foreground text-sm">
														Reviews
													</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-muted-foreground text-sm">
														Rating
													</span>
													<span className="font-medium">-</span>
												</div>
											</div>
										</CardContent>
									</Card>
								</motion.div>

								{/* Related Agents (Placeholder) */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.4 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h3 className="mb-4 font-semibold">Related Agents</h3>
											<p className="text-muted-foreground text-sm">
												Related agents will be shown here based on tags and
												category
											</p>
										</CardContent>
									</Card>
								</motion.div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
