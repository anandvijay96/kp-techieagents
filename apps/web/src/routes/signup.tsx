import { createFileRoute } from "@tanstack/react-router";
import { Navigation } from "@/components/navigation";
import SignUpForm from "@/components/sign-up-form";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/signup")({
	component: RouteComponent,
	beforeLoad: async () => {
		const session = await getUser();
		return { session };
	},
});

function RouteComponent() {
	const { session } = Route.useRouteContext();

	return (
		<div className="min-h-screen bg-background">
			<Navigation
				variant="landing"
				user={
					session
						? {
								name: session.user.name,
								email: session.user.email,
								role: (session.user as any).role as
									| "ENGINEER"
									| "ENTERPRISE"
									| "ADMIN",
							}
						: undefined
				}
			/>
			<div className="container mx-auto flex min-h-screen items-center justify-center px-4 pt-24 pb-12">
				<div className="w-full max-w-md">
					<SignUpForm />
				</div>
			</div>
		</div>
	);
}
