export const debugLog = (tag: string, payload?: unknown): void => {
  if (!__DEV__) return;
  console.log(`[${tag}]`, payload ?? '');
};
