// Emoji avatars: no photo uploads (essentials §2), but still personal.
// The list is fixed, so the server can accept only these (checked with Zod when saving, Step 5).
export const AVATAR_EMOJIS = [
  "🦊",
  "🐼",
  "🐨",
  "🦉",
  "🐢",
  "🐙",
  "🦄",
  "🐝",
  "🌵",
  "🌻",
  "🍀",
  "🚀",
  "🎧",
  "🎨",
  "📚",
  "☕",
] as const;

export type AvatarEmoji = (typeof AVATAR_EMOJIS)[number];

// Before someone picks one, give them a default that stays the same for their account:
// add up the character codes of the user id and pick from the list.
export function defaultAvatar(userId: string): AvatarEmoji {
  let sum = 0;
  for (const char of userId) sum += char.charCodeAt(0);
  return AVATAR_EMOJIS[sum % AVATAR_EMOJIS.length]!;
}

// The emoji to show for a user: their choice, or their stable default.
export function avatarFor(user: { id: string; avatar: string | null }): string {
  return user.avatar ?? defaultAvatar(user.id);
}
