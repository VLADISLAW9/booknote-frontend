// eslint-disable-next-line node/prefer-global/process -- Next.js replaces this flag in the mobile export.
export const MOBILE_BUILD = process.env.NEXT_PUBLIC_BOOKNOTE_MOBILE === '1';
export const MOBILE_SIGNED_IN = '/?signedIn=1';
