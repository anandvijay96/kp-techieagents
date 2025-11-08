import { getUser } from "@/functions/get-user";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTRPC } from "@/utils/trpc";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { 
	Download, 
	Eye, 
	Star, 
	TrendingUp, 
	CheckCircle2, 
	ArrowLeft,
	ExternalLink,
	Loader2,
	AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";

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
			const userAgent = typeof window !== 'undefined' ? window.navigator.userAgent : undefined;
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
			const referrer = typeof window !== 'undefined' ? document.referrer : undefined;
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
			window.open(agent.purchaseUrl, '_blank');
		} else if (agent.githubUrl) {
			window.open(agent.githubUrl, '_blank');
		} else {
			toast.info("Download link not available for this agent");
		}
	};

	return (
		<div className="min-h-screen bg-background">
			<Navigation 
				variant={session ? "authenticated" : "landing"}
				user={session ? {
					name: session.user.name,
					email: session.user.email,
					role: (session.user as any).role as "ENGINEER" | "ENTERPRISE",
				} : undefined}
			/>

			<div className="container mx-auto px-4 pt-24 pb-12">
				{/* Back Button */}
				<Link to="/agents" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
					<ArrowLeft className="w-4 h-4 mr-2" />
					Back to Browse
				</Link>

				{/* Loading State */}
				{agentQuery.isLoading && (
					<div className="flex items-center justify-center py-20">
						<Loader2 className="w-8 h-8 animate-spin text-primary" />
						<p className="ml-3 text-muted-foreground">Loading agent details...</p>
					</div>
				)}

				{/* Error State */}
				{agentQuery.isError && (
					<div className="text-center py-20">
						<div className="flex flex-col items-center gap-4">
							<AlertCircle className="w-16 h-16 text-destructive" />
							<h2 className="text-2xl font-bold">Failed to Load Agent</h2>
							<p className="text-muted-foreground">There was a problem loading this agent.</p>
							<Button onClick={() => agentQuery.refetch()} variant="outline">
								Try Again
							</Button>
						</div>
					</div>
				)}

				{/* Agent Not Found */}
				{!agentQuery.isLoading && !agentQuery.isError && !agent && (
					<div className="text-center py-20">
						<div className="flex flex-col items-center gap-4">
							<AlertCircle className="w-16 h-16 text-muted-foreground" />
							<h2 className="text-2xl font-bold">Agent Not Found</h2>
							<p className="text-muted-foreground">The agent you're looking for doesn't exist.</p>
							<Link to="/agents">
								<Button variant="outline">Browse All Agents</Button>
							</Link>
						</div>
					</div>
				)}

				{/* Agent Details */}
				{agent && (
					<div className="max-w-6xl mx-auto">
						{/* Hero Section */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							className="mb-12"
						>
							<Card className="overflow-hidden">
								<div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8">
									<div className="flex flex-col md:flex-row gap-6 items-start">
										{/* Agent Avatar */}
										<Avatar className="w-24 h-24 border-4 border-background shadow-lg">
											<AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
												{agent.name.substring(0, 2).toUpperCase()}
											</AvatarFallback>
										</Avatar>

										{/* Agent Info */}
										<div className="flex-1">
											<div className="flex items-start justify-between mb-4">
												<div>
													<h1 className="text-3xl md:text-4xl font-bold mb-2">{agent.name}</h1>
													<p className="text-lg text-muted-foreground">{agent.description}</p>
												</div>
												{agent.published && (
													<Badge variant="default" className="bg-green-500">
														<CheckCircle2 className="w-3 h-3 mr-1" />
														Published
													</Badge>
												)}
											</div>

											{/* Stats */}
											<div className="flex flex-wrap gap-6 text-sm">
												<div className="flex items-center gap-2">
													<Download className="w-4 h-4 text-muted-foreground" />
													<span className="font-medium">0 downloads</span>
												</div>
												<div className="flex items-center gap-2">
													<Eye className="w-4 h-4 text-muted-foreground" />
													<span className="font-medium">0 views</span>
												</div>
												<div className="flex items-center gap-2">
													<Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
													<span className="font-medium">0 reviews</span>
												</div>
											</div>
										</div>

										{/* Price & CTA */}
										<div className="flex flex-col gap-3">
											{agent.price === 0 ? (
												<Badge variant="secondary" className="bg-green-500/10 text-green-600 text-lg px-4 py-2">
													FREE
												</Badge>
											) : (
												<div className="text-right">
													<p className="text-3xl font-bold">${(agent.price / 100).toFixed(2)}</p>
													<p className="text-sm text-muted-foreground">one-time</p>
												</div>
											)}
											<Button size="lg" onClick={handleDownload} className="min-w-[150px]">
												<Download className="w-4 h-4 mr-2" />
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
						<div className="grid lg:grid-cols-3 gap-8">
							{/* Left Column - Details */}
							<div className="lg:col-span-2 space-y-8">
								{/* About */}
								<motion.div
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.2 }}
								>
									<Card>
										<CardContent className="pt-6">
											<h2 className="text-2xl font-bold mb-4">About this Agent</h2>
											<p className="text-muted-foreground leading-relaxed">
												{agent.description}
											</p>
											{agent.longDescription && (
												<p className="text-muted-foreground leading-relaxed mt-4">
													{agent.longDescription}
												</p>
											)}
										</CardContent>
									</Card>
								</motion.div>

								{/* Key Features */}
								{agent.keyFeatures && JSON.parse(agent.keyFeatures).length > 0 && (
									<motion.div
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ delay: 0.3 }}
									>
										<Card>
											<CardContent className="pt-6">
												<h2 className="text-2xl font-bold mb-4">Key Features</h2>
												<ul className="space-y-3">
													{JSON.parse(agent.keyFeatures).map((feature: string, idx: number) => (
														<li key={idx} className="flex items-start gap-3">
															<CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
															<span className="text-muted-foreground">{feature}</span>
														</li>
													))}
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
												<h2 className="text-2xl font-bold mb-4">Use Cases</h2>
												<ul className="space-y-3">
													{JSON.parse(agent.useCases).map((useCase: string, idx: number) => (
														<li key={idx} className="flex items-start gap-3">
															<TrendingUp className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
															<span className="text-muted-foreground">{useCase}</span>
														</li>
													))}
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
											<h2 className="text-2xl font-bold mb-4">Screenshots</h2>
											<div className="grid md:grid-cols-2 gap-4">
												{[1, 2, 3, 4].map((idx) => (
													<div 
														key={idx}
														className="aspect-video bg-muted rounded-lg flex items-center justify-center border"
													>
														<p className="text-sm text-muted-foreground">Screenshot {idx}</p>
													</div>
												))}
											</div>
											<p className="text-sm text-muted-foreground mt-4">
												Screenshots will be available once media upload is implemented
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
											<h3 className="font-semibold mb-3">Creator</h3>
											<div className="flex items-center gap-3">
												<Avatar>
													<AvatarFallback className="bg-primary/10 text-primary">
														{agent.creatorId.substring(0, 2).toUpperCase()}
													</AvatarFallback>
												</Avatar>
												<div>
													<p className="font-medium">Engineer</p>
													<p className="text-sm text-muted-foreground">ID: {agent.creatorId.substring(0, 8)}...</p>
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
											<h3 className="font-semibold mb-4">Statistics</h3>
											<div className="space-y-3">
												<div className="flex justify-between">
													<span className="text-sm text-muted-foreground">Downloads</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-sm text-muted-foreground">Views</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-sm text-muted-foreground">Reviews</span>
													<span className="font-medium">0</span>
												</div>
												<div className="flex justify-between">
													<span className="text-sm text-muted-foreground">Rating</span>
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
											<h3 className="font-semibold mb-4">Related Agents</h3>
											<p className="text-sm text-muted-foreground">
												Related agents will be shown here based on tags and category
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
