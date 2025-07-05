
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ArrowRight, Loader2, CheckCircle2, AlertTriangle, Image as ImageIcon, Mic, Clapperboard, Trash2 } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { v4 as uuidv4 } from 'uuid';
import wav from 'wav';

import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyzeUserReport, AnalyzeUserReportOutput } from "@/ai/flows/analyze-user-report";
import { transcribeAudio } from "@/ai/flows/transcribe-audio";

const formSchema = z.object({
  description: z.string().optional(),
  eventType: z.enum(["Traffic", "Civic Issue", "Public Event", "Other"], {
    required_error: "You need to select an event type.",
  }),
  location: z.string().min(3, "Please provide a location"),
});

type SubmissionType = "text" | "image" | "audio";

export interface UserReport {
    id: string;
    timestamp: string;
    submissionType: SubmissionType;
    formData: {
        location: string;
        eventType: string;
        description?: string;
        media?: string; // data URI for image or audio
    };
    analysis?: AnalyzeUserReportOutput;
    status: 'pending' | 'approved' | 'rejected';
}

type AnalysisState = 'idle' | 'loading' | 'success' | 'error';

export function ReportForm() {
  const { toast } = useToast();
  const { t, languageName } = useLanguage();
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
  const [analysisResult, setAnalysisResult] = useState<AnalyzeUserReportOutput | null>(null);
  
  const [submissionType, setSubmissionType] = useState<SubmissionType>('text');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'recorded' | 'denied'>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      location: "",
    },
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setRecordingStatus('recording');
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
            setAudioBlob(blob);
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
            setRecordingStatus('recorded');
            audioChunksRef.current = [];
        };
        mediaRecorderRef.current.start();
    } catch (err) {
        console.error("Error accessing microphone:", err);
        setRecordingStatus('denied');
        toast({
            title: t('micAccessDeniedTitle'),
            description: t('micAccessDeniedDesc'),
            variant: 'destructive',
        });
    }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && recordingStatus === 'recording') {
          mediaRecorderRef.current.stop();
      }
  };
  
  const resetAudio = () => {
      setAudioUrl(null);
      setAudioBlob(null);
      setRecordingStatus('idle');
  }

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const blobToDataUri = (blob: Blob): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
      });
  }

  const saveReportToLocalStorage = (report: UserReport) => {
    const existingReports: UserReport[] = JSON.parse(localStorage.getItem('citysense_user_reports') || '[]');
    existingReports.unshift(report); // Add to the beginning
    localStorage.setItem('citysense_user_reports', JSON.stringify(existingReports));
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setAnalysisState('loading');
    setAnalysisResult(null);

    const reportId = uuidv4();
    let reportText = values.description;
    let mediaDataUri: string | undefined = undefined;

    const newReport: UserReport = {
        id: reportId,
        timestamp: new Date().toISOString(),
        submissionType,
        formData: {
            location: values.location,
            eventType: values.eventType,
            description: values.description,
        },
        status: 'pending'
    };

    try {
        if (submissionType === 'image' && imageFile) {
            mediaDataUri = await fileToDataUri(imageFile);
            newReport.formData.media = mediaDataUri;
        } else if (submissionType === 'audio' && audioBlob) {
            const audioDataUri = await blobToDataUri(audioBlob);
            newReport.formData.media = audioDataUri;
            
            const transcriptionResult = await transcribeAudio({ audioDataUri, language: languageName });
            reportText = transcriptionResult.transcript;
            newReport.formData.description = reportText; // Add transcript to the report
        }

        if (!reportText && !mediaDataUri) {
            toast({ title: t('error'), description: t('noContentToAnalyze'), variant: 'destructive' });
            setAnalysisState('error');
            return;
        }

        const analysis = await analyzeUserReport({
            reportText: reportText,
            imageDataUri: mediaDataUri,
            location: values.location,
            language: languageName,
        });

        setAnalysisResult(analysis);
        setAnalysisState('success');
        
        newReport.analysis = analysis;
        saveReportToLocalStorage(newReport);
        
        toast({ title: t('reportSubmitted'), description: t('reportSubmittedDesc') });
        form.reset();
        setImagePreview(null);
        setImageFile(null);
        resetAudio();
    } catch (error) {
        console.error("Analysis failed:", error);
        setAnalysisState('error');
        saveReportToLocalStorage(newReport); // Save even if analysis fails
        toast({ title: t('analysisFailed'), description: t('analysisFailedDesc'), variant: 'destructive' });
    }
  }

  const resetForm = () => {
    setAnalysisState('idle');
    setAnalysisResult(null);
  }

  if (analysisState === 'loading' || analysisState === 'success' || analysisState === 'error') {
    return (
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">{t('analysisInProgress')}</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          {analysisState === 'loading' && (
            <>
              <Loader2 className="h-16 w-16 mx-auto animate-spin text-primary" />
              <p className="text-muted-foreground">{t('analyzingReport')}</p>
            </>
          )}
          {analysisState === 'success' && analysisResult && (
            <div className="space-y-4 text-left">
              <div className="flex items-center gap-3 bg-green-100 dark:bg-green-900/30 p-4 rounded-lg">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                <div>
                  <h3 className="font-bold text-lg">{t('analysisComplete')}</h3>
                  <p className="text-sm text-muted-foreground">{t('analysisCompleteDesc')}</p>
                </div>
              </div>
              <Card>
                <CardContent className="pt-6 space-y-3">
                    <p><strong>{t('aiGeneratedHeadline')}:</strong> {analysisResult.headline}</p>
                    <p><strong>{t('aiSummary')}:</strong> {analysisResult.summary}</p>
                    <p><strong>{t('aiCategory')}:</strong> {analysisResult.category}</p>
                    <p><strong>{t('aiPlausibility')}:</strong> {analysisResult.isPlausible ? t('plausible') : t('implausible')} - {analysisResult.plausibilityReasoning}</p>
                </CardContent>
              </Card>
              <Button onClick={resetForm} className="w-full">{t('submitAnotherReport')}</Button>
            </div>
          )}
          {analysisState === 'error' && (
             <div className="space-y-4 text-left">
              <div className="flex items-center gap-3 bg-destructive/10 p-4 rounded-lg">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                  <h3 className="font-bold text-lg">{t('analysisFailed')}</h3>
                  <p className="text-sm text-muted-foreground">{t('analysisFailedDescAdmin')}</p>
                </div>
              </div>
              <Button onClick={resetForm} className="w-full">{t('tryAgain')}</Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">{t("reportAnIssue")}</CardTitle>
        <CardDescription>{t("reportAnIssueDescV2")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Tabs defaultValue="text" className="w-full" onValueChange={(v) => setSubmissionType(v as SubmissionType)}>
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="text"><Clapperboard className="mr-2 h-4 w-4"/>{t('write')}</TabsTrigger>
                    <TabsTrigger value="image"><ImageIcon className="mr-2 h-4 w-4"/>{t('uploadPhoto')}</TabsTrigger>
                    <TabsTrigger value="audio"><Mic className="mr-2 h-4 w-4"/>{t('recordAudio')}</TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-6">
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>{t("description")}</FormLabel>
                            <FormControl>
                                <Textarea placeholder={t("descriptionPlaceholder")} {...field} rows={5} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </TabsContent>
                <TabsContent value="image" className="mt-6">
                    <FormField
                        control={form.control}
                        name="media"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>{t("uploadMedia")}</FormLabel>
                            <FormControl>
                                <Input type="file" accept="image/*" onChange={handleImageChange} />
                            </FormControl>
                             <FormDescription>{t('uploadMediaDesc')}</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    {imagePreview && (
                        <div className="mt-4 relative w-full aspect-video rounded-md overflow-hidden border">
                            <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="cover" />
                        </div>
                    )}
                </TabsContent>
                <TabsContent value="audio" className="mt-6">
                    <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-8">
                       {recordingStatus === 'idle' && (
                           <Button type="button" onClick={startRecording}>{t('startRecording')}</Button>
                       )}
                       {recordingStatus === 'recording' && (
                           <Button type="button" onClick={stopRecording} variant="destructive">
                            <Loader2 className="mr-2 h-4 w-4 animate-spin"/> {t('stopRecording')}
                           </Button>
                       )}
                       {recordingStatus === 'recorded' && audioUrl && (
                           <div className="w-full space-y-4">
                               <audio src={audioUrl} controls className="w-full"/>
                               <Button type="button" onClick={resetAudio} variant="outline" size="sm" className="w-full">
                                <Trash2 className="mr-2 h-4 w-4"/> {t('recordAgain')}
                               </Button>
                           </div>
                       )}
                       {recordingStatus === 'denied' && (
                           <p className="text-destructive text-sm text-center">{t('micAccessDeniedWarning')}</p>
                       )}
                       <p className="text-xs text-muted-foreground">{t('audioRecordingDesc')}</p>
                    </div>
                </TabsContent>
            </Tabs>
            
            <div className="space-y-8 pt-4 border-t">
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
                                <SelectItem value="Traffic">{t("traffic")}</SelectItem>
                                <SelectItem value="Civic Issue">{t("civicIssue")}</SelectItem>
                                <SelectItem value="Public Event">{t("publicEvent")}</SelectItem>
                                <SelectItem value="Other">{t("other")}</SelectItem>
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
                        <FormDescription>{t("locationDesc")}</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <Button type="submit" className="w-full sm:w-auto">
              {t("analyzeAndSubmit")} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
