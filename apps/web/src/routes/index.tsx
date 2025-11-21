import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
	ArrowRight,
	BarChart3,
	Briefcase,
	ChevronRight,
	Circle,
	Code,
	MessageSquare,
	Rocket,
	Search,
	Shield,
	Star,
	TrendingUp,
	Users,
	Zap,
} from "lucide-react";
import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/")({
	component: LandingPage,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
});

// Elegant Shape Component for Hero Animation
function ElegantShape({
	className,
	delay = 0,
	width = 400,
	height = 100,
	rotate = 0,
	gradient = "from-white/[0.08]",
}: {
	className?: string;
	delay?: number;
	width?: number;
	height?: number;
	rotate?: number;
	gradient?: string;
}) {
	return (
		<motion.div
			initial={{ opacity: 0, y: -150, rotate: rotate - 15 }}
			animate={{ opacity: 1, y: 0, rotate: rotate }}
			transition={{
				duration: 2.4,
				delay,
				ease: [0.23, 0.86, 0.39, 0.96],
				opacity: { duration: 1.2 },
			}}
			className={className}
		>
			<motion.div
				animate={{ y: [0, 15, 0] }}
				transition={{
					duration: 12,
					repeat: Number.POSITIVE_INFINITY,
					ease: "easeInOut",
				}}
				style={{ width, height }}
				className="relative"
			>
				<div
					className="absolute inset-0 rounded-full border-2 border-white/[0.15] bg-gradient-to-r to-transparent shadow-[0_8px_32px_0_rgba(255,255,255,0.1)] backdrop-blur-[2px]"
					style={{
						backgroundImage:
							"linear-gradient(to right, var(--tw-gradient-stops))",
					}}
				/>
			</motion.div>
		</motion.div>
	);
}

function LandingPage() {
	const { session } = Route.useRouteContext();
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("all");
	const trpc = useTRPC();

	// Fetch dynamic categories
	const categoriesQuery = useQuery({
		...trpc.categories.list.queryOptions({ onlyLanding: true }),
		staleTime: 5 * 60 * 1000, // Cache for 5 minutes
	});

	// Map icon names to lucide components
	const iconMap: Record<string, React.ReactNode> = {
		Star: <Star className="h-4 w-4" />,
		Rocket: <Rocket className="h-4 w-4" />,
		BarChart3: <BarChart3 className="h-4 w-4" />,
		MessageSquare: <MessageSquare className="h-4 w-4" />,
		Code: <Code className="h-4 w-4" />,
		Users: <Users className="h-4 w-4" />,
		TrendingUp: <TrendingUp className="h-4 w-4" />,
		Briefcase: <Briefcase className="h-4 w-4" />,
	};

	const categories =
		categoriesQuery.data?.map((cat) => ({
			id: cat.slug,
			label: cat.name,
			icon: iconMap[cat.icon] || <Rocket className="h-4 w-4" />,
		})) || [];

	// Hardcoded sample agents for now (will be replaced with real agents in Phase 6)
	const agents = [
		{
			id: "da",
			name: "DataAnalyzer Pro",
			description: "Advanced data analysis and visualization agent",
			category: "analytics",
			rating: 4.9,
			reviews: 1048,
			price: "$49/mo",
			image: "DA",
			badge: "Popular",
		},
		{
			id: "cc",
			name: "ContentCreator AI",
			description: "Generate high-quality content for any platform",
			category: "content",
			rating: 4.8,
			reviews: 892,
			price: "$39/mo",
			image: "CC",
		},
		{
			id: "ca",
			name: "CodeAssistant",
			description: "AI-powered coding companion for developers",
			category: "development",
			rating: 4.9,
			reviews: 1523,
			price: "$59/mo",
			image: "CA",
			badge: "Trending",
		},
		{
			id: "cs",
			name: "CustomerSupport Bot",
			description: "24/7 intelligent customer service automation",
			category: "support",
			rating: 4.7,
			reviews: 734,
			price: "$79/mo",
			image: "CS",
		},
		{
			id: "mg",
			name: "MarketingGenius",
			description: "Optimize campaigns with AI-driven insights",
			category: "marketing",
			rating: 4.8,
			reviews: 621,
			price: "$69/mo",
			image: "MG",
		},
		{
			id: "so",
			name: "SalesOptimizer",
			description: "Boost conversions with intelligent sales automation",
			category: "sales",
			rating: 4.9,
			reviews: 445,
			price: "$89/mo",
			image: "SO",
			badge: "New",
		},
	];

	const filteredAgents = agents
		.filter(
			(agent) =>
				(selectedCategory === "all" || agent.category === selectedCategory) &&
				(searchQuery === "" ||
					agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
					agent.description.toLowerCase().includes(searchQuery.toLowerCase())),
		)
		.slice(0, 6); // Limit to 6 agents on landing page (3 cols × 2 rows)

	const features = [
		{
			icon: Zap,
			title: "Lightning Fast",
			description:
				"Deploy AI agents in minutes, not months. Our platform handles the complexity.",
		},
		{
			icon: Shield,
			title: "Enterprise Security",
			description:
				"Bank-grade security with SOC 2 compliance and end-to-end encryption.",
		},
		{
			icon: Rocket,
			title: "Scale Effortlessly",
			description:
				"From prototype to production. Auto-scaling infrastructure handles any load.",
		},
		{
			icon: Users,
			title: "Community Driven",
			description:
				"Access thousands of pre-built agents and share your own creations.",
		},
		{
			icon: TrendingUp,
			title: "Real-time Analytics",
			description:
				"Monitor performance, track usage, and optimize your agents in real-time.",
		},
		{
			icon: Star,
			title: "No Code Required",
			description:
				"Powerful visual builder for non-technical users. Code when you need it.",
		},
	];

	const testimonials = [
		{
			name: "Sarah Chen",
			role: "CTO at TechCorp",
			initials: "SC",
			quote:
				"TechieAgents reduced our development time by 70%. Incredible platform.",
		},
		{
			name: "Michael Rodriguez",
			role: "Founder at DataFlow",
			initials: "MR",
			quote:
				"The marketplace has everything we need. Best investment we've made.",
		},
		{
			name: "Emily Watson",
			role: "Product Lead at InnovateLabs",
			initials: "EW",
			quote:
				"Seamless integration with our existing stack. Highly recommended.",
		},
	];

	const pricingTiers = [
		{
			name: "Starter",
			price: "$29",
			description: "Perfect for individuals and small projects",
			features: [
				"Up to 5 agents",
				"100K API calls/month",
				"Community support",
				"Basic analytics",
			],
			cta: "Get Started",
			highlighted: false,
		},
		{
			name: "Professional",
			price: "$99",
			description: "For growing teams and businesses",
			features: [
				"Unlimited agents",
				"1M API calls/month",
				"Priority support",
				"Advanced analytics",
				"Custom integrations",
				"Team collaboration",
			],
			cta: "Start Free Trial",
			highlighted: true,
		},
		{
			name: "Enterprise",
			price: "Custom",
			description: "For large-scale deployments",
			features: [
				"Everything in Professional",
				"Unlimited API calls",
				"24/7 dedicated support",
				"SLA guarantee",
				"Custom training",
				"On-premise option",
			],
			cta: "Contact Sales",
			highlighted: false,
		},
	];

	return (
		<div className="min-h-screen overflow-hidden bg-background text-foreground">
			<Navigation
				variant="landing"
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

			{/* Hero Section */}
			<section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background">
				<div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] via-transparent to-accent/[0.05] blur-3xl" />
				<div className="absolute inset-0 overflow-hidden">
					<ElegantShape
						delay={0.3}
						width={600}
						height={140}
						rotate={12}
						gradient="from-primary/[0.15]"
						className="absolute top-[15%] left-[-10%] md:top-[20%] md:left-[-5%]"
					/>
					<ElegantShape
						delay={0.5}
						width={500}
						height={120}
						rotate={-15}
						gradient="from-accent/[0.15]"
						className="absolute top-[70%] right-[-5%] md:top-[75%] md:right-[0%]"
					/>
					<ElegantShape
						delay={0.4}
						width={300}
						height={80}
						rotate={-8}
						gradient="from-primary/[0.10]"
						className="absolute bottom-[5%] left-[5%] md:bottom-[10%] md:left-[10%]"
					/>
				</div>
				<div className="container relative z-10 mx-auto px-4 md:px-6">
					<div className="mx-auto max-w-4xl text-center">
						<motion.div
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 1, delay: 0.5 }}
							className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/30 px-3 py-1 md:mb-12"
						>
							<Circle className="h-2 w-2 fill-primary" />
							<span className="text-muted-foreground text-sm tracking-wide">
								AI-Powered Marketplace
							</span>
						</motion.div>
						<motion.div
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 1, delay: 0.7 }}
						>
							<h1 className="mb-6 font-bold text-4xl tracking-tight sm:text-6xl md:mb-8 md:text-7xl">
								<span className="bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-transparent">
									Discover AI Agents
								</span>
								<br />
								<span className="bg-gradient-to-r from-primary via-foreground/90 to-accent bg-clip-text text-transparent">
									That Transform Your Business
								</span>
							</h1>
						</motion.div>
						<motion.p
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 1, delay: 0.9 }}
							className="mx-auto mb-8 max-w-2xl px-4 font-light text-base text-muted-foreground leading-relaxed tracking-wide sm:text-lg md:text-xl"
						>
							Access thousands of specialized AI agents ready to automate tasks,
							boost productivity, and drive innovation across your organization.
						</motion.p>
						<motion.div
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 1, delay: 1.1 }}
							className="flex flex-col items-center justify-center gap-4 sm:flex-row"
						>
							<Button
								asChild
								size="lg"
								className="h-12 bg-primary px-8 text-primary-foreground hover:bg-primary/90"
							>
								<Link to="/agents">
									Browse Agents <ArrowRight className="ml-2 h-4 w-4" />
								</Link>
							</Button>
							<Button asChild size="lg" variant="outline" className="h-12 px-8">
								<a href="#features">Learn More</a>
							</Button>
						</motion.div>
					</div>
				</div>
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80" />
			</section>

			{/* Explore AI Agents Section */}
			<section className="border-border border-b py-24">
				<div className="container mx-auto px-4">
					<div className="mx-auto mb-12 max-w-3xl text-center">
						<h2 className="mb-4 font-bold text-4xl md:text-5xl">
							Explore AI Agents
						</h2>
						<p className="text-muted-foreground text-xl">
							Discover powerful AI solutions for every business need
						</p>
					</div>
					<div className="mx-auto mb-12 max-w-2xl">
						<div className="relative">
							<Search className="-translate-y-1/2 absolute top-1/2 left-3 h-5 w-5 text-muted-foreground" />
							<Input
								type="text"
								placeholder="Search AI agents..."
								className="h-12 pl-10 text-lg"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
							/>
						</div>
					</div>
					<Tabs
						value={selectedCategory}
						onValueChange={setSelectedCategory}
						className="mb-12"
					>
						<TabsList className="grid h-auto w-full grid-cols-3 lg:grid-cols-7">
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
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{filteredAgents.map((agent) => (
							<Card
								key={agent.id}
								className="group hover:-translate-y-1 transition-all hover:shadow-lg"
							>
								<CardHeader>
									<div className="mb-4 flex items-start justify-between">
										<Avatar className="h-16 w-16 border-2 border-primary/20">
											<AvatarFallback className="bg-primary/10 font-bold text-lg text-primary">
												{agent.image}
											</AvatarFallback>
										</Avatar>
										{agent.badge && (
											<Badge
												variant="secondary"
												className="bg-primary/10 text-primary"
											>
												{agent.badge}
											</Badge>
										)}
									</div>
									<CardTitle className="text-xl">{agent.name}</CardTitle>
									<CardDescription>{agent.description}</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="mb-4 flex items-center gap-4">
										<div className="flex items-center gap-1">
											<Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
											<span className="font-semibold">{agent.rating}</span>
										</div>
										<span className="text-muted-foreground text-sm">
											({agent.reviews.toLocaleString()} reviews)
										</span>
									</div>
									<div className="flex items-center justify-between">
										<span className="font-bold text-2xl">{agent.price}</span>
										<Button size="sm">Try Now</Button>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section
				id="features"
				className="border-border border-b px-4 py-20 sm:px-6 lg:px-8"
			>
				<div className="mx-auto max-w-7xl">
					<div className="mb-16 text-center">
						<h2 className="mb-4 font-bold text-4xl md:text-5xl">
							Everything You Need to Succeed
						</h2>
						<p className="text-muted-foreground text-xl">
							Powerful features designed for developers and enterprises
						</p>
					</div>
					<div className="grid gap-8 md:grid-cols-3">
						{features.map((feature, idx) => {
							const Icon = feature.icon;
							return (
								<div
									key={idx}
									className="group rounded-xl border border-border bg-card p-8 transition hover:border-primary/50"
								>
									<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent transition group-hover:scale-110">
										<Icon className="h-6 w-6 text-primary-foreground" />
									</div>
									<h3 className="mb-2 font-semibold text-lg">
										{feature.title}
									</h3>
									<p className="text-muted-foreground">{feature.description}</p>
								</div>
							);
						})}
					</div>
				</div>
			</section>

			{/* Testimonials Section */}
			<section
				id="testimonials"
				className="border-border border-b px-4 py-20 sm:px-6 lg:px-8"
			>
				<div className="mx-auto max-w-7xl">
					<div className="mb-16 text-center">
						<h2 className="mb-4 font-bold text-4xl md:text-5xl">
							Loved by Developers Worldwide
						</h2>
						<p className="text-muted-foreground text-xl">
							Join thousands of teams building with TechieAgents
						</p>
					</div>
					<div className="grid gap-8 md:grid-cols-3">
						{testimonials.map((testimonial, idx) => (
							<div
								key={idx}
								className="rounded-xl border border-border bg-card p-8 transition hover:border-primary/50"
							>
								<div className="mb-4 flex items-center gap-4">
									<Avatar className="h-12 w-12">
										<AvatarFallback>{testimonial.initials}</AvatarFallback>
									</Avatar>
									<div>
										<p className="font-semibold">{testimonial.name}</p>
										<p className="text-muted-foreground text-sm">
											{testimonial.role}
										</p>
									</div>
								</div>
								<p className="text-muted-foreground italic">
									"{testimonial.quote}"
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Pricing Section */}
			<section
				id="pricing"
				className="border-border border-b px-4 py-20 sm:px-6 lg:px-8"
			>
				<div className="mx-auto max-w-7xl">
					<div className="mb-16 text-center">
						<h2 className="mb-4 font-bold text-4xl md:text-5xl">
							Simple, Transparent Pricing
						</h2>
						<p className="text-muted-foreground text-xl">
							Choose the perfect plan for your needs
						</p>
					</div>
					<div className="grid gap-8 md:grid-cols-3">
						{pricingTiers.map((tier, idx) => (
							<div
								key={idx}
								className={`rounded-xl p-8 transition ${tier.highlighted ? "scale-105 border border-primary/50 bg-gradient-to-br from-primary to-accent" : "border border-border bg-card hover:border-primary/50"}`}
							>
								<h3 className="mb-2 font-bold text-2xl">{tier.name}</h3>
								<p className="mb-4 text-muted-foreground">{tier.description}</p>
								<div className="mb-6">
									<span className="font-bold text-4xl">{tier.price}</span>
									{tier.price !== "Custom" && (
										<span className="text-muted-foreground">/month</span>
									)}
								</div>
								<Button
									asChild
									className={`mb-8 h-12 w-full ${tier.highlighted ? "bg-background text-foreground hover:bg-background/90" : ""}`}
								>
									<Link to="/login">{tier.cta}</Link>
								</Button>
								<ul className="space-y-3">
									{tier.features.map((feature, fidx) => (
										<li
											key={fidx}
											className="flex items-center gap-2 text-muted-foreground"
										>
											<ChevronRight className="h-4 w-4 text-primary" />
											{feature}
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* CTA Section */}
			<section className="border-border border-b px-4 py-20 sm:px-6 lg:px-8">
				<div className="mx-auto max-w-4xl text-center">
					<h2 className="mb-6 font-bold text-4xl md:text-5xl">
						Ready to Transform Your AI Workflow?
					</h2>
					<p className="mb-8 text-muted-foreground text-xl">
						Join thousands of developers building the future with TechieAgents
					</p>
					<Button
						asChild
						size="lg"
						className="h-12 bg-gradient-to-r from-primary to-accent px-8 hover:opacity-90"
					>
						<Link to="/login">
							Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
						</Link>
					</Button>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-border border-t px-4 py-12 sm:px-6 lg:px-8">
				<div className="mx-auto max-w-7xl">
					<div className="mb-8 grid gap-8 md:grid-cols-4">
						<div>
							<div className="mb-4 flex items-center gap-2">
								<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
									<Rocket className="h-5 w-5 text-primary-foreground" />
								</div>
								<span className="font-bold">TechieAgents</span>
							</div>
							<p className="text-muted-foreground text-sm">
								Deploy AI agents in minutes
							</p>
						</div>
						<div>
							<h4 className="mb-4 font-semibold">Product</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li>
									<a href="#" className="transition hover:text-foreground">
										Features
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Pricing
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Docs
									</a>
								</li>
							</ul>
						</div>
						<div>
							<h4 className="mb-4 font-semibold">Company</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li>
									<a href="#" className="transition hover:text-foreground">
										About
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Blog
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Contact
									</a>
								</li>
							</ul>
						</div>
						<div>
							<h4 className="mb-4 font-semibold">Legal</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li>
									<a href="#" className="transition hover:text-foreground">
										Privacy
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Terms
									</a>
								</li>
								<li>
									<a href="#" className="transition hover:text-foreground">
										Security
									</a>
								</li>
							</ul>
						</div>
					</div>
					<div className="border-border border-t pt-8 text-center text-muted-foreground text-sm">
						<p>&copy; 2025 TechieAgents. All rights reserved.</p>
					</div>
				</div>
			</footer>
		</div>
	);
}
