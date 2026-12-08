// Live classes run on Google Meet for now; later on a self-hosted Jitsi. Add its domain here
// when it exists: links to any other site are rejected.
export const ALLOWED_MEETING_HOSTS: readonly string[] = ["meet.google.com", "meet.jit.si"];
export const DEFAULT_GROUP_SIZE = 15;
export const DEFAULT_DURATION_MIN = 60;

export function isAllowedMeetingUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_MEETING_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}
