import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ArrayInputProps {
	label: string;
	placeholder?: string;
	value: string[];
	onChange: (value: string[]) => void;
	onBlur?: () => void;
	error?: string;
	maxItems?: number;
	required?: boolean;
}

export function ArrayInput({
	label,
	placeholder = "Add item...",
	value,
	onChange,
	onBlur,
	error,
	maxItems,
	required = false,
}: ArrayInputProps) {
	const [inputValue, setInputValue] = useState("");

	const handleAdd = () => {
		if (!inputValue.trim()) return;

		if (value.includes(inputValue.trim())) {
			return; // Silently ignore duplicates
		}

		if (maxItems && value.length >= maxItems) {
			return; // Silently ignore when max reached
		}

		onChange([...value, inputValue.trim()]);
		setInputValue("");
	};

	const handleRemove = (item: string) => {
		onChange(value.filter((i) => i !== item));
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleAdd();
		}
	};

	return (
		<div className="space-y-2">
			<Label>
				{label} {required && <span className="text-destructive">*</span>}
			</Label>
			<div className="flex gap-2">
				<Input
					placeholder={placeholder}
					value={inputValue}
					onChange={(e) => setInputValue(e.target.value)}
					onKeyDown={handleKeyDown}
					onBlur={onBlur}
				/>
				<Button type="button" onClick={handleAdd} size="icon">
					<Plus className="h-4 w-4" />
				</Button>
			</div>
			{value.length > 0 && (
				<div className="mt-2 flex flex-wrap gap-2">
					{value.map((item) => (
						<Badge key={item} variant="secondary" className="gap-1">
							{item}
							<button
								type="button"
								onClick={() => handleRemove(item)}
								className="rounded-full p-0.5 hover:bg-destructive/20"
							>
								<X className="h-3 w-3" />
							</button>
						</Badge>
					))}
				</div>
			)}
			{maxItems && (
				<p className="text-muted-foreground text-xs">
					{value.length}/{maxItems} items
				</p>
			)}
			{error && <p className="text-destructive text-sm">{error}</p>}
		</div>
	);
}
