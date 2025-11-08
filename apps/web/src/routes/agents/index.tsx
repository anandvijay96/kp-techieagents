import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Star, BarChart3, MessageSquare, Code, Users, TrendingUp, Briefcase, AlertCircle, Rocket } from "lucide-react";
import { useState } from "react";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/agents/")({
	component: BrowseAgentsPage,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
});

function BrowseAgentsPage() {
	const { session } = Route.useRouteContext();
	const trpc = useTRPC();
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("all");

	const agents = useQuery({
		...trpc.agents.list.queryOptions({
			search: searchQuery,
			published: true,
			limit: 50,
		}),
		retry: 2,
		retryDelay: 1000,
	});

	// Fetch categories from database
	const categoriesQuery = useQuery({
		...trpc.categories.list.queryOptions({ onlyBrowse: true }),
		retry: 2,
		retryDelay: 1000,
	});

	// Map icon names to lucide components
	const iconMap: Record<string, React.ReactNode> = {
		Star: <Star className="w-4 h-4" />,
		BarChart3: <BarChart3 className="w-4 h-4" />,
		MessageSquare: <MessageSquare className="w-4 h-4" />,
		Code: <Code className="w-4 h-4" />,
		Users: <Users className="w-4 h-4" />,
		TrendingUp: <TrendingUp className="w-4 h-4" />,
		Briefcase: <Briefcase className="w-4 h-4" />,
	};

	const categories = categoriesQuery.data?.map((cat) => ({
		id: cat.slug,
		label: cat.name,
		icon: iconMap[cat.icon] || <Star className="w-4 h-4" />,
	})) || [];

	const filteredAgents = agents.data?.agents.filter((agent) => {
		if (selectedCategory === "all") return true;
		return agent.tags.includes(selectedCategory);
	});

	return (
		<div className="min-h-screen bg-background">
			<Navigation 
				variant="landing"
				user={session ? {
					name: session.user.name,
					email: session.user.email,
					role: (session.user as any).role as "ENGINEER" | "ENTERPRISE",
				} : undefined}
			/>

			<div className="container mx-auto px-4 pt-24 pb-12">
				{/* Header */}
				<div className="text-center max-w-3xl mx-auto mb-12">
					<motion.h1
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						className="text-4xl md:text-5xl font-bold mb-4"
					>
						Browse AI Agents
					</motion.h1>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
						className="text-xl text-muted-foreground"
					>
						Discover powerful AI solutions created by engineers worldwide
					</motion.p>
				</div>

				{/* Search Bar */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
					className="max-w-2xl mx-auto mb-12"
				>
					<div className="relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
						<Input
							type="text"
							placeholder="Search AI agents..."
							className="pl-10 h-12 text-lg"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
						/>
					</div>
				</motion.div>

				{/* Category Tabs */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.3 }}
				>
					<Tabs
						value={selectedCategory}
						onValueChange={setSelectedCategory}
						className="mb-12"
					>
						<TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 h-auto">
							{categories.map((category) => (
								<TabsTrigger
									key={category.id}
									value={category.id}
									className="flex items-center gap-2 py-3"
								>
									{category.icon}
									<span className="hidden sm:inline">{category.label}</span>
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>
				</motion.div>

				{/* Agents Grid */}
				{agents.isLoading && (
					<div className="text-center py-12">
						<p className="text-muted-foreground">Loading agents...</p>
					</div>
				)}

				{agents.isError && (
					<div className="text-center py-12">
						<div className="flex flex-col items-center gap-4">
							<AlertCircle className="w-12 h-12 text-destructive" />
							<p className="text-destructive font-medium">Unable to connect to server</p>
							<p className="text-sm text-muted-foreground">There was a problem loading agents. Please check your connection and try again.</p>
							<Button onClick={() => agents.refetch()} variant="outline">
								Try Again
							</Button>
						</div>
					</div>
				)}

				{!agents.isLoading && !agents.isError && agents.data && agents.data.agents.length === 0 && (
					<div className="text-center py-12">
						<div className="flex flex-col items-center gap-4">
							<Rocket className="w-16 h-16 text-muted-foreground/50" />
							<p className="text-lg font-medium">No agents available yet</p>
							<p className="text-sm text-muted-foreground">Be the first to publish an AI agent!</p>
						</div>
					</div>
				)}

				{!agents.isLoading && !agents.isError && agents.data && agents.data.agents.length > 0 && filteredAgents && filteredAgents.length === 0 && (
					<div className="text-center py-12">
						<div className="flex flex-col items-center gap-4">
							<Search className="w-16 h-16 text-muted-foreground/50" />
							<p className="text-lg font-medium">No agents match your search</p>
							<p className="text-sm text-muted-foreground">Try adjusting your filters or search query</p>
						</div>
					</div>
				)}

				<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
					{filteredAgents &&
						filteredAgents.map((agent, idx) => (
							<motion.div
								key={agent.id}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: idx * 0.05 }}
							>
								<Link to="/agents/$id" params={{ id: agent.id }}>
									<Card className="group hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer h-full">
									<CardHeader>
										<div className="flex items-start justify-between mb-4">
											<Avatar className="w-16 h-16 border-2 border-primary/20">
												<AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">
													{agent.name.substring(0, 2).toUpperCase()}
												</AvatarFallback>
											</Avatar>
											{agent.price === 0 ? (
												<Badge variant="secondary" className="bg-green-500/10 text-green-600">
													Free
												</Badge>
											) : (
												<Badge variant="default">
													${(agent.price / 100).toFixed(2)}
												</Badge>
											)}
										</div>
										<CardTitle className="text-xl">{agent.name}</CardTitle>
										<CardDescription>{agent.description}</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="flex flex-wrap gap-2 mb-4">
											{agent.tags.slice(0, 3).map((tag) => (
												<Badge key={tag} variant="outline" className="text-xs">
													{tag}
												</Badge>
											))}
											{agent.tags.length > 3 && (
												<Badge variant="outline" className="text-xs">
													+{agent.tags.length - 3}
												</Badge>
											)}
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm text-muted-foreground">
												by {(agent as any).author?.displayName || "Unknown"}
											</span>
											<Button size="sm" className="group-hover:bg-primary/90">
												View Details
											</Button>
										</div>
									</CardContent>
								</Card>
								</Link>
							</motion.div>
						))}
				</div>

				{/* Load More */}
				{agents.data?.hasMore && (
					<div className="text-center mt-12">
						<Button variant="outline" size="lg">
							Load More Agents
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
