// import type { IResponse } from "@/components/StorefrontClient";
import { createHmac } from 'crypto';

/**
 * HMAC-SHA256 signed httpOnly cookie session for matager_admin
 * Uses process.env.ADMIN_PASSWORD || admin123 as the secret key
 */

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const COOKIE_NAME = 'matager_admin';
const COOKIE_SECRET = 'matager_admin_hmac_secret_v1';

/**
 * HMAC-SHA256: sign data with secret key
 */
function hmacSha256(data: string, secret: string): string {
	return createHmac('sha256', secret).update(data).digest('hex');
}

/**
 * Verify HMAC signature
 */
function verifyHmac(data: string, signature: string, secret: string): boolean {
	const expectedSig = hmacSha256(data, secret);
	return expectedSig === signature;
}

/**
 * Verify admin session from cookie value
 * Cookie format: "hmac-signature:base64-encoded-payload"
 */
export function verifyAdminSession(cookieValue?: string): boolean {
	if (!cookieValue) return false;

	try {
		const parts = cookieValue.split(':');
		if (parts.length !== 2) return false;

		const [signature, payloadB64] = parts;

		// Verify HMAC signature on the payload
		if (!verifyHmac(payloadB64, signature, COOKIE_SECRET)) return false;

		// Decode and parse the payload
		const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString('utf-8'));

		// Validate required fields and check expiry (24 hours)
		return (
			(payload.adminId === true || payload.adminId === 'true') &&
			!isNaN(payload.timestamp) &&
			Date.now() - payload.timestamp < 24 * 60 * 60 * 1000
		);
	} catch {
		return false;
	}
}

/**
 * Check if a password is valid (matches the admin password)
 */
export function isValidPassword(pw: string): boolean {
	return pw === ADMIN_PASSWORD;
}

/**
 * Set admin HTTP-only cookie on the response
 * Note: This expects a Node.js Response-like object with .cookie() method
 * In Next.js, this would typically be used in an API route with handleCookies
 */
export function setAdminCookie(res: any, adminId: string): void {
	const payload = Buffer.from(JSON.stringify({ adminId, timestamp: Date.now() })).toString('base64');
	const signature = hmacSha256(payload, COOKIE_SECRET);
	const cookieValue = `${signature}:${payload}`;

	res.cookies.set(COOKIE_NAME, cookieValue, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		maxAge: 24 * 60 * 60 * 1000,
		path: '/',
	});
}

/**
 * Clear admin cookie by setting it to empty with maxAge=0
 */
export function clearAdminCookie(res: any): void {
	res.cookies.set(COOKIE_NAME, '', {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		maxAge: 0,
		path: '/',
	});
}

