
'use client';

import { useState, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, View, FileText, Image as ImageIcon, Mic } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import Image from 'next/image';
import type { UserReport } from '@/components/report/report-form';

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'pending': 'secondary',
    'approved': 'default',
    'rejected': 'destructive'
};

export default function AdminPage() {
    const { t } = useLanguage();
    const [reports, setReports] = useState<UserReport[]>([]);
    const [selectedReport, setSelectedReport] = useState<UserReport | null>(null);

    useEffect(() => {
        const storedReports = localStorage.getItem('citysense_user_reports');
        if (storedReports) {
            setReports(JSON.parse(storedReports));
        }
    }, []);

    const updateReportStatus = (reportId: string, status: 'approved' | 'rejected') => {
        const updatedReports = reports.map(r => r.id === reportId ? { ...r, status } : r);
        setReports(updatedReports);
        localStorage.setItem('citysense_user_reports', JSON.stringify(updatedReports));
    };

    const getSubmissionIcon = (report: UserReport) => {
        if (report.submissionType === 'image') return <ImageIcon className="h-5 w-5 text-muted-foreground" />;
        if (report.submissionType === 'audio') return <Mic className="h-5 w-5 text-muted-foreground" />;
        return <FileText className="h-5 w-5 text-muted-foreground" />;
    };

    return (
        <div className="container mx-auto p-4 md:p-6 lg:p-8">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline">{t('adminTitle')}</CardTitle>
                    <CardDescription>{t('adminDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                    {reports.length === 0 ? (
                        <Alert>
                            <AlertTitle>{t('noReportsTitle')}</AlertTitle>
                            <AlertDescription>{t('noReportsDesc')}</AlertDescription>
                        </Alert>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('reportType')}</TableHead>
                                    <TableHead>{t('location')}</TableHead>
                                    <TableHead>{t('aiGeneratedHeadline')}</TableHead>
                                    <TableHead>{t('aiPlausibility')}</TableHead>
                                    <TableHead>{t('status')}</TableHead>
                                    <TableHead className="text-right">{t('actions')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reports.map((report) => (
                                    <TableRow key={report.id}>
                                        <TableCell>{getSubmissionIcon(report)}</TableCell>
                                        <TableCell>{report.formData.location}</TableCell>
                                        <TableCell>{report.analysis?.headline || 'N/A'}</TableCell>
                                        <TableCell>
                                            <Badge variant={report.analysis?.isPlausible ? 'default' : 'destructive'}>
                                                {report.analysis?.isPlausible ? t('plausible') : t('implausible')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariantMap[report.status]} className="capitalize">{t(`status.${report.status}`)}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => setSelectedReport(report)}>
                                                        {t('viewDetails')}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => updateReportStatus(report.id, 'approved')} disabled={report.status === 'approved'}>
                                                        {t('approve')}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => updateReportStatus(report.id, 'rejected')} disabled={report.status === 'rejected'} className="text-destructive focus:text-destructive-foreground focus:bg-destructive">
                                                        {t('reject')}
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {selectedReport && (
                <Dialog open={!!selectedReport} onOpenChange={(isOpen) => !isOpen && setSelectedReport(null)}>
                    <DialogContent className="sm:max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{t('reportDetails')}</DialogTitle>
                            <DialogDescription>{t('submittedBy')} anonymous user at {new Date(selectedReport.timestamp).toLocaleString()}</DialogDescription>
                        </DialogHeader>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 max-h-[70vh] overflow-y-auto">
                            {/* User Submission Column */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg">{t('userSubmission')}</h3>
                                <Card>
                                    <CardContent className="pt-6 space-y-4">
                                        <p><strong>{t('location')}:</strong> {selectedReport.formData.location}</p>
                                        <p><strong>{t('category')}:</strong> {selectedReport.formData.eventType}</p>
                                        {selectedReport.formData.description && (
                                            <div>
                                                <strong>{t('description')}:</strong>
                                                <p className="text-sm text-muted-foreground p-2 bg-secondary rounded-md">{selectedReport.formData.description}</p>
                                            </div>
                                        )}
                                        {selectedReport.submissionType === 'image' && selectedReport.formData.media && (
                                            <div>
                                                <strong>{t('submittedImage')}:</strong>
                                                <div className="mt-2 relative aspect-video">
                                                    <Image src={selectedReport.formData.media} alt="User submitted content" layout="fill" className="rounded-md object-cover" />
                                                </div>
                                            </div>
                                        )}
                                        {selectedReport.submissionType === 'audio' && selectedReport.formData.media && (
                                             <div>
                                                <strong>{t('submittedAudio')}:</strong>
                                                <audio controls src={selectedReport.formData.media} className="w-full mt-2" />
                                             </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                            {/* AI Analysis Column */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg">{t('aiAnalysis')}</h3>
                                {selectedReport.analysis ? (
                                <Card>
                                    <CardContent className="pt-6 space-y-4">
                                        <div>
                                            <strong>{t('aiGeneratedHeadline')}:</strong>
                                            <p className="text-sm text-muted-foreground">{selectedReport.analysis.headline}</p>
                                        </div>
                                        <div>
                                            <strong>{t('aiSummary')}:</strong>
                                            <p className="text-sm text-muted-foreground">{selectedReport.analysis.summary}</p>
                                        </div>
                                         <div>
                                            <strong>{t('aiCategory')}:</strong>
                                            <p className="text-sm text-muted-foreground">{selectedReport.analysis.category}</p>
                                        </div>
                                        <div>
                                            <strong>{t('aiPlausibility')}:</strong>
                                            <p className="text-sm text-muted-foreground">{selectedReport.analysis.isPlausible ? t('plausible') : t('implausible')} - {selectedReport.analysis.plausibilityReasoning}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                ) : (
                                    <Alert variant="destructive">
                                        <AlertTitle>{t('analysisFailed')}</AlertTitle>
                                        <AlertDescription>{t('analysisFailedDesc')}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">{t('close')}</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
