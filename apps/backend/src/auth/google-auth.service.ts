import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Buffer } from 'node:buffer';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import process from 'node:process';

import type { MobileGoogleLoginDto } from './dto/mobile-google-login.dto';

interface GoogleIdentity {
  email: string;
  googleSubject: string;
  name: string;
}

interface MobileLogin {
  challenge: string;
  expiresAt: number;
  identity: GoogleIdentity;
}

@Injectable()
export class GoogleAuthService {
  private readonly mobileLogins = new Map<string, MobileLogin>();
  private readonly clientId = process.env.GOOGLE_CLIENT_ID;
  private readonly clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  private readonly redirectUri =
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:8000/api/auth/google/callback';

  createAuthorizationRequest() {
    if (!this.clientId || !this.clientSecret) return null;

    const verifier = randomBytes(32).toString('base64url');
    const challenge = this.getChallenge(verifier);
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: challenge,
      code_challenge: challenge,
      code_challenge_method: 'S256'
    }).toString();

    return { url: url.href, verifier };
  }

  async getIdentity(
    code: unknown,
    state: unknown,
    verifier: string | null
  ): Promise<GoogleIdentity> {
    if (
      !this.clientId ||
      !this.clientSecret ||
      !verifier ||
      typeof code !== 'string' ||
      !code ||
      typeof state !== 'string' ||
      !/^[\w-]{43}$/.test(state) ||
      !timingSafeEqual(Buffer.from(state), Buffer.from(this.getChallenge(verifier)))
    ) {
      throw new UnauthorizedException('Invalid Google authorization response');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: this.redirectUri
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000)
    });
    if (!tokenResponse.ok) throw new UnauthorizedException('Google token exchange failed');

    const tokens: { access_token?: unknown } | null = await tokenResponse.json();
    if (typeof tokens?.access_token !== 'string') {
      throw new UnauthorizedException('Google access token is missing');
    }

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(10_000)
    });
    if (!profileResponse.ok) throw new UnauthorizedException('Google profile request failed');

    const profile: {
      sub?: unknown;
      email?: unknown;
      email_verified?: unknown;
      name?: unknown;
    } | null = await profileResponse.json();
    if (
      typeof profile?.sub !== 'string' ||
      !profile.sub ||
      typeof profile.email !== 'string' ||
      profile.email_verified !== true
    ) {
      throw new UnauthorizedException('Google account has no verified email');
    }

    const email = profile.email.trim().toLowerCase();
    const name = typeof profile.name === 'string' ? profile.name.trim().slice(0, 100) : '';
    return { googleSubject: profile.sub, email, name: name || email.slice(0, 100) };
  }

  // Only a short-lived ticket crosses the browser/app boundary. Exchanging it
  // also requires the verifier retained by the initiating WebView.
  mobileCallback(challenge: string, result: 'failed' | 'unavailable' | GoogleIdentity) {
    const url = new URL('io.github.vladislaw9.booknote://auth/google');
    url.searchParams.set('state', challenge);
    if (typeof result === 'string') {
      url.searchParams.set('error', result);
    } else {
      const ticket = randomBytes(32).toString('base64url');
      this.mobileLogins.set(ticket, {
        challenge,
        identity: result,
        expiresAt: Date.now() + 60_000
      });
      setTimeout(() => this.mobileLogins.delete(ticket), 60_000).unref();
      url.searchParams.set('ticket', ticket);
    }
    return url.href;
  }

  consumeMobileLogin(dto: MobileGoogleLoginDto): GoogleIdentity {
    const login = this.mobileLogins.get(dto?.ticket);
    if (
      !login ||
      login.expiresAt <= Date.now() ||
      typeof dto.verifier !== 'string' ||
      !/^[\w-]{43}$/.test(dto.verifier) ||
      !timingSafeEqual(Buffer.from(login.challenge), Buffer.from(this.getChallenge(dto.verifier)))
    ) {
      throw new UnauthorizedException('Invalid mobile sign-in');
    }
    this.mobileLogins.delete(dto.ticket);
    return login.identity;
  }

  private getChallenge(verifier: string): string {
    return createHash('sha256').update(verifier).digest('base64url');
  }
}
