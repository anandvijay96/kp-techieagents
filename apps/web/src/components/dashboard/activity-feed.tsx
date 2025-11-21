import { motion } from "framer-motion";
import { Download, Eye } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

interface ActivityItem {
	agentName: string;
	downloadedAt: string;
	userId: string | null;
}

interface ActivityFeedProps {
	activities: ActivityItem[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
	const formatTimeAgo = (dateString: string) => {
		const date = new Date(dateString);
		const now = new Date();
		const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

		if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
		if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
		if (diffInSeconds < 86400)
			return `${Math.floor(diffInSeconds / 3600)}h ago`;
		return `${Math.floor(diffInSeconds / 86400)}d ago`;
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: 0.4 }}
		>
			<Card>
				<CardHeader>
					<CardTitle>Recent Activity</CardTitle>
					<CardDescription>Latest downloads of your agents</CardDescription>
				</CardHeader>
				<CardContent>
					{activities.length === 0 ? (
						<div className="py-8 text-center text-muted-foreground">
							<Eye className="mx-auto mb-2 h-12 w-12 opacity-50" />
							<p>No activity yet</p>
						</div>
					) : (
						<div className="space-y-4">
							{activities.map((activity, index) => (
								<motion.div
									key={`${activity.agentName}-${activity.downloadedAt}-${index}`}
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ delay: 0.5 + index * 0.05 }}
									className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50"
								>
									<div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
										<Download className="h-4 w-4 text-primary" />
									</div>
									<div className="min-w-0 flex-1">
										<p className="font-medium text-sm">
											<span className="font-bold">{activity.agentName}</span>{" "}
											was downloaded
										</p>
										<p className="text-muted-foreground text-xs">
											{activity.userId
												? `User: ${activity.userId.substring(0, 8)}...`
												: "Anonymous user"}
										</p>
									</div>
									<span className="whitespace-nowrap text-muted-foreground text-xs">
										{formatTimeAgo(activity.downloadedAt)}
									</span>
								</motion.div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</motion.div>
	);
}
