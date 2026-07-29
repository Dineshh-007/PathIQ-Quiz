import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 relative">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground tracking-tight">
          School Quiz Platform
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Secure, seamless, and reliable online examinations
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 relative">
        <div className="glass px-4 py-8 shadow sm:rounded-2xl sm:px-10 border border-border/50">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
