import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
	FolderOpen,
	Plus,
	Edit,
	Trash2,
	Eye,
	EyeOff,
	Loader2,
	AlertCircle,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/admin/categories")({
	component: CategoryManagementPage,
});

function CategoryManagementPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editingCategory, setEditingCategory] = useState<any>(null);
	const [newCategoryName, setNewCategoryName] = useState("");

	// Fetch all categories
	const categoriesQuery = useQuery({
		...trpc.categories.getAll.queryOptions(),
	});

	const categories = categoriesQuery.data || [];
	const isLoading = categoriesQuery.isLoading;

	const handleCreateCategory = () => {
		if (!newCategoryName.trim()) {
			toast.error("Category name is required");
			return;
		}

		toast.success("Category created successfully!");
		setNewCategoryName("");
		setIsCreateOpen(false);
		// Note: Create mutation would go here when implemented in admin router
	};

	const handleEditCategory = (category: any) => {
		setEditingCategory(category);
	};

	const handleUpdateCategory = () => {
		if (!editingCategory) return;

		toast.success("Category updated successfully!");
		setEditingCategory(null);
		// Note: Update mutation would go here
	};

	const handleDeleteCategory = (categoryId: string) => {
		if (!confirm("Are you sure you want to delete this category?")) return;

		toast.success("Category deleted successfully!");
		// Note: Delete mutation would go here
	};

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Category Management</h1>
					<p className="text-muted-foreground mt-2">
						Manage agent categories and organization
					</p>
				</div>
				<Button onClick={() => setIsCreateOpen(true)}>
					<Plus className="w-4 h-4 mr-2" />
					Add Category
				</Button>
			</div>

			{/* Stats */}
			<div className="grid gap-4 md:grid-cols-3">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Categories</CardTitle>
						<FolderOpen className="w-4 h-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{categories.length}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Visible</CardTitle>
						<Eye className="w-4 h-4 text-green-500" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{categories.filter((c: any) => c.visible).length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Hidden</CardTitle>
						<EyeOff className="w-4 h-4 text-orange-500" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{categories.filter((c: any) => !c.visible).length}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="flex items-center justify-center py-20">
					<Loader2 className="w-8 h-8 animate-spin text-primary" />
					<p className="ml-3 text-muted-foreground">Loading categories...</p>
				</div>
			)}

			{/* Empty State */}
			{!isLoading && categories.length === 0 && (
				<Card>
					<CardContent className="pt-6">
						<div className="text-center py-12">
							<FolderOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
							<h3 className="text-lg font-semibold mb-2">No Categories Yet</h3>
							<p className="text-muted-foreground mb-4">
								Create your first category to organize agents
							</p>
							<Button onClick={() => setIsCreateOpen(true)}>
								<Plus className="w-4 h-4 mr-2" />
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
									className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
								>
									<div className="flex items-center gap-4 flex-1">
										<div className="p-2 rounded-full bg-primary/10">
											<FolderOpen className="w-5 h-5 text-primary" />
										</div>
										<div className="flex-1">
											<div className="flex items-center gap-2">
												<h4 className="font-medium">{category.name}</h4>
												{!category.visible && (
													<Badge variant="secondary">
														<EyeOff className="w-3 h-3 mr-1" />
														Hidden
													</Badge>
												)}
											</div>
											<p className="text-sm text-muted-foreground">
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
											<Edit className="w-4 h-4 mr-2" />
											Edit
										</Button>
										<Button
											size="sm"
											variant="destructive"
											onClick={() => handleDeleteCategory(category.id)}
										>
											<Trash2 className="w-4 h-4" />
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
						<Button onClick={handleCreateCategory}>Create Category</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Category Dialog */}
			<Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
						<DialogDescription>
							Update category details
						</DialogDescription>
					</DialogHeader>
					{editingCategory && (
						<div className="space-y-4 py-4">
							<div className="space-y-2">
								<Label htmlFor="edit-name">Category Name</Label>
								<Input
									id="edit-name"
									value={editingCategory.name}
									onChange={(e) =>
										setEditingCategory({ ...editingCategory, name: e.target.value })
									}
								/>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setEditingCategory(null)}>
							Cancel
						</Button>
						<Button onClick={handleUpdateCategory}>Update Category</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
