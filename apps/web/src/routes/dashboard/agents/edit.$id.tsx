import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	redirect,
	useNavigate,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-form-adapter";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/dashboard/agents/edit/$id")({
	component: EditAgentPage,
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

const updateAgentSchema = z.object({
	name: z.string().min(3).max(100),
	description: z.string().min(20).max(500),
	summary: z.string().min(50).max(2000),
	price: z.number().int().min(0),
	tags: z.array(z.string()).min(1).max(10),
	licenseName: z.string().optional(),
	githubUrl: z.string().optional(),
	purchaseUrl: z.string().optional(),
});

type UpdateAgentForm = z.infer<typeof updateAgentSchema>;

function EditAgentPage() {
	const { id } = Route.useParams();
	const { session } = Route.useRouteContext();
	const navigate = useNavigate();
	const trpc = useTRPC();
	const [tagInput, setTagInput] = useState("");

	const agent = useQuery(trpc.agents.getById.queryOptions({ id }));

	const updateAgent = trpc.agents.update.useMutation({
		onSuccess: () => {
			toast.success("Agent updated successfully!");
			navigate({ to: "/dashboard/agents" });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const form = useForm<UpdateAgentForm, typeof zodValidator>({
		defaultValues: {
			name: "",
			description: "",
			summary: "",
			price: 0,
			tags: [],
			licenseName: "",
			githubUrl: "",
			purchaseUrl: "",
		},
		validatorAdapter: zodValidator(),
		validators: {
			onChange: updateAgentSchema,
		},
		onSubmit: async ({ value }) => {
			updateAgent.mutate({ id, ...value });
		},
	});

	// Update form when agent data loads
	useEffect(() => {
		if (agent.data) {
			form.setFieldValue("name", agent.data.name);
			form.setFieldValue("description", agent.data.description);
			form.setFieldValue("summary", agent.data.summary);
			form.setFieldValue("price", agent.data.price);
			form.setFieldValue("tags", agent.data.tags);
			form.setFieldValue("licenseName", agent.data.licenseName || "");
			form.setFieldValue("githubUrl", agent.data.githubUrl || "");
			form.setFieldValue("purchaseUrl", agent.data.purchaseUrl || "");
		}
	}, [agent.data]);

	const handleAddTag = () => {
		if (!tagInput.trim()) return;

		const currentTags = form.state.values.tags;
		if (currentTags.includes(tagInput.trim())) {
			toast.error("Tag already exists");
			return;
		}

		if (currentTags.length >= 10) {
			toast.error("Maximum 10 tags allowed");
			return;
		}

		form.setFieldValue("tags", [...currentTags, tagInput.trim()]);
		setTagInput("");
	};

	const handleRemoveTag = (tag: string) => {
		const currentTags = form.state.values.tags;
		form.setFieldValue(
			"tags",
			currentTags.filter((t) => t !== tag),
		);
	};

	if (agent.isLoading) {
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
				<div className="container mx-auto px-4 pt-24 pb-12 text-center">
					<p className="text-muted-foreground">Loading agent...</p>
				</div>
			</div>
		);
	}

	if (agent.error) {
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
				<div className="container mx-auto px-4 pt-24 pb-12 text-center">
					<p className="text-destructive">{agent.error.message}</p>
					<Button asChild className="mt-4">
						<Link to="/dashboard/agents">Back to Agents</Link>
					</Button>
				</div>
			</div>
		);
	}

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

			<div className="container mx-auto max-w-4xl px-4 pt-24 pb-12">
				<div className="mb-8">
					<Button asChild variant="ghost" size="sm" className="mb-4">
						<Link to="/dashboard/agents">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Agents
						</Link>
					</Button>
					<h1 className="mb-2 font-bold text-4xl">Edit Agent</h1>
					<p className="text-muted-foreground">Update your agent information</p>
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<Card>
						<CardHeader>
							<CardTitle>Agent Details</CardTitle>
							<CardDescription>Modify your agent information</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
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
												{field.state.meta.errors[0]}
											</p>
										)}
									</div>
								)}
							</form.Field>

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
												{field.state.meta.errors[0]}
											</p>
										)}
									</div>
								)}
							</form.Field>

							<form.Field name="summary">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor="summary">
											Detailed Summary{" "}
											<span className="text-destructive">*</span>
										</Label>
										<textarea
											id="summary"
											className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
											placeholder="Provide a detailed description..."
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											onBlur={field.handleBlur}
										/>
										<p className="text-muted-foreground text-xs">
											{field.state.value.length}/2000 characters
										</p>
										{field.state.meta.errors.length > 0 && (
											<p className="text-destructive text-sm">
												{field.state.meta.errors[0]}
											</p>
										)}
									</div>
								)}
							</form.Field>

							<form.Field name="tags">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor="tags">
											Tags <span className="text-destructive">*</span>
										</Label>
										<div className="flex gap-2">
											<Input
												id="tags"
												placeholder="Add a tag"
												value={tagInput}
												onChange={(e) => setTagInput(e.target.value)}
												onKeyDown={(e) => {
													if (e.key === "Enter") {
														e.preventDefault();
														handleAddTag();
													}
												}}
											/>
											<Button type="button" onClick={handleAddTag}>
												<Plus className="h-4 w-4" />
											</Button>
										</div>
										<div className="mt-2 flex flex-wrap gap-2">
											{field.state.value.map((tag) => (
												<Badge key={tag} variant="secondary" className="gap-1">
													{tag}
													<button
														type="button"
														onClick={() => handleRemoveTag(tag)}
														className="rounded-full p-0.5 hover:bg-destructive/20"
													>
														<X className="h-3 w-3" />
													</button>
												</Badge>
											))}
										</div>
										{field.state.meta.errors.length > 0 && (
											<p className="text-destructive text-sm">
												{field.state.meta.errors[0]}
											</p>
										)}
									</div>
								)}
							</form.Field>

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
									</div>
								)}
							</form.Field>

							<div className="border-t pt-6">
								<h3 className="mb-4 font-semibold text-lg">
									Optional Information
								</h3>

								<form.Field name="licenseName">
									{(field) => (
										<div className="mb-4 space-y-2">
											<Label htmlFor="licenseName">License Name</Label>
											<Input
												id="licenseName"
												placeholder="e.g., MIT, Apache 2.0"
												value={field.state.value || ""}
												onChange={(e) => field.handleChange(e.target.value)}
											/>
										</div>
									)}
								</form.Field>

								<form.Field name="githubUrl">
									{(field) => (
										<div className="mb-4 space-y-2">
											<Label htmlFor="githubUrl">GitHub Repository URL</Label>
											<Input
												id="githubUrl"
												placeholder="https://github.com/username/repo"
												value={field.state.value || ""}
												onChange={(e) => field.handleChange(e.target.value)}
											/>
										</div>
									)}
								</form.Field>

								<form.Field name="purchaseUrl">
									{(field) => (
										<div className="space-y-2">
											<Label htmlFor="purchaseUrl">Purchase/Download URL</Label>
											<Input
												id="purchaseUrl"
												placeholder="https://example.com/purchase"
												value={field.state.value || ""}
												onChange={(e) => field.handleChange(e.target.value)}
											/>
										</div>
									)}
								</form.Field>
							</div>
						</CardContent>
					</Card>

					<div className="mt-6 flex gap-4">
						<Button
							type="submit"
							size="lg"
							disabled={updateAgent.isPending || !form.state.isValid}
						>
							{updateAgent.isPending ? "Saving..." : "Save Changes"}
						</Button>
						<Button type="button" variant="outline" size="lg" asChild>
							<Link to="/dashboard/agents">Cancel</Link>
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
