
'use client';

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
import { MoreHorizontal, View } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n";

// Mock data, in a real app this would come from Firestore 'user_reports' collection
const mockReports = [
    {
        id: 'rep001',
        reporterId: 'user123',
        summary: 'Pothole causing traffic slowdown near MG Road metro.',
        category: 'Civic Issue',
        media: true,
        status: 'pending',
    },
    {
        id: 'rep002',
        reporterId: 'user456',
        summary: 'Abandoned vehicle on 100ft Road, Indiranagar.',
        category: 'Civic Issue',
        media: true,
        status: 'approved',
    },
    {
        id: 'rep003',
        reporterId: 'user789',
        summary: 'Street light not working in HSR Layout Sector 2.',
        category: 'Civic Issue',
        media: false,
        status: 'pending',
    },
    {
        id: 'rep004',
        reporterId: 'user101',
        summary: 'Illegal garbage dumping near Bellandur lake.',
        category: 'Civic Issue',
        media: true,
        status: 'flagged',
    },
    {
        id: 'rep005',
        reporterId: 'user112',
        summary: 'Traffic signal at Marathahalli bridge is malfunctioning.',
        category: 'Traffic',
        media: false,
        status: 'approved',
    },
];

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'pending': 'secondary',
    'approved': 'default',
    'flagged': 'destructive'
};

export default function AdminPage() {
    const { t } = useLanguage();
    return (
        <div className="container mx-auto p-4 md:p-6 lg:p-8">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline">{t('adminTitle')}</CardTitle>
                    <CardDescription>{t('adminDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('reporterId')}</TableHead>
                                <TableHead>{t('summary')}</TableHead>
                                <TableHead>{t('category')}</TableHead>
                                <TableHead>{t('status')}</TableHead>
                                <TableHead className="text-center">{t('media')}</TableHead>
                                <TableHead className="text-right">{t('actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockReports.map((report) => (
                                <TableRow key={report.id}>
                                    <TableCell className="font-mono text-xs">{report.reporterId}</TableCell>
                                    <TableCell>{report.summary}</TableCell>
                                    <TableCell>{report.category}</TableCell>
                                    <TableCell>
                                        <Badge variant={statusVariantMap[report.status]} className="capitalize">{t(`status.${report.status}`)}</Badge>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {report.media ? <Button variant="ghost" size="icon"><View className="h-5 w-5 text-muted-foreground" /></Button> : '-'}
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
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem>{t('approve')}</DropdownMenuItem>
                                                <DropdownMenuItem>{t('flagForReview')}</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive focus:text-destructive-foreground focus:bg-destructive">{t('remove')}</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
