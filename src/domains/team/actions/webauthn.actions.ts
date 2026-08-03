"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { fail, ok } from "@/lib/action-result"
import { 
  generateRegistrationOptions, 
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type RegistrationResponseJSON, 
  type AuthenticationResponseJSON 
} from "@simplewebauthn/server"
import { cookies } from "next/headers"

// The relying party identifier (domain name)
const rpID = process.env.NEXT_PUBLIC_APP_URL 
  ? new URL(process.env.NEXT_PUBLIC_APP_URL).hostname 
  : "localhost"
const origin = process.env.NEXT_PUBLIC_APP_URL || `http://${rpID}:3000`

export async function getWebAuthnRegistrationOptions(staffId: string) {
  try {
    const session = await loadSession()
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId: session.workspace.id, deletedAt: null },
      include: { passkeys: true }
    })

    if (!staff) return fail("Staff member not found")

    if (session.user.id !== staff.userId && !session.membership.isPrimaryOwner) {
      return fail("Unauthorized to register passkey for this user")
    }

    const options = await generateRegistrationOptions({
      rpName: "AdoreU Salon OS",
      rpID,
      userID: new Uint8Array(Buffer.from(staff.id)),
      userName: staff.email || staff.id,
      excludeCredentials: staff.passkeys.map(passkey => ({
        id: passkey.id,
        type: 'public-key',
      })),
      authenticatorSelection: {
        residentKey: 'required',
        userVerification: 'preferred',
      },
    })

    await db.teamMember.update({
      where: { id: staff.id },
      data: { webAuthnChallenge: options.challenge }
    })

    return ok(options)
  } catch (error: any) {
    return fail(error.message)
  }
}

export async function verifyWebAuthnRegistration(staffId: string, response: RegistrationResponseJSON) {
  try {
    const session = await loadSession()
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId: session.workspace.id, deletedAt: null }
    })

    if (!staff || !staff.webAuthnChallenge) return fail("Challenge not found or staff missing")

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: staff.webAuthnChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    })

    if (verification.verified && verification.registrationInfo) {
      const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo

      await db.$transaction(async (tx) => {
        await tx.teamMember.update({
          where: { id: staff.id },
          data: { webAuthnChallenge: null }
        })

        await tx.passkeyCredential.create({
          data: {
            id: credential.id,
            teamMemberId: staff.id,
            publicKey: Buffer.from(credential.publicKey),
            counter: BigInt(credential.counter),
            deviceType: credentialDeviceType,
            backedUp: credentialBackedUp,
            transports: credential.transports ? JSON.stringify(credential.transports) : null
          }
        })
      })

      return ok(true)
    }

    return fail("Registration failed")
  } catch (error: any) {
    return fail(error.message)
  }
}

export async function getWebAuthnAuthenticationOptions(staffId: string) {
  try {
    const session = await loadSession()
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId: session.workspace.id, deletedAt: null },
      include: { passkeys: true }
    })

    if (!staff) return fail("Staff member not found")
    if (staff.passkeys.length === 0) return fail("No passkeys registered")

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials: staff.passkeys.map(passkey => ({
        id: passkey.id,
        type: 'public-key',
        transports: passkey.transports ? JSON.parse(passkey.transports) : undefined,
      })),
      userVerification: 'preferred',
    })

    await db.teamMember.update({
      where: { id: staff.id },
      data: { webAuthnChallenge: options.challenge }
    })

    return ok(options)
  } catch (error: any) {
    return fail(error.message)
  }
}

export async function verifyWebAuthnAuthentication(staffId: string, response: AuthenticationResponseJSON) {
  try {
    const session = await loadSession()
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId: session.workspace.id, deletedAt: null },
      include: { passkeys: true }
    })

    if (!staff || !staff.webAuthnChallenge) return fail("Challenge not found")

    const passkey = staff.passkeys.find(p => p.id === response.id)
    if (!passkey) return fail("Passkey not found")

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: staff.webAuthnChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: passkey.id,
        publicKey: new Uint8Array(passkey.publicKey),
        counter: Number(passkey.counter),
        transports: passkey.transports ? JSON.parse(passkey.transports) : undefined,
      },
    })

    if (verification.verified && verification.authenticationInfo) {
      const { newCounter } = verification.authenticationInfo

      await db.$transaction(async (tx) => {
        await tx.teamMember.update({
          where: { id: staff.id },
          data: { webAuthnChallenge: null }
        })

        await tx.passkeyCredential.update({
          where: { id: passkey.id },
          data: { 
            counter: BigInt(newCounter),
            lastUsedAt: new Date()
          }
        })
      })

      const cookieStore = await cookies()
      cookieStore.set("adoreu_staff_id", staff.id, { path: "/" })
      cookieStore.set("adoreu_locked", "false", { path: "/" })

      return ok(true)
    }

    return fail("Authentication failed")
  } catch (error: any) {
    return fail(error.message)
  }
}

export async function deleteWebAuthnCredential(credentialId: string) {
  try {
    const session = await loadSession()
    
    const passkey = await db.passkeyCredential.findFirst({
      where: { id: credentialId },
      include: { teamMember: true }
    })

    if (!passkey) return fail("Passkey not found")

    if (session.user.id !== passkey.teamMember.userId && !session.membership.isPrimaryOwner) {
      return fail("Unauthorized")
    }

    await db.passkeyCredential.delete({
      where: { id: credentialId }
    })

    return ok(true)
  } catch (error: any) {
    return fail(error.message)
  }
}
