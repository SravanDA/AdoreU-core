import { getGuestDashboardDataAction } from "@/domains/guest/actions/dashboard.actions"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import { Wallet, Award, CreditCard, Calendar, ArrowRight, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CurrencyDisplay } from "@/components/ui/currency-display"

export default async function GuestDashboardPage({ params }: { params: Promise<{ workspaceSlug: string }> }) {
  const resolvedParams = await params
  const res = await getGuestDashboardDataAction(resolvedParams.workspaceSlug)
  
  if (!res.success || !res.data) {
    return notFound()
  }

  const { pastAppointments, upcomingAppointments, walletBalance, memberships, loyalty } = res.data

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Wallet */}
        <div className="bg-gradient-to-br from-adu-surface to-adu-surface-hover rounded-xl p-6 border border-adu-border shadow-subtle flex flex-col items-start">
          <div className="w-5 h-5 rounded-full bg-adu-accent/10 flex items-center justify-center mb-4">
            <Wallet className="w-6 h-6 text-adu-accent dark:text-adu-accent/70" />
          </div>
          <p className="text-body text-adu-text-secondary mb-1">Wallet Balance</p>
          <CurrencyDisplay amount={walletBalance} className="text-h3 font-medium text-adu-text" />
        </div>
        
        {/* Loyalty */}
        <div className="bg-gradient-to-br from-adu-surface to-adu-surface-hover rounded-xl p-6 border border-adu-border shadow-subtle flex flex-col items-start">
          <div className="w-5 h-5 rounded-full bg-adu-warning/10 flex items-center justify-center mb-4">
            <Award className="w-6 h-6 text-adu-warning dark:text-adu-warning/70" />
          </div>
          <p className="text-body text-adu-text-secondary mb-1">Loyalty Points</p>
          <div className="flex items-end gap-2">
            <span className="text-h3 font-medium text-adu-text">{(loyalty as any)?.currentPoints || 0}</span>
            <span className="text-body text-adu-text-muted mb-1">pts</span>
          </div>
          {(loyalty as any)?.currentTier && (
            <span className="mt-2 text-caption1 px-2 py-1 bg-adu-warning/20 text-adu-warning dark:text-adu-warning/70 rounded-md">
              {(loyalty as any).currentTier.name} Tier
            </span>
          )}
        </div>

        {/* Memberships */}
        <div className="bg-gradient-to-br from-adu-surface to-adu-surface-hover rounded-xl p-6 border border-adu-border shadow-subtle flex flex-col items-start">
          <div className="w-5 h-5 rounded-full bg-adu-success/10 flex items-center justify-center mb-4">
            <CreditCard className="w-6 h-6 text-adu-success dark:text-adu-success/70" />
          </div>
          <p className="text-body text-adu-text-secondary mb-1">Active Memberships</p>
          <span className="text-h3 font-medium text-adu-text">{memberships.length}</span>
          {memberships.length > 0 && (
            <span className="mt-2 text-caption1 text-adu-success dark:text-adu-success/70">
              {memberships[0].blueprint.name}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-h5 text-adu-text flex items-center gap-2">
              <Calendar className="w-5 h-5 text-adu-text-secondary" />
              Upcoming
            </h2>
          </div>
          {upcomingAppointments.length === 0 ? (
            <div className="bg-adu-surface border border-adu-border border-dashed rounded-xl p-8 text-center">
              <p className="text-body text-adu-text-secondary mb-4">No upcoming appointments</p>
              <Link href={`/booking/${resolvedParams.workspaceSlug}`}>
                <Button variant="default" className="rounded-full">Book Now</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.map((apt: any) => (
                <div key={apt.id} className="bg-adu-surface border border-adu-border rounded-xl p-5 hover:border-adu-text/20 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-adu-text">{format(new Date(apt.startsAt), "EEEE, MMM d, yyyy")}</p>
                      <p className="text-body text-adu-text-secondary">{format(new Date(apt.startsAt), "h:mm a")}</p>
                    </div>
                    <span className="px-2 py-1 bg-adu-accent/10 text-adu-accent dark:text-adu-accent/70 text-caption1 rounded-md uppercase tracking-tight">
                      {apt.status}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {apt.appointmentServices.map((as: any) => (
                      <p key={as.id} className="text-body text-adu-text-secondary">• {as.service.name}</p>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-adu-border flex items-center gap-2">
                    <img 
                      src={apt.primaryStaff?.avatarUrl || `https://ui-avatars.com/api/?name=${apt.primaryStaff?.fullName}&background=random`} 
                      className="w-6 h-6 rounded-full" 
                      alt="" 
                    />
                    <span className="text-caption1 text-adu-text-secondary">With {apt.primaryStaff?.fullName}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-h5 text-adu-text flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-adu-text-secondary" />
              Past Visits
            </h2>
          </div>
          {pastAppointments.length === 0 ? (
            <div className="bg-adu-surface border border-adu-border border-dashed rounded-xl p-8 text-center">
              <p className="text-body text-adu-text-secondary">No past visits yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pastAppointments.map((apt: any) => (
                <div key={apt.id} className="bg-adu-surface border border-adu-border rounded-xl p-5 group">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-adu-text">{format(new Date(apt.startsAt), "MMM d, yyyy")}</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-4">
                    {apt.appointmentServices.map((as: any) => (
                      <p key={as.id} className="text-body text-adu-text-secondary">{as.service.name}</p>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-adu-border flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <img 
                        src={apt.primaryStaff?.avatarUrl || `https://ui-avatars.com/api/?name=${apt.primaryStaff?.fullName}&background=random`} 
                        className="w-6 h-6 rounded-full" 
                        alt="" 
                      />
                      <span className="text-caption1 text-adu-text-secondary">{apt.primaryStaff?.fullName}</span>
                    </div>
                    
                    <Link href={`/booking/${resolvedParams.workspaceSlug}?rebook=${apt.id}`}>
                      <Button variant="outline" size="sm" className="rounded-full gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rebook
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
