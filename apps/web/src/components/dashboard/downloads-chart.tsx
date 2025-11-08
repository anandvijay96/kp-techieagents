import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

interface DownloadsChartProps {
	data: Array<{ date: string; count: number }>;
}

export function DownloadsChart({ data }: DownloadsChartProps) {
	// Find max value for scaling
	const maxCount = Math.max(...data.map(d => d.count), 1);

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: 0.2 }}
		>
			<Card>
				<CardHeader>
					<CardTitle>Downloads Over Time</CardTitle>
					<CardDescription>Last 30 days download activity</CardDescription>
				</CardHeader>
				<CardContent>
					{data.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							No download data available yet
						</div>
					) : (
						<div className="space-y-4">
							{/* Simple bar chart */}
							<div className="flex items-end justify-between h-48 gap-1">
								{data.map((item, index) => (
									<motion.div
										key={item.date}
										initial={{ height: 0 }}
										animate={{ height: `${(item.count / maxCount) * 100}%` }}
										transition={{ delay: 0.3 + index * 0.02, duration: 0.5 }}
										className="flex-1 bg-primary/20 hover:bg-primary/40 transition-colors rounded-t relative group"
										title={`${item.date}: ${item.count} downloads`}
									>
										<div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground px-2 py-1 rounded text-xs whitespace-nowrap">
											{item.count}
										</div>
									</motion.div>
								))}
							</div>
							
							{/* X-axis labels (show first, middle, last date) */}
							<div className="flex justify-between text-xs text-muted-foreground">
								<span>{data[0]?.date}</span>
								<span>{data[Math.floor(data.length / 2)]?.date}</span>
								<span>{data[data.length - 1]?.date}</span>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</motion.div>
	);
}
