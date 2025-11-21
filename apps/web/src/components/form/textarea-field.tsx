import { Label } from "@/components/ui/label";

interface TextareaFieldProps {
	label: string;
	placeholder?: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	error?: string;
	required?: boolean;
	rows?: number;
	maxLength?: number;
	showCounter?: boolean;
}

export function TextareaField({
	label,
	placeholder,
	value,
	onChange,
	onBlur,
	error,
	required = false,
	rows = 4,
	maxLength,
	showCounter = false,
}: TextareaFieldProps) {
	return (
		<div className="space-y-2">
			<Label>
				{label} {required && <span className="text-destructive">*</span>}
			</Label>
			<textarea
				className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				placeholder={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onBlur={onBlur}
				rows={rows}
				maxLength={maxLength}
			/>
			{showCounter && maxLength && (
				<p className="text-muted-foreground text-xs">
					{value.length}/{maxLength} characters
				</p>
			)}
			{error && <p className="text-destructive text-sm">{error}</p>}
		</div>
	);
}
