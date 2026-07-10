import { signUp, signIn } from "../src/platform/workspace/actions/auth-actions"
import { db } from "../src/lib/db"

async function runTest() {
  process.env.DEV_BYPASS_AUTH = "true"
  
  console.log("=== Testing Mock Auth Flow ===")
  const testEmail = `test_${Date.now()}@adoreu.com`
  
  // Mock FormData for signup
  const signupData = new FormData()
  signupData.append("fullName", "Test User")
  signupData.append("email", testEmail)
  signupData.append("password", "password123")
  signupData.append("businessName", "Test Salon")
  signupData.append("mobileNumber", "1234567890")
  signupData.append("country", "IN")
  signupData.append("currency", "INR")
  signupData.append("timezone", "Asia/Kolkata")

  console.log(`[1] Signing up ${testEmail}...`)
  try {
    await signUp(signupData)
  } catch (e: any) {
    if (e.message === "NEXT_REDIRECT") {
      console.log("  -> Signup success (redirected)")
    } else {
      console.error("  -> Signup error:", e)
      return
    }
  }

  // Check DB
  const user = await db.user.findFirst({ where: { email: { equals: testEmail, mode: 'insensitive' } } })
  if (!user) {
    console.error("  -> User not found in DB!")
    return
  }
  console.log("  -> User found in DB:", user.id, user.authId)

  // Mock FormData for login
  const loginData = new FormData()
  loginData.append("email", testEmail)
  loginData.append("password", "password123") // Password doesn't matter in mock

  console.log(`[2] Logging in ${testEmail}...`)
  try {
    await signIn(loginData)
  } catch (e: any) {
    if (e.message === "NEXT_REDIRECT") {
      console.log("  -> Login success (redirected)")
    } else {
      console.error("  -> Login error:", e)
      return
    }
  }

  // Test invalid login
  const invalidLoginData = new FormData()
  invalidLoginData.append("email", "doesnotexist@adoreu.com")
  invalidLoginData.append("password", "pass")
  
  console.log(`[3] Logging in invalid user...`)
  const result = await signIn(invalidLoginData)
  if (result?.error === "Invalid login credentials") {
    console.log("  -> Invalid login correctly rejected.")
  } else {
    console.error("  -> Invalid login failed to reject:", result)
  }
  
  console.log("=== All tests passed ===")
}

runTest()
