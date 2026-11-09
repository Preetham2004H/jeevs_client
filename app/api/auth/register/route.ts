import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, createUser } from '@/lib/db';
import { checkRateLimit, rateLimitResponse, RATE_LIMIT_PRESETS } from '@/lib/rate-limit';
import { parseSafeJson, safeErrorResponse, isValidEmail, isStrongPassword, sanitizeString } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting to prevent automated mass-registration
    const rateLimit = checkRateLimit(req, RATE_LIMIT_PRESETS.AUTH);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit);
    }

    // 2. Safe JSON Body Parsing
    const { data: body, error: jsonError } = await parseSafeJson<{
      name?: string;
      email?: string;
      password?: string;
    }>(req);

    if (jsonError || !body) {
      return safeErrorResponse('Invalid registration request', 400);
    }

    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please provide name, email, and password' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    const pwdCheck = isStrongPassword(password);
    if (!pwdCheck.valid) {
      return NextResponse.json(
        { success: false, message: pwdCheck.reason || 'Password does not meet security requirements' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await getUserByEmail(cleanEmail);
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists' },
        { status: 400 }
      );
    }

    const newUser = await createUser({
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: sanitizeString(name),
      email: cleanEmail,
      password,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      message: 'Patron registered successfully',
    });
  } catch (error) {
    console.error('[API Register] Error:', error);
    return safeErrorResponse('Registration failed', 500);
  }
}
