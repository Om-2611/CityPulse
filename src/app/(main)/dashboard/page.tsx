import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

export default function Dashboard() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <Card className="mb-8 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">Welcome to CitySense</CardTitle>
          <CardDescription>The Living Pulse of Your City</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4">
          <p>
            CitySense is an intelligent platform that provides real-time insights into the dynamic environment of your city. By leveraging advanced AI, we process and summarize events as they happen, helping you stay informed and make smarter decisions.
          </p>
          <div>
              <h4 className="font-semibold text-foreground mb-2">Key Applications:</h4>
              <ul className="list-disc list-inside space-y-1">
                  <li><strong>Urban Mobility:</strong> Get real-time updates on traffic, public transport schedules, and road closures to plan your commute efficiently.</li>
                  <li><strong>Civic Engagement:</strong> Stay informed about local issues like waterlogging, power outages, and public infrastructure work.</li>
                  <li><strong>Public Safety:</strong> Receive timely alerts about public events, protests, or other situations that may require caution.</li>
                  <li><strong>Community Awareness:</strong> Discover local community events, festivals, and gatherings happening around you.</li>
              </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
