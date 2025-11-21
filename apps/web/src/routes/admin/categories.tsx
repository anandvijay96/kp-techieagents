import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	AlertCircle,
	Edit,
	Eye,
	EyeOff,
	FolderOpen,
	Loader2,
	Plus,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTRPC, useTRPCClient } from "@/utils/trpc";

export const Route = createFileRoute("/admin/categories")({
	component: CategoryManagementPage,
});

function CategoryManagementPage() {
	const trpc = useTRPC();
	const client = useTRPCClient();
	const queryClient = useQueryClient();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editingCategory, setEditingCategory] = useState<any>(null);
	const [newCategoryName, setNewCategoryName] = useState("");

	// Fetch all categories
	const categoriesQuery = useQuery({
		...trpc.categories.list.queryOptions(),
	});

	const categories = categoriesQuery.data || [];
	const isLoading = categoriesQuery.isLoading;

	// Create Category Mutation
	const createCategoryMutation = useMutation({
		mutationFn: async (name: string) => {
			// Generate a simple slug from name
			const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
			return await client.categories.create.mutate({
				name,
				slug,
				icon: "folder", // Default icon
				description: "New category",
				showOnLanding: false,
				showOnBrowse: true,
				displayOrder: 0,
			});
		},
		onSuccess: () => {
			toast.success("Category created successfully!");
			setNewCategoryName("");
			setIsCreateOpen(false);
			queryClient.invalidateQueries({ queryKey: trpc.categories.list.queryKey() });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to create category");
		},
	});

	// Update Category Mutation
	const updateCategoryMutation = useMutation({
		mutationFn: async (data: any) => {
			return await client.categories.update.mutate({
				id: data.id,
				name: data.name,
				// Only send fields that are present/changed
			});
		},
		onSuccess: () => {
			toast.success("Category updated successfully!");
			setEditingCategory(null);
			queryClient.invalidateQueries({ queryKey: trpc.categories.list.queryKey() });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to update category");
		},
	});

	// Delete Category Mutation
	const deleteCategoryMutation = useMutation({
		mutationFn: async (id: string) => {
			return await client.categories.delete.mutate({ id });
		},
		onSuccess: () => {
			toast.success("Category deleted successfully!");
			queryClient.invalidateQueries({ queryKey: trpc.categories.list.queryKey() });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to delete category");
		},
	});

	const handleCreateCategory = () => {
		if (!newCategoryName.trim()) {
			toast.error("Category name is required");
			return;
		}
		createCategoryMutation.mutate(newCategoryName);
	};

	const handleEditCategory = (category: any) => {
		setEditingCategory(category);
	};

	const handleUpdateCategory = () => {
		if (!editingCategory) return;
		updateCategoryMutation.mutate(editingCategory);
	};

	const handleDeleteCategory = (categoryId: string) => {
		if (!confirm("Are you sure you want to delete this category?")) return;
		deleteCategoryMutation.mutate(categoryId);
	};

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl tracking-tight">
						Category Management
					</h1>
					<p className="mt-2 text-muted-foreground">
						Manage agent categories and organization
					</p>
				</div>
				<Button onClick={() => setIsCreateOpen(true)}>
					<Plus className="mr-2 h-4 w-4" />
					Add Category
				</Button>
			</div>

			{/* Stats */}
			<div className="grid gap-4 md:grid-cols-3">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">
							Total Categories
						</CardTitle>
						<FolderOpen className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{categories.length}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Visible</CardTitle>
						<Eye className="h-4 w-4 text-green-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">
							{categories.filter((c: any) => c.visible).length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Hidden</CardTitle>
						<EyeOff className="h-4 w-4 text-orange-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">
							{categories.filter((c: any) => !c.visible).length}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="flex items-center justify-center py-20">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
					<p className="ml-3 text-muted-foreground">Loading categories...</p>
				</div>
			)}

			{/* Empty State */}
			{!isLoading && categories.length === 0 && (
				<Card>
					<CardContent className="pt-6">
						<div className="py-12 text-center">
							<FolderOpen className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
							<h3 className="mb-2 font-semibold text-lg">No Categories Yet</h3>
							<p className="mb-4 text-muted-foreground">
								Create your first category to organize agents
							</p>
							<Button onClick={() => setIsCreateOpen(true)}>
								<Plus className="mr-2 h-4 w-4" />
								Create Category
							</Button>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Categories List */}
			{!isLoading && categories.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle>All Categories</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{categories.map((category: any) => (
								<div
									key={category.id}
									className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent/50"
								>
									<div className="flex flex-1 items-center gap-4">
										<div className="rounded-full bg-primary/10 p-2">
											<FolderOpen className="h-5 w-5 text-primary" />
										</div>
										<div className="flex-1">
											<div className="flex items-center gap-2">
												<h4 className="font-medium">{category.name}</h4>
												{!category.visible && (
													<Badge variant="secondary">
														<EyeOff className="mr-1 h-3 w-3" />
														Hidden
													</Badge>
												)}
											</div>
											<p className="text-muted-foreground text-sm">
												{category.description || "No description"}
											</p>
										</div>
									</div>
									<div className="flex items-center gap-2">
										<Button
											size="sm"
											variant="outline"
											onClick={() => handleEditCategory(category)}
										>
											<Edit className="mr-2 h-4 w-4" />
											Edit
										</Button>
										<Button
											size="sm"
											variant="destructive"
											onClick={() => handleDeleteCategory(category.id)}
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Create Category Dialog */}
			<Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Create New Category</DialogTitle>
						<DialogDescription>
							Add a new category to organize agents in the marketplace
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div className="space-y-2">
							<Label htmlFor="name">Category Name</Label>
							<Input
								id="name"
								placeholder="e.g., AI Assistants, Data Processing"
								value={newCategoryName}
								onChange={(e) => setNewCategoryName(e.target.value)}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsCreateOpen(false)}>
							Cancel
						</Button>
						<Button onClick={handleCreateCategory} disabled={createCategoryMutation.isPending}>
							{createCategoryMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
							Create Category
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Category Dialog */}
			<Dialog
				open={!!editingCategory}
				onOpenChange={() => setEditingCategory(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
						<DialogDescription>Update category details</DialogDescription>
					</DialogHeader>
					{editingCategory && (
						<div className="space-y-4 py-4">
							<div className="space-y-2">
								<Label htmlFor="edit-name">Category Name</Label>
								<Input
									id="edit-name"
									value={editingCategory.name}
									onChange={(e) =>
										setEditingCategory({
											...editingCategory,
											name: e.target.value,
										})
									}
								/>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setEditingCategory(null)}>
							Cancel
						</Button>
						<Button onClick={handleUpdateCategory} disabled={updateCategoryMutation.isPending}>
							{updateCategoryMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
							Update Category
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
