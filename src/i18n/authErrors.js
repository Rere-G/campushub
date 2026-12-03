// Turns a Firebase sign-in error into a translatable message
// ({ key, vars }), or null when there is nothing to show
// (the user simply closed the Google popup).
// Raw Firebase messages ("Firebase: Error (auth/...)") are never shown.
export function authErrorMessage(err, provider = "Google") {
  switch (err?.code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/operation-not-allowed":
      return { key: "auth.err.notAllowed", vars: { provider } };
    case "auth/account-exists-with-different-credential":
      return { key: "auth.err.otherMethod" };
    case "auth/popup-blocked":
      return { key: "auth.err.popupBlocked" };
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return { key: "auth.err.wrong" };
    case "auth/too-many-requests":
      return { key: "auth.err.tooMany" };
    case "auth/email-already-in-use":
      return { key: "auth.err.emailInUse" };
    case "auth/weak-password":
      return { key: "auth.err.weakPassword" };
    case "auth/invalid-email":
      return { key: "auth.err.invalidEmail" };
    case "auth/network-request-failed":
      return { key: "auth.err.network" };
    default:
      return { key: "auth.err.generic" };
  }
}
