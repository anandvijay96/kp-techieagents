import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
	ChevronRight,
	Zap,
	Shield,
	Rocket,
	Users,
	TrendingUp,
	Star,
	ArrowRight,
	Circle,
	Search,
	BarChart3,
	MessageSquare,
	Code,
	Briefcase,
} from "lucide-react";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { useState } from "react";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";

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
				<div className="absolute inset-0 rounded-full bg-gradient-to-r to-transparent backdrop-blur-[2px] border-2 border-white/[0.15] shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }} />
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
		Star: <Star className="w-4 h-4" />,
		Rocket: <Rocket className="w-4 h-4" />,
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
		icon: iconMap[cat.icon] || <Rocket className="w-4 h-4" />,
	})) || [];

	// Hardcoded sample agents for now (will be replaced with real agents in Phase 6)
	const agents = [
		{ id: "da", name: "DataAnalyzer Pro", description: "Advanced data analysis and visualization agent", category: "analytics", rating: 4.9, reviews: 1048, price: "$49/mo", image: "DA", badge: "Popular" },
		{ id: "cc", name: "ContentCreator AI", description: "Generate high-quality content for any platform", category: "content", rating: 4.8, reviews: 892, price: "$39/mo", image: "CC" },
		{ id: "ca", name: "CodeAssistant", description: "AI-powered coding companion for developers", category: "development", rating: 4.9, reviews: 1523, price: "$59/mo", image: "CA", badge: "Trending" },
		{ id: "cs", name: "CustomerSupport Bot", description: "24/7 intelligent customer service automation", category: "support", rating: 4.7, reviews: 734, price: "$79/mo", image: "CS" },
		{ id: "mg", name: "MarketingGenius", description: "Optimize campaigns with AI-driven insights", category: "marketing", rating: 4.8, reviews: 621, price: "$69/mo", image: "MG" },
		{ id: "so", name: "SalesOptimizer", description: "Boost conversions with intelligent sales automation", category: "sales", rating: 4.9, reviews: 445, price: "$89/mo", image: "SO", badge: "New" },
	];

	const filteredAgents = agents.filter(
		(agent) =>
			(selectedCategory === "all" || agent.category === selectedCategory) &&
			(searchQuery === "" ||
				agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				agent.description.toLowerCase().includes(searchQuery.toLowerCase())),
	).slice(0, 6); // Limit to 6 agents on landing page (3 cols × 2 rows)

	const features = [
		{ icon: Zap, title: "Lightning Fast", description: "Deploy AI agents in minutes, not months. Our platform handles the complexity." },
		{ icon: Shield, title: "Enterprise Security", description: "Bank-grade security with SOC 2 compliance and end-to-end encryption." },
		{ icon: Rocket, title: "Scale Effortlessly", description: "From prototype to production. Auto-scaling infrastructure handles any load." },
		{ icon: Users, title: "Community Driven", description: "Access thousands of pre-built agents and share your own creations." },
		{ icon: TrendingUp, title: "Real-time Analytics", description: "Monitor performance, track usage, and optimize your agents in real-time." },
		{ icon: Star, title: "No Code Required", description: "Powerful visual builder for non-technical users. Code when you need it." },
	];

	const testimonials = [
		{ name: "Sarah Chen", role: "CTO at TechCorp", initials: "SC", quote: "TechieAgents reduced our development time by 70%. Incredible platform." },
		{ name: "Michael Rodriguez", role: "Founder at DataFlow", initials: "MR", quote: "The marketplace has everything we need. Best investment we've made." },
		{ name: "Emily Watson", role: "Product Lead at InnovateLabs", initials: "EW", quote: "Seamless integration with our existing stack. Highly recommended." },
	];

	const pricingTiers = [
		{ name: "Starter", price: "$29", description: "Perfect for individuals and small projects", features: ["Up to 5 agents", "100K API calls/month", "Community support", "Basic analytics"], cta: "Get Started", highlighted: false },
		{ name: "Professional", price: "$99", description: "For growing teams and businesses", features: ["Unlimited agents", "1M API calls/month", "Priority support", "Advanced analytics", "Custom integrations", "Team collaboration"], cta: "Start Free Trial", highlighted: true },
		{ name: "Enterprise", price: "Custom", description: "For large-scale deployments", features: ["Everything in Professional", "Unlimited API calls", "24/7 dedicated support", "SLA guarantee", "Custom training", "On-premise option"], cta: "Contact Sales", highlighted: false },
	];

	return (
		<div className="min-h-screen bg-background text-foreground overflow-hidden">
			<Navigation 
				variant="landing" 
				user={session ? {
					name: session.user.name,
					email: session.user.email,
					role: (session.user as any).role as "ENGINEER" | "ENTERPRISE",
				} : undefined}
			/>

			{/* Hero Section */}
			<section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background">
				<div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] via-transparent to-accent/[0.05] blur-3xl" />
				<div className="absolute inset-0 overflow-hidden">
					<ElegantShape delay={0.3} width={600} height={140} rotate={12} gradient="from-primary/[0.15]" className="absolute left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]" />
					<ElegantShape delay={0.5} width={500} height={120} rotate={-15} gradient="from-accent/[0.15]" className="absolute right-[-5%] md:right-[0%] top-[70%] md:top-[75%]" />
					<ElegantShape delay={0.4} width={300} height={80} rotate={-8} gradient="from-primary/[0.10]" className="absolute left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]" />
				</div>
				<div className="relative z-10 container mx-auto px-4 md:px-6">
					<div className="max-w-4xl mx-auto text-center">
						<motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.5 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/30 border border-border mb-8 md:mb-12">
							<Circle className="h-2 w-2 fill-primary" />
							<span className="text-sm text-muted-foreground tracking-wide">AI-Powered Marketplace</span>
						</motion.div>
						<motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.7 }}>
							<h1 className="text-4xl sm:text-6xl md:text-7xl font-bold mb-6 md:mb-8 tracking-tight">
								<span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/80">Discover AI Agents</span>
								<br />
								<span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-foreground/90 to-accent">That Transform Your Business</span>
							</h1>
						</motion.div>
						<motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.9 }} className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed font-light tracking-wide max-w-2xl mx-auto px-4">
							Access thousands of specialized AI agents ready to automate tasks, boost productivity, and drive innovation across your organization.
						</motion.p>
						<motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.1 }} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
							<Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-12">
								<Link to="/agents">Browse Agents <ArrowRight className="ml-2 h-4 w-4" /></Link>
							</Button>
							<Button asChild size="lg" variant="outline" className="px-8 h-12">
								<a href="#features">Learn More</a>
							</Button>
						</motion.div>
					</div>
				</div>
				<div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80 pointer-events-none" />
			</section>

			{/* Explore AI Agents Section */}
			<section className="py-24 border-b border-border">
				<div className="container mx-auto px-4">
					<div className="text-center max-w-3xl mx-auto mb-12">
						<h2 className="text-4xl md:text-5xl font-bold mb-4">Explore AI Agents</h2>
						<p className="text-xl text-muted-foreground">Discover powerful AI solutions for every business need</p>
					</div>
					<div className="max-w-2xl mx-auto mb-12">
						<div className="relative">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
							<Input type="text" placeholder="Search AI agents..." className="pl-10 h-12 text-lg" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
						</div>
					</div>
					<Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-12">
						<TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 h-auto">
							{categories.map((category) => (
								<TabsTrigger key={category.id} value={category.id} className="flex items-center gap-2 py-3">
									{category.icon}
									<span className="hidden sm:inline">{category.label}</span>
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>
					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
						{filteredAgents.map((agent) => (
							<Card key={agent.id} className="group hover:shadow-lg transition-all hover:-translate-y-1">
								<CardHeader>
									<div className="flex items-start justify-between mb-4">
										<Avatar className="w-16 h-16 border-2 border-primary/20">
											<AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">{agent.image}</AvatarFallback>
										</Avatar>
										{agent.badge && <Badge variant="secondary" className="bg-primary/10 text-primary">{agent.badge}</Badge>}
									</div>
									<CardTitle className="text-xl">{agent.name}</CardTitle>
									<CardDescription>{agent.description}</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="flex items-center gap-4 mb-4">
										<div className="flex items-center gap-1">
											<Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
											<span className="font-semibold">{agent.rating}</span>
										</div>
										<span className="text-sm text-muted-foreground">({agent.reviews.toLocaleString()} reviews)</span>
									</div>
									<div className="flex items-center justify-between">
										<span className="text-2xl font-bold">{agent.price}</span>
										<Button size="sm">Try Now</Button>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section id="features" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-border">
				<div className="max-w-7xl mx-auto">
					<div className="text-center mb-16">
						<h2 className="text-4xl md:text-5xl font-bold mb-4">Everything You Need to Succeed</h2>
						<p className="text-xl text-muted-foreground">Powerful features designed for developers and enterprises</p>
					</div>
					<div className="grid md:grid-cols-3 gap-8">
						{features.map((feature, idx) => {
							const Icon = feature.icon;
							return (
								<div key={idx} className="p-8 rounded-xl bg-card border border-border hover:border-primary/50 transition group">
									<div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition">
										<Icon className="w-6 h-6 text-primary-foreground" />
									</div>
									<h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
									<p className="text-muted-foreground">{feature.description}</p>
								</div>
							);
						})}
					</div>
				</div>
			</section>

			{/* Testimonials Section */}
			<section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-border">
				<div className="max-w-7xl mx-auto">
					<div className="text-center mb-16">
						<h2 className="text-4xl md:text-5xl font-bold mb-4">Loved by Developers Worldwide</h2>
						<p className="text-xl text-muted-foreground">Join thousands of teams building with TechieAgents</p>
					</div>
					<div className="grid md:grid-cols-3 gap-8">
						{testimonials.map((testimonial, idx) => (
							<div key={idx} className="p-8 rounded-xl bg-card border border-border hover:border-primary/50 transition">
								<div className="flex items-center gap-4 mb-4">
									<Avatar className="w-12 h-12">
										<AvatarFallback>{testimonial.initials}</AvatarFallback>
									</Avatar>
									<div>
										<p className="font-semibold">{testimonial.name}</p>
										<p className="text-sm text-muted-foreground">{testimonial.role}</p>
									</div>
								</div>
								<p className="text-muted-foreground italic">"{testimonial.quote}"</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Pricing Section */}
			<section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-border">
				<div className="max-w-7xl mx-auto">
					<div className="text-center mb-16">
						<h2 className="text-4xl md:text-5xl font-bold mb-4">Simple, Transparent Pricing</h2>
						<p className="text-xl text-muted-foreground">Choose the perfect plan for your needs</p>
					</div>
					<div className="grid md:grid-cols-3 gap-8">
						{pricingTiers.map((tier, idx) => (
							<div key={idx} className={`rounded-xl p-8 transition ${tier.highlighted ? "bg-gradient-to-br from-primary to-accent border border-primary/50 scale-105" : "bg-card border border-border hover:border-primary/50"}`}>
								<h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
								<p className="text-muted-foreground mb-4">{tier.description}</p>
								<div className="mb-6">
									<span className="text-4xl font-bold">{tier.price}</span>
									{tier.price !== "Custom" && <span className="text-muted-foreground">/month</span>}
								</div>
								<Button asChild className={`w-full mb-8 h-12 ${tier.highlighted ? "bg-background text-foreground hover:bg-background/90" : ""}`}>
									<Link to="/login">{tier.cta}</Link>
								</Button>
								<ul className="space-y-3">
									{tier.features.map((feature, fidx) => (
										<li key={fidx} className="flex items-center gap-2 text-muted-foreground">
											<ChevronRight className="w-4 h-4 text-primary" />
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
			<section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-border">
				<div className="max-w-4xl mx-auto text-center">
					<h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Transform Your AI Workflow?</h2>
					<p className="text-xl text-muted-foreground mb-8">Join thousands of developers building the future with TechieAgents</p>
					<Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 px-8 h-12">
						<Link to="/login">Get Started Free <ArrowRight className="ml-2 w-4 h-4" /></Link>
					</Button>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
				<div className="max-w-7xl mx-auto">
					<div className="grid md:grid-cols-4 gap-8 mb-8">
						<div>
							<div className="flex items-center gap-2 mb-4">
								<div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
									<Rocket className="w-5 h-5 text-primary-foreground" />
								</div>
								<span className="font-bold">TechieAgents</span>
							</div>
							<p className="text-muted-foreground text-sm">Deploy AI agents in minutes</p>
						</div>
						<div>
							<h4 className="font-semibold mb-4">Product</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li><a href="#" className="hover:text-foreground transition">Features</a></li>
								<li><a href="#" className="hover:text-foreground transition">Pricing</a></li>
								<li><a href="#" className="hover:text-foreground transition">Docs</a></li>
							</ul>
						</div>
						<div>
							<h4 className="font-semibold mb-4">Company</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li><a href="#" className="hover:text-foreground transition">About</a></li>
								<li><a href="#" className="hover:text-foreground transition">Blog</a></li>
								<li><a href="#" className="hover:text-foreground transition">Contact</a></li>
							</ul>
						</div>
						<div>
							<h4 className="font-semibold mb-4">Legal</h4>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li><a href="#" className="hover:text-foreground transition">Privacy</a></li>
								<li><a href="#" className="hover:text-foreground transition">Terms</a></li>
								<li><a href="#" className="hover:text-foreground transition">Security</a></li>
							</ul>
						</div>
					</div>
					<div className="border-t border-border pt-8 text-center text-muted-foreground text-sm">
						<p>&copy; 2025 TechieAgents. All rights reserved.</p>
					</div>
				</div>
			</footer>
		</div>
	);
}
