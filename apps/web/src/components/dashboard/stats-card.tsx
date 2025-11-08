import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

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

export function StatsCard({ title, value, icon: Icon, description, trend, delay = 0 }: StatsCardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay }}
		>
			<Card className="hover:shadow-lg transition-shadow">
				<CardHeader className="flex flex-row items-center justify-between pb-2">
					<CardTitle className="text-sm font-medium text-muted-foreground">
						{title}
					</CardTitle>
					<Icon className="w-4 h-4 text-muted-foreground" />
				</CardHeader>
				<CardContent>
					<div className="text-2xl font-bold">{value}</div>
					{description && (
						<p className="text-xs text-muted-foreground mt-1">{description}</p>
					)}
					{trend && (
						<div className={`text-xs mt-2 flex items-center gap-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
							<span>{trend.isPositive ? '↑' : '↓'}</span>
							<span>{Math.abs(trend.value)}%</span>
							<span className="text-muted-foreground">from last week</span>
						</div>
					)}
				</CardContent>
			</Card>
		</motion.div>
	);
}
