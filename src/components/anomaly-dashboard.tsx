"use client";

import { useState, useTransition, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FileJson,
  Loader2,
  Lightbulb,
  Upload,
  TriangleAlert,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { interpretJsonAlerts } from "@/ai/flows/interpret-json-alerts";

type Status = "idle" | "processing" | "success" | "error";

const sampleAlert = {
  timestamp: "2024-07-29T10:45:12Z",
  anomaly_id: "a7b3c9d8",
  source_ip: "192.168.1.105",
  metric: "cpu_utilization",
  value: 98.5,
  expected_range: [5.0, 75.0],
  severity: "critical",
  description:
    "CPU utilization has spiked to a critical level, indicating potential system overload or a runaway process.",
};

const formSchema = z.object({
    csvFile: z
        .any()
        .refine(
            (files) => typeof window === 'undefined' || (files instanceof FileList && files.length > 0),
            "A CSV file is required."
        )
        .refine(
            (files) => typeof window === 'undefined' || (files instanceof FileList && files?.[0]?.type === "text/csv"),
            "File must be a CSV."
        )
        .refine(
            (files) => typeof window === 'undefined' || (files instanceof FileList && files?.[0]?.size <= 5 * 1024 * 1024),
            `File size must be less than 5MB.`
        ),
});

export function AnomalyDashboard() {
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [originalAlert, setOriginalAlert] = useState<string | null>(null);
  const [interpretedAlert, setInterpretedAlert] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPending, startTransition] = useTransition();

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      csvFile: undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const file = values.csvFile[0];
    setFileName(file.name);
    setStatus("processing");
    setError(null);
    setProgress(0);

    // Simulate upload and processing
    const processingTime = 3000; // 3 seconds
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          return prev;
        }
        return prev + 5;
      });
    }, processingTime / 20);

    startTransition(() => {
      setTimeout(async () => {
        clearInterval(interval);
        setProgress(100);
        try {
          // In a real app, you would send the file to your backend here.
          // The backend would run the Python model and return a JSON alert.
          // We are simulating this and using the GenAI flow to interpret the result.
          const rawJsonAlert = JSON.stringify(sampleAlert, null, 2);
          setOriginalAlert(rawJsonAlert);

          const result = await interpretJsonAlerts({
            jsonAlert: rawJsonAlert,
          });

          setInterpretedAlert(result.humanReadableAlert);
          setStatus("success");
        } catch (e) {
          console.error(e);
          const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
          setError(errorMessage);
          setStatus("error");
          toast({
            variant: "destructive",
            title: "Processing Failed",
            description: errorMessage,
          });
        }
      }, processingTime);
    });
  };

  const handleReset = () => {
    form.reset();
    setStatus("idle");
    setFileName(null);
    setOriginalAlert(null);
    setInterpretedAlert(null);
    setError(null);
    setProgress(0);
  };

  const renderContent = () => {
    switch (status) {
      case "processing":
        return (
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing...
              </CardTitle>
              <CardDescription>
                Analyzing anomalies in <strong>{fileName}</strong>. This may take a moment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="w-full" />
              <p className="text-center text-sm text-muted-foreground mt-2">
                Running anomaly detection model...
              </p>
            </CardContent>
          </Card>
        );
      case "success":
        return (
          <div className="w-full space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight">Detection Complete</h2>
              <p className="text-muted-foreground">An anomaly was detected in <strong>{fileName}</strong>.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileJson className="h-5 w-5" />
                    Raw JSON Alert
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
                    <code>{originalAlert}</code>
                  </pre>
                </CardContent>
              </Card>
              <Card className="border-primary/50 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary">
                    <Lightbulb className="h-5 w-5" />
                    Interpreted Alert
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-destructive mt-1">
                      <TriangleAlert className="h-5 w-5" />
                    </span>
                    <p className="text-sm text-foreground">
                      {interpretedAlert}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="text-center">
              <Button onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Analyze Another File
              </Button>
            </div>
          </div>
        );
      case "error":
        return (
          <div className="w-full max-w-lg space-y-4">
            <Alert variant="destructive">
              <TriangleAlert className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>
                {error || "An unexpected error occurred. Please try again."}
              </AlertDescription>
            </Alert>
            <Button onClick={handleReset} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        );
      case "idle":
      default:
        return (
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Start Anomaly Detection</CardTitle>
              <CardDescription>
                Upload your CSV file to begin the analysis. The system will process the data and alert you to any detected anomalies.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="csvFile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CSV File</FormLabel>
                        <FormControl>
                          <Input
                            type="file"
                            accept=".csv"
                            onChange={(e) => field.onChange(e.target.files)}
                            className="text-muted-foreground file:text-foreground"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={isPending}>
                    {isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload and Analyze
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 flex items-center justify-center flex-1">
      {renderContent()}
    </div>
  );
}
