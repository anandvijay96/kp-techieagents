import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckboxFieldProps {
	label: string;
	description?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	onBlur?: () => void;
	error?: string;
}

export function CheckboxField({
	label,
	description,
	checked,
	onChange,
	onBlur,
	error,
}: CheckboxFieldProps) {
	return (
		<div className="flex items-start space-x-3">
			<Checkbox checked={checked} onCheckedChange={onChange} onBlur={onBlur} />
			<div className="space-y-1 leading-none">
				<Label className="cursor-pointer">{label}</Label>
				{description && (
					<p className="text-muted-foreground text-sm">{description}</p>
				)}
				{error && <p className="text-destructive text-sm">{error}</p>}
			</div>
		</div>
	);
}
