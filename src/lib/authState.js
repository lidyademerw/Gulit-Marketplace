let currentSession = null;

export function setCurrentSession(session) {
  currentSession = session || null;
}

export function getCurrentSession() {
  return currentSession;
}

export function isLoggedIn() {
  return Boolean(currentSession?.user);
}
