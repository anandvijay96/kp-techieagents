import { ReactNode, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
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
		<div className="max-w-4xl mx-auto">
			{/* Progress Bar */}
			<div className="mb-8">
				<div className="flex justify-between items-center mb-4">
					<div>
						<h2 className="text-2xl font-bold">
							Step {currentStep + 1} of {steps.length}
						</h2>
						<p className="text-sm text-muted-foreground mt-1">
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
				<div className="w-full bg-secondary rounded-full h-2">
					<div
						className="bg-primary h-2 rounded-full transition-all duration-300"
						style={{ width: `${progress}%` }}
					/>
				</div>

				{/* Step indicators */}
				<div className="flex justify-between mt-4">
					{steps.map((step, index) => (
						<button
							key={step.id}
							type="button"
							onClick={() => index < currentStep && onStepChange(index)}
							disabled={index > currentStep}
							className={cn(
								"flex flex-col items-center gap-2 flex-1 group",
								index <= currentStep ? "cursor-pointer" : "cursor-not-allowed opacity-50"
							)}
						>
							<div
								className={cn(
									"w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
									index < currentStep
										? "bg-primary border-primary text-primary-foreground"
										: index === currentStep
										? "border-primary text-primary"
										: "border-muted-foreground/30 text-muted-foreground"
								)}
							>
								{index < currentStep ? (
									<Check className="w-5 h-5" />
								) : (
									<span className="text-sm font-semibold">{index + 1}</span>
								)}
							</div>
							<span className="text-xs text-center hidden md:block max-w-[100px]">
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
						<h3 className="text-xl font-semibold mb-2">
							{steps[currentStep].title}
						</h3>
						<p className="text-sm text-muted-foreground">
							{steps[currentStep].description}
						</p>
					</div>

					{children}

					{/* Navigation Buttons */}
					<div className="flex justify-between mt-8 pt-6 border-t">
						<Button
							type="button"
							variant="outline"
							onClick={() => onStepChange(currentStep - 1)}
							disabled={!canGoPrevious || isSubmitting}
						>
							<ChevronLeft className="w-4 h-4 mr-2" />
							Previous
						</Button>

						{isLastStep ? (
							<Button
								type="button"
								onClick={onSubmit}
								disabled={!canGoNext || isSubmitting}
							>
								{isSubmitting ? "Submitting..." : "Submit Agent"}
								<Check className="w-4 h-4 ml-2" />
							</Button>
						) : (
							<Button
								type="button"
								onClick={() => onStepChange(currentStep + 1)}
								disabled={!canGoNext || isSubmitting}
							>
								Next
								<ChevronRight className="w-4 h-4 ml-2" />
							</Button>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
