import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	Briefcase,
	Calendar,
	CheckCircle,
	Loader2,
	Mail,
	Shield,
	Users,
	Wrench,
	XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/users")({
	component: UserManagementPage,
});

const roleIcons = {
	ADMIN: Shield,
	ENGINEER: Wrench,
	ENTERPRISE: Briefcase,
};

const roleColors = {
	ADMIN: "text-red-500",
	ENGINEER: "text-blue-500",
	ENTERPRISE: "text-green-500",
};

function UserManagementPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [selectedRole, setSelectedRole] = useState<Record<string, string>>({});

	// Fetch all users
	const usersQuery = useQuery({
		...trpc.admin.getAllUsers.queryOptions(),
		refetchInterval: 30000,
	});

	// Update user role mutation
	const updateRoleMutation = useMutation({
		mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
			return await trpc.admin.updateUserRole.mutate({
				userId,
				role: role as "ENGINEER" | "ENTERPRISE" | "ADMIN",
			});
		},
		onSuccess: () => {
			toast.success("User role updated successfully!");
			queryClient.invalidateQueries({ queryKey: ["admin", "getAllUsers"] });
		},
		onError: (error: any) => {
			toast.error(error?.message || "Failed to update user role");
		},
	});

	const users = usersQuery.data || [];
	const isLoading = usersQuery.isLoading;

	const handleRoleChange = (userId: string, newRole: string) => {
		setSelectedRole({ ...selectedRole, [userId]: newRole });
		updateRoleMutation.mutate({ userId, role: newRole });
	};

	// Calculate stats
	const stats = {
		total: users.length,
		admins: users.filter((u: any) => u.role === "ADMIN").length,
		engineers: users.filter((u: any) => u.role === "ENGINEER").length,
		enterprises: users.filter((u: any) => u.role === "ENTERPRISE").length,
	};

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div>
				<h1 className="font-bold text-3xl tracking-tight">User Management</h1>
				<p className="mt-2 text-muted-foreground">
					Manage user roles and permissions
				</p>
			</div>

			{/* Stats */}
			<div className="grid gap-4 md:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Total Users</CardTitle>
						<Users className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{stats.total}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Admins</CardTitle>
						<Shield className="h-4 w-4 text-red-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{stats.admins}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Engineers</CardTitle>
						<Wrench className="h-4 w-4 text-blue-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{stats.engineers}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="font-medium text-sm">Enterprises</CardTitle>
						<Briefcase className="h-4 w-4 text-green-500" />
					</CardHeader>
					<CardContent>
						<div className="font-bold text-2xl">{stats.enterprises}</div>
					</CardContent>
				</Card>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="flex items-center justify-center py-20">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
					<p className="ml-3 text-muted-foreground">Loading users...</p>
				</div>
			)}

			{/* Users Table */}
			{!isLoading && (
				<Card>
					<CardHeader>
						<CardTitle>All Users</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{users.map((user: any) => {
								const RoleIcon =
									roleIcons[user.role as keyof typeof roleIcons] || Users;
								const roleColor =
									roleColors[user.role as keyof typeof roleColors] ||
									"text-gray-500";

								return (
									<div
										key={user.id}
										className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent/50"
									>
										<div className="flex flex-1 items-center gap-4">
											<div className={"rounded-full bg-accent p-2"}>
												<RoleIcon className={`h-5 w-5 ${roleColor}`} />
											</div>
											<div className="min-w-0 flex-1">
												<div className="flex items-center gap-2">
													<h4 className="truncate font-medium">{user.name}</h4>
													{user.emailVerified && (
														<CheckCircle className="h-4 w-4 text-green-500" />
													)}
													{!user.emailVerified && (
														<XCircle className="h-4 w-4 text-red-500" />
													)}
												</div>
												<div className="flex items-center gap-4 text-muted-foreground text-sm">
													<div className="flex items-center gap-1">
														<Mail className="h-3 w-3" />
														<span className="truncate">{user.email}</span>
													</div>
													<div className="flex items-center gap-1">
														<Calendar className="h-3 w-3" />
														<span>
															{new Date(user.createdAt).toLocaleDateString()}
														</span>
													</div>
												</div>
											</div>
										</div>
										<div className="flex items-center gap-3">
											<Badge
												variant={
													user.role === "ADMIN" ? "destructive" : "secondary"
												}
											>
												{user.role}
											</Badge>
											<Select
												value={selectedRole[user.id] || user.role}
												onValueChange={(value) =>
													handleRoleChange(user.id, value)
												}
												disabled={updateRoleMutation.isPending}
											>
												<SelectTrigger className="w-[140px]">
													<SelectValue placeholder="Change role" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="ENGINEER">Engineer</SelectItem>
													<SelectItem value="ENTERPRISE">Enterprise</SelectItem>
													<SelectItem value="ADMIN">Admin</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>
								);
							})}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
