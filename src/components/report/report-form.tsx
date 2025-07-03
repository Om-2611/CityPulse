
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  eventType: z.enum(["traffic", "civic-issue", "public-event", "other"], {
    required_error: "You need to select an event type.",
  }),
  media: z.any().optional(),
  location: z.string().min(3, "Please provide a location"),
});

export function ReportForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      location: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    console.log(values);
    
    await new Promise(resolve => setTimeout(resolve, 2000));

    toast({
      title: t("reportSubmitted"),
      description: t("reportSubmittedDesc"),
    });
    form.reset();
    setIsSubmitting(false);
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
            <CardTitle className="font-headline">{t("reportAnIssue")}</CardTitle>
            <CardDescription>{t("reportAnIssueDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{t("description")}</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder={t("descriptionPlaceholder")}
                        {...field}
                        rows={5}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="eventType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{t("eventType")}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder={t("eventTypePlaceholder")} />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="traffic">{t("traffic")}</SelectItem>
                        <SelectItem value="civic-issue">{t("civicIssue")}</SelectItem>
                        <SelectItem value="public-event">{t("publicEvent")}</SelectItem>
                        <SelectItem value="other">{t("other")}</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{t("location")}</FormLabel>
                    <FormControl>
                        <Input placeholder={t("locationPlaceholder")} {...field} />
                    </FormControl>
                    <FormDescription>
                        {t("locationDesc")}
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="media"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{t("uploadMedia")}</FormLabel>
                    <FormControl>
                        <Input type="file" onChange={(e) => field.onChange(e.target.files)} />
                    </FormControl>
                    <FormDescription>
                        {t("uploadMediaDesc")}
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("submitting")}
                    </>
                  ) : (
                    <>
                      {t("submitReport")} <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
            </form>
            </Form>
        </CardContent>
    </Card>
  );
}
