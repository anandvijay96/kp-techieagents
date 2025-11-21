import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	redirect,
	useNavigate,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-form-adapter";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Navigation } from "@/components/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getUser } from "@/functions/get-user";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useTRPCClient } from "@/utils/trpc";

export const Route = createFileRoute("/dashboard/agents/new")({
	component: CreateAgentPage,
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

const createAgentSchema = z.object({
	// Basic Information
	name: z.string().min(3, "Agent name must be at least 3 characters").max(100),
	tagline: z
		.string()
		.min(10, "Tagline must be at least 10 characters")
		.max(150),
	description: z
		.string()
		.min(20, "Description must be at least 20 characters")
		.max(500),
	summary: z
		.string()
		.min(50, "Summary must be at least 50 characters")
		.max(2000),
	categoryId: z.string().optional(),

	// Pricing & Licensing
	pricingModel: z
		.enum(["free", "freemium", "paid", "enterprise"])
		.default("free"),
	price: z.number().int().min(0).default(0),
	freeTrialDays: z.number().int().min(0).max(365).optional(),
	licenseName: z.string().default("MIT"),
	version: z
		.string()
		.regex(/^\d+\.\d+\.\d+$/, "Version must be in format X.Y.Z")
		.default("1.0.0"),

	// Technical Details
	supportedPlatforms: z.array(z.string()).default([]),
	programmingLanguages: z.array(z.string()).default([]),
	frameworks: z.array(z.string()).default([]),
	apiIntegrations: z.array(z.string()).default([]),
	systemRequirements: z.string().optional(),

	// Media & Assets
	logoUrl: z.string().url().optional().or(z.literal("")),
	screenshots: z.array(z.string()).default([]),
	demoVideoUrl: z.string().url().optional().or(z.literal("")),
	documentationUrl: z.string().url().optional().or(z.literal("")),
	githubUrl: z.string().url().optional().or(z.literal("")),
	purchaseUrl: z.string().url().optional().or(z.literal("")),

	// Features & Use Cases
	keyFeatures: z
		.array(z.string())
		.min(1, "At least one key feature is required"),
	useCases: z.array(z.string()).min(1, "At least one use case is required"),
	limitations: z.string().optional(),
	roadmap: z.string().optional(),

	// Support & Documentation
	supportEmail: z.string().email("Invalid email address"),
	communityUrl: z.string().url().optional().or(z.literal("")),
	supportLevel: z
		.enum(["community", "email", "priority", "enterprise"])
		.default("community"),
	documentationQuality: z.enum(["basic", "good", "excellent"]).optional(),
	updateFrequency: z.enum(["rarely", "monthly", "weekly", "daily"]).optional(),

	// Compliance & Security
	gdprCompliant: z.boolean().default(false),
	soc2Certified: z.boolean().default(false),
	dataStorageLocation: z.string().optional(),
	privacyPolicyUrl: z.string().url().optional().or(z.literal("")),
	termsOfServiceUrl: z.string().url().optional().or(z.literal("")),
	securityMeasures: z.string().optional(),

	// SEO & Discovery
	seoTitle: z.string().max(60).optional(),
	seoDescription: z.string().max(160).optional(),
	keywords: z.array(z.string()).default([]),
	tags: z.array(z.string()).min(1, "At least one tag is required").max(10),
	targetAudience: z.string().optional(),
});

type CreateAgentForm = z.infer<typeof createAgentSchema>;

function CreateAgentPage() {
	const { session } = Route.useRouteContext();
	const navigate = useNavigate();
	const client = useTRPCClient();
	const { trpc } = Route.useRouteContext();

	// Fetch categories
	const categoriesQuery = useQuery({
		...trpc.categories.list.queryOptions(),
	});
	const categories = categoriesQuery.data || [];

	// State for array field inputs
	const [tagInput, setTagInput] = useState("");
	// const [platformInput, setPlatformInput] = useState("");
	// const [languageInput, setLanguageInput] = useState("");
	// const [frameworkInput, setFrameworkInput] = useState("");
	// const [apiInput, setApiInput] = useState("");
	const [featureInput, setFeatureInput] = useState("");
	const [useCaseInput, setUseCaseInput] = useState("");
	// const [keywordInput, setKeywordInput] = useState("");
	const [activeTab, setActiveTab] = useState("basic");

	// Track last toast time for draft saves
	const lastDraftToastTime = useRef<number>(0);

	const createAgent = useMutation({
		mutationFn: async (data: CreateAgentForm) => {
			console.log("Mutation starting with data:", data);
			try {
				const result = await client.agents.create.mutate(data);
				console.log("Mutation success:", result);
				return result;
			} catch (err) {
				console.error("Mutation failed in mutationFn:", err);
				throw err;
			}
		},
		onSuccess: () => {
			toast.success("Agent created successfully!");
			navigate({ to: "/dashboard/agents" });
		},
		onError: (error: Error) => {
			console.error("Mutation onError:", error);
			toast.error(error.message || "An error occurred");
		},
	});

	// Draft save functionality
	const DRAFT_KEY = "agent-creation-draft";

	const loadDraft = () => {
		if (typeof window === "undefined") return null;
		try {
			const draft = localStorage.getItem(DRAFT_KEY);
			return draft ? JSON.parse(draft) : null;
		} catch {
			return null;
		}
	};

	const saveDraft = (values: CreateAgentForm, showToast = false) => {
		if (typeof window === "undefined") return;
		try {
			localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
			if (showToast) {
				const now = Date.now();
				// Only show toast if 30 seconds have passed since last toast
				if (now - lastDraftToastTime.current >= 30000) {
					toast.info("Draft saved", { duration: 2000 });
					lastDraftToastTime.current = now;
				}
			}
		} catch (error) {
			console.error("Failed to save draft:", error);
		}
	};

	const clearDraft = () => {
		if (typeof window === "undefined") return;
		try {
			localStorage.removeItem(DRAFT_KEY);
		} catch (error) {
			console.error("Failed to clear draft:", error);
		}
	};

	const form = useForm<CreateAgentForm, typeof zodValidator>({
		defaultValues: loadDraft() || {
			// Basic Information
			name: "",
			tagline: "",
			description: "",
			summary: "",
			categoryId: "",

			// Pricing & Licensing
			pricingModel: "free" as const,
			price: 0,
			freeTrialDays: undefined,
			licenseName: "MIT",
			version: "1.0.0",

			// Technical Details
			supportedPlatforms: [],
			programmingLanguages: [],
			frameworks: [],
			apiIntegrations: [],
			systemRequirements: "",

			// Media & Assets
			logoUrl: "",
			screenshots: [],
			demoVideoUrl: "",
			documentationUrl: "",
			githubUrl: "",
			purchaseUrl: "",

			// Features & Use Cases
			keyFeatures: [],
			useCases: [],
			limitations: "",
			roadmap: "",

			// Support & Documentation
			supportEmail: session?.user.email || "",
			communityUrl: "",
			supportLevel: "community" as const,
			documentationQuality: "basic" as const,
			updateFrequency: "monthly" as const,

			// Compliance & Security
			gdprCompliant: false,
			soc2Certified: false,
			dataStorageLocation: "",
			privacyPolicyUrl: "",
			termsOfServiceUrl: "",
			securityMeasures: "",

			// SEO & Discovery
			seoTitle: "",
			seoDescription: "",
			keywords: [],
			tags: [],
			targetAudience: "",
		},
		validatorAdapter: zodValidator(),
		onSubmit: async ({ value }) => {
			console.log("Form submitted with value:", value);
			try {
				const validated = createAgentSchema.safeParse(value);
				console.log("Validation result:", validated);

				if (!validated.success) {
					const errors = validated.error?.errors || [];
					const firstError = errors[0];
					if (firstError) {
						toast.error(
							`Validation Error: ${firstError.path.join(".")} - ${firstError.message}`,
						);
					} else {
						toast.error("Validation failed with unknown error");
					}
					console.error("Form validation errors:", validated.error);
					return;
				}
				console.log("Calling createAgent.mutate...");
				createAgent.mutate(validated.data);
			} catch (err) {
				console.error("Error in onSubmit:", err);
				toast.error("An unexpected error occurred during submission");
			}
		},
	});

	// Auto-save draft every 3 seconds (silent save, toast every 30 seconds)
	useEffect(() => {
		const interval = setInterval(() => {
			const values = form.state.values;
			if (values.name || values.description) {
				saveDraft(values, true); // Pass true to potentially show toast (throttled internally)
			}
		}, 3000);
		return () => clearInterval(interval);
	}, [form.state.values]);

	// Clear draft on successful submission
	useEffect(() => {
		if (createAgent.isSuccess) {
			clearDraft();
		}
	}, [createAgent.isSuccess]);

	// Generic helper for adding array items
	const handleAddArrayItem = (
		fieldName: keyof CreateAgentForm,
		value: string,
		setter: (v: string) => void,
		maxItems?: number,
	) => {
		if (!value.trim()) return;

		const currentArray = form.state.values[fieldName] as string[];
		if (currentArray.includes(value.trim())) {
			toast.error("Item already exists");
			return;
		}

		if (maxItems && currentArray.length >= maxItems) {
			toast.error(`Maximum ${maxItems} items allowed`);
			return;
		}

		form.setFieldValue(fieldName as any, [...currentArray, value.trim()]);
		setter("");
	};

	// Generic helper for removing array items
	const handleRemoveArrayItem = (
		fieldName: keyof CreateAgentForm,
		item: string,
	) => {
		const currentArray = form.state.values[fieldName] as string[];
		form.setFieldValue(
			fieldName as any,
			currentArray.filter((i) => i !== item),
		);
	};

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant="authenticated"
				user={{
					name: session?.user.name || "",
					email: session?.user.email || "",
					role: ((session?.user as any)?.role || "ENGINEER") as
						| "ENGINEER"
						| "ENTERPRISE",
				}}
			/>

			<div className="container mx-auto max-w-6xl px-4 pt-24 pb-12">
				{/* Header */}
				<div className="mb-8">
					<Button asChild variant="ghost" size="sm" className="mb-4">
						<Link to="/dashboard/agents">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Agents
						</Link>
					</Button>
					<h1 className="mb-2 font-bold text-4xl">Create New Agent</h1>
					<p className="text-muted-foreground">
						Fill in the details to publish your AI agent on TechieAgents
						marketplace
					</p>
				</div>

				{/* Form */}
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<Tabs
						value={activeTab}
						onValueChange={setActiveTab}
						className="w-full"
					>
						<TabsList className="mb-8 grid w-full grid-cols-4">
							<TabsTrigger value="basic">Basic Info *</TabsTrigger>
							<TabsTrigger value="pricing">Pricing & Technical</TabsTrigger>
							<TabsTrigger value="media">Media & Features *</TabsTrigger>
							<TabsTrigger value="support">Support & SEO</TabsTrigger>
						</TabsList>

						{/* Tab 1: Basic Info */}
						<TabsContent value="basic" className="space-y-6">
							<div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
								<p className="text-blue-800 text-sm dark:text-blue-200">
									<strong>Required fields:</strong> Name, Description (20+
									chars), Summary (50+ chars), Tags (1+)
								</p>
							</div>
							<Card>
								<CardHeader>
									<CardTitle>Agent Details</CardTitle>
									<CardDescription>
										Provide information about your AI agent
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									{/* Agent Name */}
									<form.Field name="name">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="name">
													Agent Name <span className="text-destructive">*</span>
												</Label>
												<Input
													id="name"
													placeholder="e.g., DataAnalyzer Pro"
													value={field.state.value}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Tagline */}
									<form.Field name="tagline">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="tagline">
													Tagline <span className="text-destructive">*</span>
												</Label>
												<Input
													id="tagline"
													placeholder="A catchy phrase for your agent (10-150 chars)"
													value={field.state.value}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Description */}
									<form.Field name="description">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="description">
													Short Description{" "}
													<span className="text-destructive">*</span>
												</Label>
												<Input
													id="description"
													placeholder="A brief one-liner about your agent"
													value={field.state.value}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
												<p className="text-muted-foreground text-xs">
													{field.state.value.length}/500 characters
												</p>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Summary */}
									<form.Field name="summary">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="summary">
													Detailed Summary{" "}
													<span className="text-destructive">*</span>
												</Label>
												<textarea
													id="summary"
													className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
													placeholder="Provide a detailed description of your agent's capabilities, use cases, and features..."
													value={field.state.value}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
												<p className="text-muted-foreground text-xs">
													{field.state.value.length}/2000 characters
												</p>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Category */}
									<form.Field name="categoryId">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="category">Category</Label>
												<Select
													value={field.state.value || ""}
													onValueChange={(value) => field.handleChange(value)}
												>
													<SelectTrigger id="category">
														<SelectValue placeholder="Select a category" />
													</SelectTrigger>
													<SelectContent>
														{categories?.map((category) => (
															<SelectItem key={category.id} value={category.id}>
																{category.name}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Tags */}
									<form.Field name="tags">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="tags">
													Tags <span className="text-destructive">*</span>
												</Label>
												<div className="flex gap-2">
													<Input
														id="tags"
														placeholder="Add a tag (e.g., analytics, automation)"
														value={tagInput}
														onChange={(e) => setTagInput(e.target.value)}
														onKeyDown={(e) => {
															if (e.key === "Enter") {
																e.preventDefault();
																handleAddArrayItem(
																	"tags",
																	tagInput,
																	setTagInput,
																	10,
																);
															}
														}}
													/>
													<Button
														type="button"
														onClick={() =>
															handleAddArrayItem(
																"tags",
																tagInput,
																setTagInput,
																10,
															)
														}
													>
														<Plus className="h-4 w-4" />
													</Button>
												</div>
												<div className="mt-2 flex flex-wrap gap-2">
													{field.state.value.map((tag) => (
														<Badge
															key={tag}
															variant="secondary"
															className="gap-1"
														>
															{tag}
															<button
																type="button"
																onClick={() =>
																	handleRemoveArrayItem("tags", tag)
																}
																className="rounded-full p-0.5 hover:bg-destructive/20"
															>
																<X className="h-3 w-3" />
															</button>
														</Badge>
													))}
												</div>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Price */}
									<form.Field name="price">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="price">Price (in USD)</Label>
												<div className="flex items-center gap-2">
													<span className="text-muted-foreground">$</span>
													<Input
														id="price"
														type="number"
														min="0"
														step="0.01"
														placeholder="0.00"
														value={field.state.value / 100}
														onChange={(e) =>
															field.handleChange(
																Math.round(
																	Number.parseFloat(e.target.value) * 100,
																) || 0,
															)
														}
														onBlur={field.handleBlur}
													/>
												</div>
												<p className="text-muted-foreground text-xs">
													Set to $0 for a free agent
												</p>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Validation error"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Optional Fields */}
									<div className="border-t pt-6">
										<h3 className="mb-4 font-semibold text-lg">
											Optional Information
										</h3>

										{/* License */}
										<form.Field name="licenseName">
											{(field) => (
												<div className="mb-4 space-y-2">
													<Label htmlFor="licenseName">License Name</Label>
													<Input
														id="licenseName"
														placeholder="e.g., MIT, Apache 2.0"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
													/>
												</div>
											)}
										</form.Field>

										{/* GitHub URL */}
										<form.Field name="githubUrl">
											{(field) => (
												<div className="mb-4 space-y-2">
													<Label htmlFor="githubUrl">
														GitHub Repository URL
													</Label>
													<Input
														id="githubUrl"
														placeholder="https://github.com/username/repo"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
													/>
												</div>
											)}
										</form.Field>

										{/* Purchase URL */}
										<form.Field name="purchaseUrl">
											{(field) => (
												<div className="space-y-2">
													<Label htmlFor="purchaseUrl">
														Purchase/Download URL
													</Label>
													<Input
														id="purchaseUrl"
														placeholder="https://example.com/purchase"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
													/>
												</div>
											)}
										</form.Field>
									</div>
								</CardContent>
							</Card>

							<div className="mt-4 flex justify-end">
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("pricing")}
								>
									Next: Pricing & Technical →
								</Button>
							</div>
						</TabsContent>

						{/* Tab 2: Pricing & Technical */}
						<TabsContent value="pricing" className="space-y-6">
							<Card>
								<CardHeader>
									<CardTitle>Pricing & Technical Details</CardTitle>
									<CardDescription>
										Configure pricing model and technical requirements
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									{/* Pricing Model */}
									<form.Field name="pricingModel">
										{(field) => (
											<div className="space-y-2">
												<Label>Pricing Model</Label>
												<select
													className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												>
													<option value="">Select pricing model</option>
													<option value="free">Free</option>
													<option value="freemium">Freemium</option>
													<option value="paid">Paid</option>
													<option value="enterprise">Enterprise</option>
												</select>
											</div>
										)}
									</form.Field>

									{/* Free Trial Days */}
									<form.Field name="freeTrialDays">
										{(field) => (
											<div className="space-y-2">
												<Label>Free Trial Days (optional)</Label>
												<Input
													type="number"
													placeholder="e.g., 14"
													value={field.state.value || ""}
													onChange={(e) =>
														field.handleChange(Number(e.target.value) || null)
													}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Version */}
									<form.Field name="version">
										{(field) => (
											<div className="space-y-2">
												<Label>Version (optional)</Label>
												<Input
													placeholder="e.g., 1.0.0"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Supported Platforms */}
									<form.Field name="supportedPlatforms">
										{(field) => (
											<div className="space-y-2">
												<Label>Supported Platforms</Label>
												<Input
													placeholder="Add platform (e.g., Web, Desktop, Mobile)"
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															const value = e.currentTarget.value.trim();
															if (value && !field.state.value.includes(value)) {
																field.handleChange([
																	...field.state.value,
																	value,
																]);
																e.currentTarget.value = "";
															}
														}
													}}
												/>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((platform: string) => (
															<Badge
																key={platform}
																variant="secondary"
																className="gap-1"
															>
																{platform}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(p: string) => p !== platform,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										)}
									</form.Field>

									{/* Programming Languages */}
									<form.Field name="programmingLanguages">
										{(field) => (
											<div className="space-y-2">
												<Label>Programming Languages</Label>
												<Input
													placeholder="Add language (e.g., Python, JavaScript)"
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															const value = e.currentTarget.value.trim();
															if (value && !field.state.value.includes(value)) {
																field.handleChange([
																	...field.state.value,
																	value,
																]);
																e.currentTarget.value = "";
															}
														}
													}}
												/>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((lang: string) => (
															<Badge
																key={lang}
																variant="secondary"
																className="gap-1"
															>
																{lang}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(l: string) => l !== lang,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										)}
									</form.Field>

									{/* Frameworks */}
									<form.Field name="frameworks">
										{(field) => (
											<div className="space-y-2">
												<Label>Frameworks & Libraries</Label>
												<Input
													placeholder="Add framework (e.g., React, TensorFlow)"
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															const value = e.currentTarget.value.trim();
															if (value && !field.state.value.includes(value)) {
																field.handleChange([
																	...field.state.value,
																	value,
																]);
																e.currentTarget.value = "";
															}
														}
													}}
												/>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((fw: string) => (
															<Badge
																key={fw}
																variant="secondary"
																className="gap-1"
															>
																{fw}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(f: string) => f !== fw,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										)}
									</form.Field>

									{/* API Integrations */}
									<form.Field name="apiIntegrations">
										{(field) => (
											<div className="space-y-2">
												<Label>API Integrations</Label>
												<Input
													placeholder="Add API (e.g., OpenAI, Stripe)"
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															const value = e.currentTarget.value.trim();
															if (value && !field.state.value.includes(value)) {
																field.handleChange([
																	...field.state.value,
																	value,
																]);
																e.currentTarget.value = "";
															}
														}
													}}
												/>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((api: string) => (
															<Badge
																key={api}
																variant="secondary"
																className="gap-1"
															>
																{api}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(a: string) => a !== api,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										)}
									</form.Field>

									{/* System Requirements */}
									<form.Field name="systemRequirements">
										{(field) => (
											<div className="space-y-2">
												<Label>System Requirements (optional)</Label>
												<textarea
													className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													placeholder="Describe minimum system requirements..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
													rows={4}
												/>
											</div>
										)}
									</form.Field>
								</CardContent>
							</Card>
							<div className="mt-4 flex justify-between">
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("basic")}
								>
									← Back: Basic Info
								</Button>
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("media")}
								>
									Next: Media & Features →
								</Button>
							</div>
						</TabsContent>

						{/* Tab 3: Media & Features */}
						<TabsContent value="media" className="space-y-6">
							<div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
								<p className="text-blue-800 text-sm dark:text-blue-200">
									<strong>Required fields:</strong> Key Features (1+), Use Cases
									(1+)
								</p>
							</div>
							<Card>
								<CardHeader>
									<CardTitle>Media & Features</CardTitle>
									<CardDescription>
										Add visual assets and describe key features
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									{/* Logo URL */}
									<form.Field name="logoUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Logo URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://example.com/logo.png"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Screenshots */}
									<form.Field name="screenshots">
										{(field) => (
											<div className="space-y-2">
												<Label>Screenshots (URLs)</Label>
												<Input
													type="url"
													placeholder="Add screenshot URL and press Enter"
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															const value = e.currentTarget.value.trim();
															if (value && !field.state.value.includes(value)) {
																field.handleChange([
																	...field.state.value,
																	value,
																]);
																e.currentTarget.value = "";
															}
														}
													}}
												/>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((url: string) => (
															<Badge
																key={url}
																variant="secondary"
																className="gap-1"
															>
																Screenshot {field.state.value.indexOf(url) + 1}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(s: string) => s !== url,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										)}
									</form.Field>

									{/* Demo Video URL */}
									<form.Field name="demoVideoUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Demo Video URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://youtube.com/watch?v=..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Documentation URL */}
									<form.Field name="documentationUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Documentation URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://docs.example.com"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Key Features - REQUIRED */}
									<form.Field name="keyFeatures">
										{(field) => (
											<div className="space-y-2">
												<Label>
													Key Features{" "}
													<span className="text-destructive">*</span>
												</Label>
												<div className="flex gap-2">
													<Input
														placeholder="Add key feature and press Enter"
														value={featureInput}
														onChange={(e) => setFeatureInput(e.target.value)}
														onKeyDown={(e) => {
															if (e.key === "Enter") {
																e.preventDefault();
																handleAddArrayItem(
																	"keyFeatures",
																	featureInput,
																	setFeatureInput,
																);
															}
														}}
													/>
													<Button
														type="button"
														onClick={() =>
															handleAddArrayItem(
																"keyFeatures",
																featureInput,
																setFeatureInput,
															)
														}
													>
														<Plus className="h-4 w-4" />
													</Button>
												</div>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((feature: string) => (
															<Badge
																key={feature}
																variant="secondary"
																className="gap-1"
															>
																{feature}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(f: string) => f !== feature,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"At least one key feature is required"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Use Cases - REQUIRED */}
									<form.Field name="useCases">
										{(field) => (
											<div className="space-y-2">
												<Label>
													Use Cases <span className="text-destructive">*</span>
												</Label>
												<div className="flex gap-2">
													<Input
														placeholder="Add use case and press Enter"
														value={useCaseInput}
														onChange={(e) => setUseCaseInput(e.target.value)}
														onKeyDown={(e) => {
															if (e.key === "Enter") {
																e.preventDefault();
																handleAddArrayItem(
																	"useCases",
																	useCaseInput,
																	setUseCaseInput,
																);
															}
														}}
													/>
													<Button
														type="button"
														onClick={() =>
															handleAddArrayItem(
																"useCases",
																useCaseInput,
																setUseCaseInput,
															)
														}
													>
														<Plus className="h-4 w-4" />
													</Button>
												</div>
												{field.state.value.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{field.state.value.map((useCase: string) => (
															<Badge
																key={useCase}
																variant="secondary"
																className="gap-1"
															>
																{useCase}
																<button
																	type="button"
																	onClick={() =>
																		field.handleChange(
																			field.state.value.filter(
																				(u: string) => u !== useCase,
																			) as any,
																		)
																	}
																	className="rounded-full p-0.5 hover:bg-destructive/20"
																>
																	<X className="h-3 w-3" />
																</button>
															</Badge>
														))}
													</div>
												)}
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"At least one use case is required"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Limitations */}
									<form.Field name="limitations">
										{(field) => (
											<div className="space-y-2">
												<Label>Limitations (optional)</Label>
												<textarea
													className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													placeholder="Any known limitations or constraints..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
													rows={3}
												/>
											</div>
										)}
									</form.Field>

									{/* Roadmap */}
									<form.Field name="roadmap">
										{(field) => (
											<div className="space-y-2">
												<Label>Roadmap (optional)</Label>
												<textarea
													className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													placeholder="Future plans and upcoming features..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
													rows={3}
												/>
											</div>
										)}
									</form.Field>
								</CardContent>
							</Card>
							<div className="mt-4 flex justify-between">
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("pricing")}
								>
									← Back: Pricing & Technical
								</Button>
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("support")}
								>
									Next: Support & SEO →
								</Button>
							</div>
						</TabsContent>

						{/* Tab 4: Support & SEO */}
						<TabsContent value="support" className="space-y-6">
							<Card>
								<CardHeader>
									<CardTitle>Support & SEO</CardTitle>
									<CardDescription>
										Configure support options and optimize for search
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									{/* Support Email - REQUIRED */}
									<form.Field name="supportEmail">
										{(field) => (
											<div className="space-y-2">
												<Label htmlFor="supportEmail">
													Support Email{" "}
													<span className="text-destructive">*</span>
												</Label>
												<Input
													id="supportEmail"
													type="email"
													placeholder="support@example.com"
													value={field.state.value}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
												{field.state.meta.errors.length > 0 && (
													<p className="text-destructive text-sm">
														{typeof field.state.meta.errors[0] === "string"
															? field.state.meta.errors[0]
															: (field.state.meta.errors[0] as any)?.message ||
																"Valid email is required"}
													</p>
												)}
											</div>
										)}
									</form.Field>

									{/* Community URL */}
									<form.Field name="communityUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Community URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://discord.gg/..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Support Level */}
									<form.Field name="supportLevel">
										{(field) => (
											<div className="space-y-2">
												<Label>Support Level</Label>
												<select
													className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												>
													<option value="">Select support level</option>
													<option value="community">Community Support</option>
													<option value="basic">Basic Support</option>
													<option value="standard">Standard Support</option>
													<option value="premium">Premium Support</option>
													<option value="enterprise">Enterprise Support</option>
												</select>
											</div>
										)}
									</form.Field>

									{/* Documentation Quality */}
									<form.Field name="documentationQuality">
										{(field) => (
											<div className="space-y-2">
												<Label>Documentation Quality</Label>
												<select
													className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												>
													<option value="">Select quality level</option>
													<option value="basic">Basic</option>
													<option value="good">Good</option>
													<option value="excellent">Excellent</option>
												</select>
											</div>
										)}
									</form.Field>

									{/* Update Frequency */}
									<form.Field name="updateFrequency">
										{(field) => (
											<div className="space-y-2">
												<Label>Update Frequency</Label>
												<select
													className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												>
													<option value="">Select frequency</option>
													<option value="daily">Daily</option>
													<option value="weekly">Weekly</option>
													<option value="monthly">Monthly</option>
													<option value="quarterly">Quarterly</option>
													<option value="rarely">Rarely</option>
												</select>
											</div>
										)}
									</form.Field>

									{/* Compliance Checkboxes */}
									<div className="space-y-3 border-t pt-4">
										<h3 className="font-semibold text-sm">
											Compliance & Security
										</h3>

										<form.Field name="gdprCompliant">
											{(field) => (
												<div className="flex items-center space-x-2">
													<input
														type="checkbox"
														id="gdprCompliant"
														checked={field.state.value}
														onChange={(e) =>
															field.handleChange(e.target.checked)
														}
														className="h-4 w-4 rounded border-gray-300"
													/>
													<Label htmlFor="gdprCompliant">GDPR Compliant</Label>
												</div>
											)}
										</form.Field>

										<form.Field name="soc2Certified">
											{(field) => (
												<div className="flex items-center space-x-2">
													<input
														type="checkbox"
														id="soc2Certified"
														checked={field.state.value}
														onChange={(e) =>
															field.handleChange(e.target.checked)
														}
														className="h-4 w-4 rounded border-gray-300"
													/>
													<Label htmlFor="soc2Certified">SOC 2 Certified</Label>
												</div>
											)}
										</form.Field>
									</div>

									{/* Data Storage Location */}
									<form.Field name="dataStorageLocation">
										{(field) => (
											<div className="space-y-2">
												<Label>Data Storage Location (optional)</Label>
												<Input
													placeholder="e.g., US, EU, Global"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Privacy Policy URL */}
									<form.Field name="privacyPolicyUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Privacy Policy URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://example.com/privacy"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Terms of Service URL */}
									<form.Field name="termsOfServiceUrl">
										{(field) => (
											<div className="space-y-2">
												<Label>Terms of Service URL (optional)</Label>
												<Input
													type="url"
													placeholder="https://example.com/terms"
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
												/>
											</div>
										)}
									</form.Field>

									{/* Security Measures */}
									<form.Field name="securityMeasures">
										{(field) => (
											<div className="space-y-2">
												<Label>Security Measures (optional)</Label>
												<textarea
													className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
													placeholder="Describe security measures implemented..."
													value={field.state.value || ""}
													onChange={(e) => field.handleChange(e.target.value)}
													onBlur={field.handleBlur}
													rows={3}
												/>
											</div>
										)}
									</form.Field>

									{/* SEO Fields */}
									<div className="space-y-4 border-t pt-4">
										<h3 className="font-semibold text-sm">SEO Optimization</h3>

										{/* SEO Title */}
										<form.Field name="seoTitle">
											{(field) => (
												<div className="space-y-2">
													<Label>SEO Title (optional)</Label>
													<Input
														placeholder="Optimized title for search engines"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
														maxLength={60}
													/>
													<p className="text-muted-foreground text-xs">
														{(field.state.value || "").length}/60 characters
													</p>
												</div>
											)}
										</form.Field>

										{/* SEO Description */}
										<form.Field name="seoDescription">
											{(field) => (
												<div className="space-y-2">
													<Label>SEO Description (optional)</Label>
													<textarea
														className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
														placeholder="Meta description for search engines"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
														rows={2}
														maxLength={160}
													/>
													<p className="text-muted-foreground text-xs">
														{(field.state.value || "").length}/160 characters
													</p>
												</div>
											)}
										</form.Field>

										{/* Keywords */}
										<form.Field name="keywords">
											{(field) => (
												<div className="space-y-2">
													<Label>SEO Keywords</Label>
													<Input
														placeholder="Add keyword and press Enter"
														onKeyDown={(e) => {
															if (e.key === "Enter") {
																e.preventDefault();
																const value = e.currentTarget.value.trim();
																if (
																	value &&
																	!field.state.value.includes(value)
																) {
																	field.handleChange([
																		...field.state.value,
																		value,
																	] as any);
																	e.currentTarget.value = "";
																}
															}
														}}
													/>
													{field.state.value.length > 0 && (
														<div className="mt-2 flex flex-wrap gap-2">
															{field.state.value.map((keyword: string) => (
																<Badge
																	key={keyword}
																	variant="secondary"
																	className="gap-1"
																>
																	{keyword}
																	<button
																		type="button"
																		onClick={() =>
																			field.handleChange(
																				field.state.value.filter(
																					(k: string) => k !== keyword,
																				) as any,
																			)
																		}
																		className="rounded-full p-0.5 hover:bg-destructive/20"
																	>
																		<X className="h-3 w-3" />
																	</button>
																</Badge>
															))}
														</div>
													)}
												</div>
											)}
										</form.Field>

										{/* Target Audience */}
										<form.Field name="targetAudience">
											{(field) => (
												<div className="space-y-2">
													<Label>Target Audience (optional)</Label>
													<Input
														placeholder="e.g., Developers, Data Scientists, Businesses"
														value={field.state.value || ""}
														onChange={(e) => field.handleChange(e.target.value)}
														onBlur={field.handleBlur}
													/>
												</div>
											)}
										</form.Field>
									</div>
								</CardContent>
							</Card>
							<div className="mt-4 flex justify-between">
								<Button
									type="button"
									variant="outline"
									onClick={() => setActiveTab("media")}
								>
									← Back: Media & Features
								</Button>
							</div>
						</TabsContent>

						{/* Submit Button */}
						<div className="mt-6 flex gap-4">
							<Button
								type="button"
								variant="secondary"
								size="lg"
								onClick={() => {
									saveDraft(form.state.values, false);
									toast.success("Draft saved successfully!");
								}}
							>
								Save Draft
							</Button>
							<Button type="submit" size="lg" disabled={createAgent.isPending}>
								{createAgent.isPending ? "Creating..." : "Create Agent"}
							</Button>
							<Button type="button" variant="outline" size="lg" asChild>
								<Link to="/dashboard/agents">Cancel</Link>
							</Button>
						</div>
					</Tabs>
				</form>
			</div>
		</div>
	);
}
