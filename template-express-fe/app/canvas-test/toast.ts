import { toast as sonnerToast } from "@/hooks/use-toast";

interface ToastOptions {
  description: string;
  variant?: "default" | "destructive";
  duration?: number;
}

export const toast = ({ description, variant = "default", duration = 2000 }: ToastOptions) => {
  sonnerToast({
    description,
    variant,
    duration,
  });
};
