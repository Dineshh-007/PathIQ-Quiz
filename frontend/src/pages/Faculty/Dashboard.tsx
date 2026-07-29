import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { PlusCircle, Clock, Users, PlayCircle, AlertTriangle } from 'lucide-react';
import { useSocketStore } from '../../store/socketStore';

interface LiveAlert {
  attemptId: string;
  type: string;
  metadata?: any;
  timestamp: string;
  studentId: string;
  studentName: string;
}

export default function FacultyDashboard() {
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const socket = useSocketStore(state => state.socket);

  useEffect(() => {
    if (!socket) return;

    const handleAlert = (data: LiveAlert) => {
      setAlerts(prev => [data, ...prev].slice(0, 50)); // Keep last 50 alerts
    };

    socket.on('live_alert', handleAlert);
    
    return () => {
      socket.off('live_alert', handleAlert);
    };
  }, [socket]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Manage your quizzes and monitor students.</p>
        </div>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Create Quiz
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
            <BookIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">145</div>
            <p className="text-xs text-muted-foreground">across all classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Completion Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24m 13s</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ongoing Quizzes</CardTitle>
            <PlayCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">1</div>
            <p className="text-xs text-primary/80">Midterm Exam - CS101</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Quizzes</CardTitle>
            <CardDescription>Overview of your recently created quizzes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Placeholder for list */}
              <div className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0">
                <div>
                  <p className="font-medium">Midterm Exam - CS101</p>
                  <p className="text-sm text-muted-foreground">Published • 50 Questions • 60 mins</p>
                </div>
                <Button variant="outline" size="sm">Manage</Button>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0">
                <div>
                  <p className="font-medium">Pop Quiz - Database Systems</p>
                  <p className="text-sm text-muted-foreground">Draft • 10 Questions • 15 mins</p>
                </div>
                <Button variant="outline" size="sm">Edit</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Live Alerts</CardTitle>
            <CardDescription>Real-time violation monitoring.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {alerts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No live alerts currently.</p>
              ) : (
                alerts.map((alert, i) => (
                  <div key={i} className="p-3 rounded-md bg-destructive/10 border border-destructive/20 flex gap-3 items-start">
                    <div className="w-2 h-2 rounded-full bg-destructive mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-destructive">
                        {alert.type.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {alert.studentName} triggered an alert at {new Date(alert.timestamp).toLocaleTimeString()}.
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BookIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}
