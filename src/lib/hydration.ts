import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False on the server and in the first render over the static HTML, true from then on.
 * Anything the build cannot know (query string, saved enquiries) waits for it.
 */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
