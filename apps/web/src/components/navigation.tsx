import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Rocket, User, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";

interface NavigationProps {
	variant?: "landing" | "authenticated";
	user?: {
		name?: string | null;
		email?: string | null;
		role?: "ENGINEER" | "ENTERPRISE";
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
		<nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex items-center justify-between h-16">
					{/* Logo */}
					<Link to="/" className="flex items-center gap-2">
						<div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
							<Rocket className="w-5 h-5 text-primary-foreground" />
						</div>
						<span className="text-xl font-bold text-foreground">
							TechieAgents
						</span>
					</Link>

					{/* Center Links - Only on landing */}
					{variant === "landing" && (
						<div className="hidden md:flex items-center gap-8">
							<Link
								to="/agents"
								className="text-muted-foreground hover:text-foreground transition"
							>
								Browse Agents
							</Link>
							<a
								href="#features"
								className="text-muted-foreground hover:text-foreground transition"
							>
								Features
							</a>
							<a
								href="#pricing"
								className="text-muted-foreground hover:text-foreground transition"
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
									className="hidden md:inline text-sm text-muted-foreground hover:text-foreground transition"
								>
									Browse
								</Link>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button variant="ghost" className="relative h-10 w-10 rounded-full">
											<Avatar className="h-10 w-10">
												<AvatarFallback className="bg-primary/10 text-primary">
													{user.name?.substring(0, 2).toUpperCase() || user.email?.substring(0, 2).toUpperCase() || "U"}
												</AvatarFallback>
											</Avatar>
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="w-56" align="end">
										<DropdownMenuLabel>
											<div className="flex flex-col space-y-1">
												<p className="text-sm font-medium leading-none">{user.name || "User"}</p>
												<p className="text-xs leading-none text-muted-foreground">{user.email}</p>
												<p className="text-xs leading-none text-muted-foreground">Role: {user.role}</p>
											</div>
										</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuItem asChild>
											<Link to="/dashboard" className="cursor-pointer">
												<LayoutDashboard className="mr-2 h-4 w-4" />
												<span>Dashboard</span>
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
										<DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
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
									className="text-sm text-muted-foreground hover:text-foreground transition"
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
