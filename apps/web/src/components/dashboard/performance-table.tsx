import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Edit, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

interface PerformanceData {
	id: string;
	name: string;
	published: boolean;
	downloads: number;
	views: number;
	conversionRate: number;
	updatedAt: string;
}

interface PerformanceTableProps {
	data: PerformanceData[];
}

export function PerformanceTable({ data }: PerformanceTableProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: 0.3 }}
		>
			<Card>
				<CardHeader>
					<CardTitle>Agent Performance</CardTitle>
					<CardDescription>
						Track how your agents are performing
					</CardDescription>
				</CardHeader>
				<CardContent>
					{data.length === 0 ? (
						<div className="py-8 text-center text-muted-foreground">
							<p>No agents yet</p>
							<Button asChild className="mt-4">
								<Link to="/dashboard/agents/new">Create Your First Agent</Link>
							</Button>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full">
								<thead>
									<tr className="border-b">
										<th className="px-4 py-3 text-left font-medium">
											Agent Name
										</th>
										<th className="px-4 py-3 text-left font-medium">Status</th>
										<th className="px-4 py-3 text-right font-medium">
											Downloads
										</th>
										<th className="px-4 py-3 text-right font-medium">Views</th>
										<th className="px-4 py-3 text-right font-medium">
											Conversion
										</th>
										<th className="px-4 py-3 text-right font-medium">
											Last Updated
										</th>
										<th className="px-4 py-3 text-right font-medium">
											Actions
										</th>
									</tr>
								</thead>
								<tbody>
									{data.map((agent, index) => (
										<motion.tr
											key={agent.id}
											initial={{ opacity: 0, x: -20 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ delay: 0.4 + index * 0.05 }}
											className="border-b transition-colors hover:bg-muted/50"
										>
											<td className="px-4 py-3 font-medium">{agent.name}</td>
											<td className="px-4 py-3">
												<Badge
													variant={agent.published ? "default" : "secondary"}
												>
													{agent.published ? "Published" : "Draft"}
												</Badge>
											</td>
											<td className="px-4 py-3 text-right font-mono">
												{agent.downloads}
											</td>
											<td className="px-4 py-3 text-right font-mono">
												{agent.views}
											</td>
											<td className="px-4 py-3 text-right">
												<div className="flex items-center justify-end gap-1">
													{agent.conversionRate > 10 ? (
														<TrendingUp className="h-3 w-3 text-green-600" />
													) : agent.conversionRate > 0 ? (
														<TrendingDown className="h-3 w-3 text-yellow-600" />
													) : null}
													<span className="font-mono">
														{agent.conversionRate}%
													</span>
												</div>
											</td>
											<td className="px-4 py-3 text-right text-muted-foreground text-sm">
												{new Date(agent.updatedAt).toLocaleDateString()}
											</td>
											<td className="px-4 py-3 text-right">
												<Button variant="ghost" size="sm" asChild>
													<Link
														to="/dashboard/agents/edit/$id"
														params={{ id: agent.id }}
													>
														<Edit className="h-4 w-4" />
													</Link>
												</Button>
											</td>
										</motion.tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</CardContent>
			</Card>
		</motion.div>
	);
}
