import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const techStack = ["Next.js", "React", "Tailwind CSS", "Firebase", "Firestore", "Gemini AI", "Google Maps API"];

export default function AboutPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline">About CitySense</h1>
          <p className="mt-2 text-lg text-muted-foreground">The technology behind the pulse of Bengaluru.</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-4 text-base">
            <p>
              CitySense aims to bridge the gap between citizens and city administration by creating a transparent, real-time data ecosystem. We believe that by providing accessible, actionable information about urban events, we can empower individuals to make smarter decisions and foster a more collaborative approach to city management.
            </p>
            <p>
              From navigating daily commutes to understanding local civic issues, CitySense is your intelligent guide to the dynamic landscape of Bengaluru.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Technology Stack</CardTitle>
            <CardDescription>The core technologies that power the CitySense platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <Badge key={tech} variant="secondary" className="text-md py-1 px-3 font-medium">
                  {tech}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Contact Us</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <p>For inquiries, partnerships, or feedback, please reach out to us at:</p>
            <a href="mailto:contact@citysense.dev" className="text-primary font-medium hover:underline">
              contact@citysense.dev
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
