import { db } from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { loadSession } from "@/lib/session"
import { invitationService } from "@/domains/team/services/invitation.service"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default async function InviteLandingPage({ params }: { params: { token: string } }) {
  const token = params.token
  
  const invitation = await db.workspaceInvitation.findUnique({
    where: { token },
    include: { workspace: true, role: true }
  })

  if (!invitation) return notFound()

  if (invitation.status !== "pending" || invitation.expiresAt < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-adu-background p-4">
        <div className="max-w-md w-full bg-adu-surface border border-adu-border p-8 rounded-xl  text-center">
          <h1 className="text-lg tracking-tight text-adu-text font-medium mb-2 tracking-tight">Invitation Invalid</h1>
          <p className="text-adu-text-muted mb-8">This invitation is either expired or has already been used.</p>
          <Button render={<a href="/" />} className="rounded-full w-full h-8 bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90 font-medium text-subheading">
            Return to AdoreU
          </Button>
        </div>
      </div>
    )
  }

  // Attempt to accept it if we have a session
  let session = null
  try {
    session = await loadSession()
  } catch (e) {}

  async function handleAccept() {
    "use server"
    try {
      const sess = await loadSession()
      await invitationService.acceptInvitation(token, sess.user.id)
      redirect("/today")
    } catch (e) {
      console.error(e)
      // Redirect to a failure page or show error
      redirect("/invite-error")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-adu-background p-4">
      <div className="max-w-md w-full bg-adu-surface border border-adu-border p-10 rounded-[2rem]  text-center flex flex-col items-center">
        <Image src="/logo-aU.png" alt="AdoreU" width={48} height={48} className="mb-8" />
        
        <h1 className="text-xl tracking-tight font-medium tracking-tight text-adu-text mb-2">
          Join {invitation.workspace.name}
        </h1>
        <p className="text-adu-text-secondary mb-8">
          You've been invited to join the team as a {invitation.role.displayName}.
        </p>

        {session ? (
          <form action={handleAccept} className="w-full">
            <Button variant="ghost" type="submit" className="w-full hover:bg-adu-surface-hover text-body1 font-medium"> Accept Invitation </Button> <p className="text-caption text-adu-text-muted mt-4"> Signed in as {session.user.email} </p> </form> ) : ( <div className="w-full space-y-4"> <Button render={<a href={`/login?returnTo=/invite/${token}`} />} size="lg" className="w-full text-body1 font-medium h-8">
              Sign In to Accept
            </Button>
            <Button variant="outline" size="lg" render={<a href={`/signup?returnTo=/invite/${token}&email=${encodeURIComponent(invitation.email)}`} />} className="w-full h-8 text-body1 font-medium border-adu-border text-adu-text hover:bg-adu-surface-hover">
              Create Account
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
