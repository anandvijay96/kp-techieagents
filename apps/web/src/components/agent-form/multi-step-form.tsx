import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Step {
	id: number;
	title: string;
	description: string;
}

interface MultiStepFormProps {
	steps: Step[];
	currentStep: number;
	onStepChange: (step: number) => void;
	onSubmit: () => void;
	onSaveDraft: () => void;
	children: ReactNode;
	canGoNext: boolean;
	canGoPrevious: boolean;
	isSubmitting?: boolean;
}

export function MultiStepForm({
	steps,
	currentStep,
	onStepChange,
	onSubmit,
	onSaveDraft,
	children,
	canGoNext,
	canGoPrevious,
	isSubmitting = false,
}: MultiStepFormProps) {
	const isLastStep = currentStep === steps.length - 1;
	const progress = ((currentStep + 1) / steps.length) * 100;

	return (
		<div className="mx-auto max-w-4xl">
			{/* Progress Bar */}
			<div className="mb-8">
				<div className="mb-4 flex items-center justify-between">
					<div>
						<h2 className="font-bold text-2xl">
							Step {currentStep + 1} of {steps.length}
						</h2>
						<p className="mt-1 text-muted-foreground text-sm">
							{steps[currentStep].title}
						</p>
					</div>
					<Button
						variant="outline"
						onClick={onSaveDraft}
						disabled={isSubmitting}
					>
						Save as Draft
					</Button>
				</div>

				{/* Progress bar */}
				<div className="h-2 w-full rounded-full bg-secondary">
					<div
						className="h-2 rounded-full bg-primary transition-all duration-300"
						style={{ width: `${progress}%` }}
					/>
				</div>

				{/* Step indicators */}
				<div className="mt-4 flex justify-between">
					{steps.map((step, index) => (
						<button
							key={step.id}
							type="button"
							onClick={() => index < currentStep && onStepChange(index)}
							disabled={index > currentStep}
							className={cn(
								"group flex flex-1 flex-col items-center gap-2",
								index <= currentStep
									? "cursor-pointer"
									: "cursor-not-allowed opacity-50",
							)}
						>
							<div
								className={cn(
									"flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
									index < currentStep
										? "border-primary bg-primary text-primary-foreground"
										: index === currentStep
											? "border-primary text-primary"
											: "border-muted-foreground/30 text-muted-foreground",
								)}
							>
								{index < currentStep ? (
									<Check className="h-5 w-5" />
								) : (
									<span className="font-semibold text-sm">{index + 1}</span>
								)}
							</div>
							<span className="hidden max-w-[100px] text-center text-xs md:block">
								{step.title}
							</span>
						</button>
					))}
				</div>
			</div>

			{/* Form Content */}
			<Card>
				<CardContent className="pt-6">
					<div className="mb-6">
						<h3 className="mb-2 font-semibold text-xl">
							{steps[currentStep].title}
						</h3>
						<p className="text-muted-foreground text-sm">
							{steps[currentStep].description}
						</p>
					</div>

					{children}

					{/* Navigation Buttons */}
					<div className="mt-8 flex justify-between border-t pt-6">
						<Button
							type="button"
							variant="outline"
							onClick={() => onStepChange(currentStep - 1)}
							disabled={!canGoPrevious || isSubmitting}
						>
							<ChevronLeft className="mr-2 h-4 w-4" />
							Previous
						</Button>

						{isLastStep ? (
							<Button
								type="button"
								onClick={onSubmit}
								disabled={!canGoNext || isSubmitting}
							>
								{isSubmitting ? "Submitting..." : "Submit Agent"}
								<Check className="ml-2 h-4 w-4" />
							</Button>
						) : (
							<Button
								type="button"
								onClick={() => onStepChange(currentStep + 1)}
								disabled={!canGoNext || isSubmitting}
							>
								Next
								<ChevronRight className="ml-2 h-4 w-4" />
							</Button>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
