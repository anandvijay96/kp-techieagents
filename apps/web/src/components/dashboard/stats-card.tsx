import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsCardProps {
	title: string;
	value: string | number;
	icon: LucideIcon;
	description?: string;
	trend?: {
		value: number;
		isPositive: boolean;
	};
	delay?: number;
}

export function StatsCard({
	title,
	value,
	icon: Icon,
	description,
	trend,
	delay = 0,
}: StatsCardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay }}
		>
			<Card className="transition-shadow hover:shadow-lg">
				<CardHeader className="flex flex-row items-center justify-between pb-2">
					<CardTitle className="font-medium text-muted-foreground text-sm">
						{title}
					</CardTitle>
					<Icon className="h-4 w-4 text-muted-foreground" />
				</CardHeader>
				<CardContent>
					<div className="font-bold text-2xl">{value}</div>
					{description && (
						<p className="mt-1 text-muted-foreground text-xs">{description}</p>
					)}
					{trend && (
						<div
							className={`mt-2 flex items-center gap-1 text-xs ${trend.isPositive ? "text-green-600" : "text-red-600"}`}
						>
							<span>{trend.isPositive ? "↑" : "↓"}</span>
							<span>{Math.abs(trend.value)}%</span>
							<span className="text-muted-foreground">from last week</span>
						</div>
					)}
				</CardContent>
			</Card>
		</motion.div>
	);
}
