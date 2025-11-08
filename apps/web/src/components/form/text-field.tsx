import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TextFieldProps {
	label: string;
	placeholder?: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	error?: string;
	required?: boolean;
	type?: "text" | "email" | "url" | "number";
	maxLength?: number;
	showCounter?: boolean;
}

export function TextField({
	label,
	placeholder,
	value,
	onChange,
	onBlur,
	error,
	required = false,
	type = "text",
	maxLength,
	showCounter = false,
}: TextFieldProps) {
	return (
		<div className="space-y-2">
			<Label>
				{label} {required && <span className="text-destructive">*</span>}
			</Label>
			<Input
				type={type}
				placeholder={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onBlur={onBlur}
				maxLength={maxLength}
			/>
			{showCounter && maxLength && (
				<p className="text-xs text-muted-foreground">
					{value.length}/{maxLength} characters
				</p>
			)}
			{error && <p className="text-sm text-destructive">{error}</p>}
		</div>
	);
}
