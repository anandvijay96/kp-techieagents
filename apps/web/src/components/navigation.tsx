import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Rocket, Settings } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "./theme-toggle";

interface NavigationProps {
	variant?: "landing" | "authenticated";
	user?: {
		name?: string | null;
		email?: string | null;
		role?: "ENGINEER" | "ENTERPRISE" | "ADMIN";
	} | null;
}

export function Navigation({ variant = "landing", user }: NavigationProps) {
	const handleSignOut = async () => {
		try {
			await authClient.signOut();
			window.location.href = "/";
		} catch (err) {
			console.error("Sign out error:", err);
		}
	};

	return (
		<nav className="fixed top-0 z-50 w-full border-border border-b bg-background/80 backdrop-blur-md">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div className="flex h-16 items-center justify-between">
					{/* Logo */}
					<Link to="/" className="flex items-center gap-2">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
							<Rocket className="h-5 w-5 text-primary-foreground" />
						</div>
						<span className="font-bold text-foreground text-xl">
							TechieAgents
						</span>
					</Link>

					{/* Center Links - Only on landing */}
					{variant === "landing" && (
						<div className="hidden items-center gap-8 md:flex">
							<Link
								to="/agents"
								className="text-muted-foreground transition hover:text-foreground"
							>
								Browse Agents
							</Link>
							<a
								href="#features"
								className="text-muted-foreground transition hover:text-foreground"
							>
								Features
							</a>
							<a
								href="#pricing"
								className="text-muted-foreground transition hover:text-foreground"
							>
								Pricing
							</a>
						</div>
					)}

					{/* Right Side */}
					<div className="flex items-center gap-4">
						<ThemeToggle />

						{user ? (
							<>
								<Link
									to="/agents"
									className="hidden text-muted-foreground text-sm transition hover:text-foreground md:inline"
								>
									Browse
								</Link>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button
											variant="ghost"
											className="relative h-10 w-10 rounded-full"
										>
											<Avatar className="h-10 w-10">
												<AvatarFallback className="bg-primary/10 text-primary">
													{user.name?.substring(0, 2).toUpperCase() ||
														user.email?.substring(0, 2).toUpperCase() ||
														"U"}
												</AvatarFallback>
											</Avatar>
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="w-56" align="end">
										<DropdownMenuLabel>
											<div className="flex flex-col space-y-1">
												<p className="font-medium text-sm leading-none">
													{user.name || "User"}
												</p>
												<p className="text-muted-foreground text-xs leading-none">
													{user.email}
												</p>
												<p className="text-muted-foreground text-xs leading-none">
													Role: {user.role}
												</p>
											</div>
										</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuItem asChild>
											<Link
												to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
												className="cursor-pointer"
											>
												<LayoutDashboard className="mr-2 h-4 w-4" />
												<span>
													{user.role === "ADMIN"
														? "Admin Dashboard"
														: "Dashboard"}
												</span>
											</Link>
										</DropdownMenuItem>
										{user.role === "ENGINEER" && (
											<DropdownMenuItem asChild>
												<Link to="/dashboard/agents" className="cursor-pointer">
													<Rocket className="mr-2 h-4 w-4" />
													<span>My Agents</span>
												</Link>
											</DropdownMenuItem>
										)}
										<DropdownMenuItem asChild>
											<Link to="/settings" className="cursor-pointer">
												<Settings className="mr-2 h-4 w-4" />
												<span>Settings</span>
											</Link>
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem
											onClick={handleSignOut}
											className="cursor-pointer text-destructive"
										>
											<LogOut className="mr-2 h-4 w-4" />
											<span>Sign Out</span>
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</>
						) : (
							<>
								<Link
									to="/login"
									className="text-muted-foreground text-sm transition hover:text-foreground"
								>
									Login
								</Link>
								<Button asChild className="h-10">
									<Link to="/signup">Sign Up</Link>
								</Button>
							</>
						)}
					</div>
				</div>
			</div>
		</nav>
	);
}
