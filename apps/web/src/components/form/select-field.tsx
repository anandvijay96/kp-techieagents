import { Label } from "@/components/ui/label";

interface SelectFieldProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	error?: string;
	required?: boolean;
	options: { value: string; label: string }[];
	placeholder?: string;
}

export function SelectField({
	label,
	value,
	onChange,
	onBlur,
	error,
	required = false,
	options,
	placeholder = "Select an option",
}: SelectFieldProps) {
	return (
		<div className="space-y-2">
			<Label>
				{label} {required && <span className="text-destructive">*</span>}
			</Label>
			<select
				className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onBlur={onBlur}
			>
				<option value="">{placeholder}</option>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			{error && <p className="text-destructive text-sm">{error}</p>}
		</div>
	);
}
