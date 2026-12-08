// Notifications are stored in state. audience = 'customer' | 'restaurant' | 'rider';
// targetId = a specific profile, or null to reach every profile of that audience (e.g. all riders).
export function pushNotification(draft, { audience, targetId = null, message }) {
  draft.counters.notification = (draft.counters.notification || 0) + 1;
  draft.notifications.push({
    id: `N-${draft.counters.notification}`,
    audience,
    targetId,
    message,
    createdAt: new Date().toISOString(),
    readBy: [],
  });
  if (draft.notifications.length > 200) draft.notifications.splice(0, draft.notifications.length - 200);
}

export function markAllRead(draft, audience, profileId) {
  for (const n of draft.notifications) {
    if (n.audience === audience && (n.targetId === null || n.targetId === profileId) && !n.readBy.includes(profileId)) {
      n.readBy.push(profileId);
    }
  }
}
