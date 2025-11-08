import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";
import { useState } from "react";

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
					<Plus className="w-4 h-4" />
				</Button>
			</div>
			{value.length > 0 && (
				<div className="flex flex-wrap gap-2 mt-2">
					{value.map((item) => (
						<Badge key={item} variant="secondary" className="gap-1">
							{item}
							<button
								type="button"
								onClick={() => handleRemove(item)}
								className="hover:bg-destructive/20 rounded-full p-0.5"
							>
								<X className="w-3 h-3" />
							</button>
						</Badge>
					))}
				</div>
			)}
			{maxItems && (
				<p className="text-xs text-muted-foreground">
					{value.length}/{maxItems} items
				</p>
			)}
			{error && <p className="text-sm text-destructive">{error}</p>}
		</div>
	);
}
